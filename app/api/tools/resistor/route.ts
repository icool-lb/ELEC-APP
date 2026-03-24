import { NextResponse } from "next/server";
import { decodeResistor } from "@/lib/electrical/resistor";

export async function POST(request: Request) {
  const payload = await request.json();
  return NextResponse.json(decodeResistor(payload.bands));
}
