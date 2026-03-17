import { journalStore } from "@/src/services/mock-db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ items: journalStore });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const item = {
    id: crypto.randomUUID(),
    text: body.text ?? "",
    mood: body.mood ?? "neutral",
    category: body.category ?? "Free Write",
    timestamp: new Date().toISOString()
  };
  journalStore.unshift(item);
  return NextResponse.json({ ok: true, item });
}
