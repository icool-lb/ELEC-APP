import { NextResponse } from "next/server";
import { summarizeSolarHybrid } from "@/lib/electrical/solar";

export async function POST(request: Request) {
  const payload = await request.json();
  return NextResponse.json(summarizeSolarHybrid(payload));
}
