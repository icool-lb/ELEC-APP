import { NextResponse } from "next/server";
import { calculateCable } from "@/lib/electrical/cable";

export async function POST(request: Request) {
  const payload = await request.json();
  return NextResponse.json(calculateCable(payload));
}
