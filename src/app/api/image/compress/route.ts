import { NextRequest, NextResponse } from "next/server";
import { compressImage, outputFilename } from "@/lib/services/image-service";
import { bufferFromFile } from "@/lib/utils/server-files";
import { getImageMime } from "@/lib/utils/formats";
import type { ImageFormat } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const quality = Number(form.get("quality") ?? 80);
    const format = (form.get("format") as ImageFormat | null) ?? undefined;
    const input = await bufferFromFile(file);
    const result = await compressImage(input, {
      quality: Number.isFinite(quality) ? quality : 80,
      format,
    });

    const filename = outputFilename(file.name, result.format, "-compressed");
    return new NextResponse(new Uint8Array(result.buffer), {
      headers: {
        "Content-Type": getImageMime(result.format),
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Compression failed" },
      { status: 500 }
    );
  }
}
