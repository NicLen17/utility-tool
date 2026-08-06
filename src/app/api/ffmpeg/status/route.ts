import { NextResponse } from "next/server";
import { checkFfmpeg } from "@/lib/utils/ffmpeg-check";

export const runtime = "nodejs";

export async function GET() {
  const status = await checkFfmpeg();
  return NextResponse.json(status);
}
