import { NextRequest, NextResponse } from "next/server";
import { pdfToImages } from "@/lib/services/pdf-service";
import { bufferFromFile } from "@/lib/utils/server-files";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const formatRaw = String(form.get("format") ?? "png");
    const format = formatRaw === "jpeg" ? "jpeg" : "png";
    const input = await bufferFromFile(file);
    const results = await pdfToImages(input, format);

    return NextResponse.json({
      files: results.map((r) => ({
        filename: r.filename,
        data: r.buffer.toString("base64"),
      })),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Conversion failed" },
      { status: 500 }
    );
  }
}
