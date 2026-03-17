import { NextRequest, NextResponse } from "next/server";
import { userSettings } from "@/src/services/mock-db";

export async function GET() {
  return NextResponse.json(userSettings);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  Object.assign(userSettings, body ?? {});
  return NextResponse.json({ ok: true, settings: userSettings });
}
