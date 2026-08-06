import { NextRequest, NextResponse } from "next/server";
import { convertAudio } from "@/lib/services/audio-service";
import { bufferFromFile } from "@/lib/utils/server-files";
import { checkFfmpeg } from "@/lib/utils/ffmpeg-check";
import type { AudioFormat } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 180;

export async function POST(req: NextRequest) {
  const ffmpeg = await checkFfmpeg();
  if (!ffmpeg.available) {
    return NextResponse.json({ error: ffmpeg.error }, { status: 503 });
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const format = form.get("format") as AudioFormat | null;
    if (!format) {
      return NextResponse.json({ error: "Format required" }, { status: 400 });
    }

    const bitrate = (form.get("bitrate") as string | null) ?? undefined;
    const input = await bufferFromFile(file);
    const result = await convertAudio(input, file.name, { format, bitrate: bitrate ?? undefined });

    return new NextResponse(new Uint8Array(result.buffer), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${result.filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Audio conversion failed" },
      { status: 500 }
    );
  }
}
