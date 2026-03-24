import { NextResponse } from "next/server";
import { generateEngineeringPackage } from "@/lib/electrical/diagram";
import { DiagramRequest } from "@/types/project";

export async function POST(request: Request) {
  const payload = (await request.json()) as DiagramRequest;
  return NextResponse.json(generateEngineeringPackage(payload));
}
