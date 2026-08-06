import { NextRequest, NextResponse } from "next/server";
import { cropImage, outputFilename } from "@/lib/services/image-service";
import { bufferFromFile } from "@/lib/utils/server-files";
import { getImageMime } from "@/lib/utils/formats";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const left = Number(form.get("left") ?? 0);
    const top = Number(form.get("top") ?? 0);
    const width = Number(form.get("width") ?? 0);
    const height = Number(form.get("height") ?? 0);
    const rotate = Number(form.get("rotate") ?? 0);

    if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
      return NextResponse.json({ error: "Valid width and height required" }, { status: 400 });
    }

    const input = await bufferFromFile(file);
    const result = await cropImage(input, {
      left: Number.isFinite(left) ? left : 0,
      top: Number.isFinite(top) ? top : 0,
      width,
      height,
      rotate: Number.isFinite(rotate) && rotate !== 0 ? rotate : undefined,
    });

    const filename = outputFilename(file.name, result.format, "-cropped");
    return new NextResponse(new Uint8Array(result.buffer), {
      headers: {
        "Content-Type": getImageMime(result.format),
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Crop failed" },
      { status: 500 }
    );
  }
}
