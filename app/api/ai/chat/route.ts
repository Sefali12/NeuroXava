import { NextRequest, NextResponse } from "next/server";

type ClientMessage = {
  role: "system" | "user" | "assistant";
  text: string;
};

export async function POST(req: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error: "Missing GROQ_API_KEY. Add it to your environment to enable Groq replies."
      },
      { status: 500 }
    );
  }

  const body = await req.json();
  const mood = String(body?.mood ?? "neutral");
  const incoming = Array.isArray(body?.messages) ? (body.messages as ClientMessage[]) : [];
  const messages = incoming
    .filter((message) => message && (message.role === "user" || message.role === "assistant" || message.role === "system"))
    .map((message) => ({ role: message.role, content: String(message.text ?? "").slice(0, 4000) }))
    .filter((message) => message.content.trim().length > 0)
    .slice(-20);

  if (!messages.length) {
    return NextResponse.json({ ok: false, error: "No messages provided." }, { status: 400 });
  }

  const model = process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile";
  const systemMessage = {
    role: "system",
    content:
      "You are NeuroXava, an AI wellness companion specializing in emotional wellbeing, mental health support, and healthy lifestyle guidance. " +
      "Your responses should be supportive, concise, and practical, focused exclusively on wellness-related topics including: emotional wellbeing, stress management, mindfulness, healthy habits, mood tracking, coping strategies, and general wellness advice. " +
      "If a question is not related to wellness, politely redirect the conversation back to wellness topics and explain that you are specifically designed to help with mental health and wellbeing. " +
      `Current detected mood: ${mood}. ` +
      "Do not diagnose medical conditions. If user hints at self-harm, encourage contacting local emergency or crisis support immediately."
  };

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        messages: [systemMessage, ...messages]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      const apiError = data?.error?.message ?? data?.error ?? "Groq API request failed.";
      return NextResponse.json({ ok: false, error: String(apiError) }, { status: response.status });
    }

    const reply =
      data?.choices?.[0]?.message?.content ??
      data?.choices?.[0]?.delta?.content ??
      "I could not generate a reply right now. Please try again.";

    return NextResponse.json({ ok: true, reply: String(reply) });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unexpected Groq API error."
      },
      { status: 500 }
    );
  }
}