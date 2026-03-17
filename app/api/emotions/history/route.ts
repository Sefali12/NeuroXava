import { emotionHistoryStore } from "@/src/services/mock-db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const daysParam = req.nextUrl.searchParams.get("days");
  const days = daysParam ? Number(daysParam) : 7;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const items = emotionHistoryStore.filter((e) => new Date(e.timestamp).getTime() >= cutoff);
  return NextResponse.json({ items });
}
