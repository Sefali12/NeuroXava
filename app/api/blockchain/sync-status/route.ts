import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ synced: true, hash: "0x9f2b1a47f0aa", network: "mock-chain" });
}
