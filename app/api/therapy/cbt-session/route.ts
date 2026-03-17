import { cbtStore } from "@/src/services/mock-db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const item = {
    id: crypto.randomUUID(),
    activatingEvent: body.activatingEvent ?? "",
    belief: body.belief ?? "",
    consequence: body.consequence ?? "",
    distortions: body.distortions ?? [],
    evidenceFor: body.evidenceFor ?? "",
    evidenceAgainst: body.evidenceAgainst ?? "",
    balancedThought: body.balancedThought ?? "",
    timestamp: new Date().toISOString()
  };
  cbtStore.unshift(item);
  return NextResponse.json({ ok: true, item });
}
