import { EmotionType } from "@/src/models/emotion-model";

type ScannerSnapshot = {
  emotion: EmotionType;
  confidence: number;
  hasFace: boolean;
};

type LandmarkerResult = {
  faceBlendshapes?: Array<{
    categories: Array<{ categoryName: string; score: number }>;
  }>;
  faceLandmarks?: Array<Array<{ x: number; y: number }>>;
};

type FaceLandmarkerLike = {
  detectForVideo: (video: HTMLVideoElement, nowMs: number) => LandmarkerResult;
  close?: () => void;
};

type ScannerState = {
  stream: MediaStream | null;
  video: HTMLVideoElement | null;
  overlay: HTMLCanvasElement | null;
  raf: number | null;
  landmarker: FaceLandmarkerLike | null;
  last: ScannerSnapshot;
  history: Array<Record<EmotionType, number>>;
};

const WASM_PATH = "/mediapipe/wasm";
const LANDMARKER_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

const scanner: ScannerState = {
  stream: null,
  video: null,
  overlay: null,
  raf: null,
  landmarker: null,
  last: { emotion: "neutral", confidence: 0.65, hasFace: false },
  history: []
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function score(categories: Array<{ categoryName: string; score: number }>, name: string): number {
  const match = categories.find((item) => item.categoryName === name);
  return match?.score ?? 0;
}

function drawLandmarks(
  overlay: HTMLCanvasElement,
  video: HTMLVideoElement,
  landmarks?: Array<Array<{ x: number; y: number }>>
): void {
  const ctx = overlay.getContext("2d");
  if (!ctx) return;

  overlay.width = video.videoWidth;
  overlay.height = video.videoHeight;
  ctx.clearRect(0, 0, overlay.width, overlay.height);

  if (!landmarks || landmarks.length === 0) return;

  ctx.fillStyle = "rgba(0, 217, 255, 0.55)";
  for (const face of landmarks) {
    for (const point of face) {
      const x = point.x * overlay.width;
      const y = point.y * overlay.height;
      ctx.beginPath();
      ctx.arc(x, y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function inferEmotionScores(categories: Array<{ categoryName: string; score: number }>): Record<EmotionType, number> {
  const smile = score(categories, "mouthSmileLeft") + score(categories, "mouthSmileRight");
  const frown = score(categories, "mouthFrownLeft") + score(categories, "mouthFrownRight");
  const browUp = score(categories, "browInnerUp") + score(categories, "browOuterUpLeft") + score(categories, "browOuterUpRight");
  const browDown = score(categories, "browDownLeft") + score(categories, "browDownRight");
  const jawOpen = score(categories, "jawOpen");
  const mouthPress = score(categories, "mouthPressLeft") + score(categories, "mouthPressRight");
  const eyeWide = score(categories, "eyeWideLeft") + score(categories, "eyeWideRight");
  const eyeSquint = score(categories, "eyeSquintLeft") + score(categories, "eyeSquintRight");
  const mouthStretch = score(categories, "mouthStretchLeft") + score(categories, "mouthStretchRight");
  const lipSuck = score(categories, "mouthRollLower") + score(categories, "mouthRollUpper");
  const cheekRaise = score(categories, "cheekSquintLeft") + score(categories, "cheekSquintRight");

  const happy = smile * 0.75 + cheekRaise * 0.2 + Math.max(0, 0.2 - frown) - mouthPress * 0.1;
  const sad = frown * 0.7 + lipSuck * 0.18 + browInnerUpWeight(categories) * 0.18;
  const anxious = browUp * 0.35 + jawOpen * 0.18 + eyeWide * 0.22 + mouthStretch * 0.15 + lipSuck * 0.1;
  const stressed = browDown * 0.32 + mouthPress * 0.28 + jawOpen * 0.1 + eyeSquint * 0.08 + lipSuck * 0.08;
  const excited = smile * 0.35 + jawOpen * 0.22 + browUp * 0.16 + eyeWide * 0.14 + cheekRaise * 0.08;
  const angry = browDown * 0.5 + mouthPress * 0.32 + frown * 0.18 + eyeSquint * 0.12;
  const calm = Math.max(0, 0.8 - (jawOpen + mouthPress + browDown + browUp) * 0.6);
  const neutral = 0.55;

  return {
    happy: clamp(happy, 0, 1.5),
    sad: clamp(sad, 0, 1.5),
    anxious: clamp(anxious, 0, 1.5),
    calm: clamp(calm, 0, 1.5),
    stressed: clamp(stressed, 0, 1.5),
    neutral: clamp(neutral, 0, 1.5),
    excited: clamp(excited, 0, 1.5),
    angry: clamp(angry, 0, 1.5)
  };
}

function browInnerUpWeight(categories: Array<{ categoryName: string; score: number }>): number {
  return score(categories, "browInnerUp") * 0.9;
}

function smoothScores(history: Array<Record<EmotionType, number>>): Record<EmotionType, number> {
  const aggregate: Record<EmotionType, number> = {
    happy: 0,
    sad: 0,
    anxious: 0,
    calm: 0,
    stressed: 0,
    neutral: 0,
    excited: 0,
    angry: 0
  };

  let weightTotal = 0;
  history.forEach((entry, index) => {
    const weight = index + 1;
    weightTotal += weight;
    (Object.keys(entry) as EmotionType[]).forEach((key) => {
      aggregate[key] += entry[key] * weight;
    });
  });

  (Object.keys(aggregate) as EmotionType[]).forEach((key) => {
    aggregate[key] = aggregate[key] / Math.max(weightTotal, 1);
  });

  return aggregate;
}

function resolveStableEmotion(scores: Record<EmotionType, number>): { emotion: EmotionType; confidence: number } {
  const ranking = (Object.keys(scores) as EmotionType[])
    .map((emotion) => ({ emotion, value: scores[emotion] }))
    .sort((a, b) => b.value - a.value);

  const winner = ranking[0] ?? { emotion: "neutral" as EmotionType, value: 0.5 };
  const runnerUp = ranking[1] ?? { emotion: "neutral" as EmotionType, value: 0.45 };
  const margin = winner.value - runnerUp.value;

  if (winner.value < 0.38 || margin < 0.08) {
    return { emotion: "neutral", confidence: clamp(0.45 + margin, 0.5, 0.68) };
  }

  const confidence = clamp(0.5 + winner.value * 0.32 + margin * 0.9, 0.5, 0.99);

  return { emotion: winner.emotion, confidence };
}

async function ensureLandmarker(): Promise<void> {
  if (scanner.landmarker) return;

  const mp = await import("@mediapipe/tasks-vision");
  const vision = await mp.FilesetResolver.forVisionTasks(WASM_PATH);

  scanner.landmarker = (await mp.FaceLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: LANDMARKER_MODEL },
    outputFaceBlendshapes: true,
    outputFacialTransformationMatrixes: false,
    runningMode: "VIDEO",
    numFaces: 1
  })) as FaceLandmarkerLike;
}

async function setupDom(containerId: string): Promise<void> {
  const container = await waitForContainer(containerId, 2500);
  if (!container) {
    throw new Error(`Scanner container #${containerId} not found`);
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Camera API unavailable in this browser");
  }

  container.innerHTML = "";

  const video = document.createElement("video");
  video.autoplay = true;
  video.muted = true;
  video.playsInline = true;
  video.style.width = "100%";
  video.style.height = "100%";
  video.style.objectFit = "cover";
  video.style.transform = "scaleX(-1)";

  const overlay = document.createElement("canvas");
  overlay.style.position = "absolute";
  overlay.style.inset = "0";
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.pointerEvents = "none";
  overlay.style.transform = "scaleX(-1)";

  container.style.position = "relative";
  container.appendChild(video);
  container.appendChild(overlay);

  const stream = await requestCameraStream();

  video.srcObject = stream;
  await video.play();

  scanner.stream = stream;
  scanner.video = video;
  scanner.overlay = overlay;
}

async function waitForContainer(containerId: string, timeoutMs: number): Promise<HTMLElement | null> {
  const start = performance.now();
  let container = document.getElementById(containerId);

  while (!container && performance.now() - start < timeoutMs) {
    await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
    container = document.getElementById(containerId);
  }

  return container;
}

async function requestCameraStream(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
      audio: false
    });
  } catch (error) {
    const err = error as DOMException;
    if (err?.name === "NotAllowedError") {
      throw new Error("Camera permission denied. Please allow camera access in your browser settings.");
    }
    if (err?.name === "NotFoundError") {
      throw new Error("No camera found on this device.");
    }
    if (err?.name === "NotReadableError") {
      throw new Error("Camera is in use by another app. Close other apps using the camera and retry.");
    }
    throw new Error("Unable to initialize camera.");
  }
}

