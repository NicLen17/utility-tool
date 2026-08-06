import { NextRequest, NextResponse } from "next/server";
import { resizeImage, outputFilename } from "@/lib/services/image-service";
import { bufferFromFile } from "@/lib/utils/server-files";
import { getImageMime } from "@/lib/utils/formats";
import type { ImageFormat } from "@/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const width = form.get("width") ? Number(form.get("width")) : undefined;
    const height = form.get("height") ? Number(form.get("height")) : undefined;
    const maintainAspect = form.get("maintainAspect") !== "false";
    const format = (form.get("format") as ImageFormat | null) ?? undefined;
    const quality = Number(form.get("quality") ?? 90);

    if (!width && !height) {
      return NextResponse.json({ error: "Width or height required" }, { status: 400 });
    }

    const input = await bufferFromFile(file);
    const result = await resizeImage(input, {
      width: width && Number.isFinite(width) ? width : undefined,
      height: height && Number.isFinite(height) ? height : undefined,
      maintainAspect,
      format,
      quality: Number.isFinite(quality) ? quality : 90,
    });

    const filename = outputFilename(file.name, result.format, "-resized");
    return new NextResponse(new Uint8Array(result.buffer), {
      headers: {
        "Content-Type": getImageMime(result.format),
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Resize failed" },
      { status: 500 }
    );
  }
}
