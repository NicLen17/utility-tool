import { NextRequest, NextResponse } from "next/server";
import { outputFilename, watermarkImage } from "@/lib/services/image-service";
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

    const text = String(form.get("text") ?? "Watermark");
    const opacity = Number(form.get("opacity") ?? 0.4);
    const fontSize = Number(form.get("fontSize") ?? 0);

    const input = await bufferFromFile(file);
    const result = await watermarkImage(input, {
      text,
      opacity: Number.isFinite(opacity) ? opacity : 0.4,
      fontSize: Number.isFinite(fontSize) && fontSize > 0 ? fontSize : undefined,
    });

    const filename = outputFilename(file.name, result.format, "-watermarked");
    return new NextResponse(new Uint8Array(result.buffer), {
      headers: {
        "Content-Type": getImageMime(result.format),
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Watermark failed" },
      { status: 500 }
    );
  }
}