function analyzeFrame(): void {
  if (!scanner.landmarker || !scanner.video) return;

  if (scanner.video.readyState < 2 || scanner.video.videoWidth === 0 || scanner.video.videoHeight === 0) {
    scanner.raf = window.requestAnimationFrame(analyzeFrame);
    return;
  }

  try {
    const result = scanner.landmarker.detectForVideo(scanner.video, performance.now());
    const landmarks = result.faceLandmarks;
    const categories = result.faceBlendshapes?.[0]?.categories ?? [];

    if (categories.length > 0) {
      const frameScores = inferEmotionScores(categories);
      scanner.history.push(frameScores);
      if (scanner.history.length > 18) {
        scanner.history.shift();
      }
      const inferred = resolveStableEmotion(smoothScores(scanner.history));
      scanner.last = { ...inferred, hasFace: true };
    } else {
      scanner.history = [];
      scanner.last = { emotion: "neutral", confidence: 0, hasFace: false };
    }

    if (scanner.overlay && scanner.video) {
      drawLandmarks(scanner.overlay, scanner.video, landmarks);
    }
  } catch {
    // MediaPipe can throw transient runtime errors on early frames while the
    // underlying video stream and wasm pipeline are still settling.
  }

  scanner.raf = window.requestAnimationFrame(analyzeFrame);
}

async function startInternal(containerId: string): Promise<void> {
  await stopInternal();
  await ensureLandmarker();
  await setupDom(containerId);

  scanner.last = { emotion: "neutral", confidence: 0, hasFace: false };
  scanner.history = [];
  scanner.raf = window.requestAnimationFrame(analyzeFrame);
}

async function stopInternal(): Promise<void> {
  if (scanner.raf !== null) {
    window.cancelAnimationFrame(scanner.raf);
    scanner.raf = null;
  }

  if (scanner.stream) {
    for (const track of scanner.stream.getTracks()) {
      track.stop();
    }
  }

  if (scanner.video?.parentElement) {
    scanner.video.parentElement.innerHTML = "";
  }

  scanner.stream = null;
  scanner.video = null;
  scanner.overlay = null;
  scanner.history = [];
}

export async function startWebScanner(containerId: string): Promise<void> {
  if (typeof window === "undefined") return;
  await startInternal(containerId);
}

export async function stopWebScanner(): Promise<void> {
  if (typeof window === "undefined") return;
  await stopInternal();
}

export async function getLastWebEmotion(): Promise<ScannerSnapshot> {
  if (typeof window === "undefined") {
    return { emotion: "neutral", confidence: 0, hasFace: false };
  }
  return scanner.last;
}
