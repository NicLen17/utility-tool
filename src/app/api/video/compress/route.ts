import { NextRequest, NextResponse } from "next/server";
import { compressVideo } from "@/lib/services/video-service";
import { bufferFromFile } from "@/lib/utils/server-files";
import { checkFfmpeg } from "@/lib/utils/ffmpeg-check";
import type { VideoFormat } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 300;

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

    const crf = Number(form.get("crf") ?? 28);
    const preset = (form.get("preset") as "ultrafast" | "fast" | "medium" | "slow") ?? "medium";
    const format = (form.get("format") as VideoFormat | null) ?? "mp4";
    const input = await bufferFromFile(file);

    const result = await compressVideo(input, file.name, {
      crf: Number.isFinite(crf) ? crf : 28,
      preset,
      format,
    });

    return new NextResponse(new Uint8Array(result.buffer), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${result.filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Video compression failed" },
      { status: 500 }
    );
  }
}
