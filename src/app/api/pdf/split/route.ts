import { NextRequest, NextResponse } from "next/server";
import { splitPdf, splitPdfPerPage } from "@/lib/services/pdf-service";
import { bufferFromFile } from "@/lib/utils/server-files";

export const runtime = "nodejs";
export const maxDuration = 60;

type PageRange = { start: number; end: number };

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const mode = String(form.get("mode") ?? "pages");
    const input = await bufferFromFile(file);

    let results: { buffer: Buffer; filename: string }[];

    if (mode === "range") {
      const rangesRaw = form.get("ranges");
      if (!rangesRaw || typeof rangesRaw !== "string") {
        return NextResponse.json({ error: "Ranges required for range mode" }, { status: 400 });
      }
      let ranges: PageRange[];
      try {
        ranges = JSON.parse(rangesRaw) as PageRange[];
      } catch {
        return NextResponse.json({ error: "Invalid ranges JSON" }, { status: 400 });
      }
      if (!Array.isArray(ranges) || !ranges.length) {
        return NextResponse.json({ error: "At least one range required" }, { status: 400 });
      }
      results = await splitPdf(input, ranges);
    } else {
      results = await splitPdfPerPage(input);
    }

    if (!results.length) {
      return NextResponse.json({ error: "No pages to split" }, { status: 400 });
    }

    return NextResponse.json({
      files: results.map((r) => ({
        filename: r.filename,
        data: r.buffer.toString("base64"),
      })),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Split failed" },
      { status: 500 }
    );
  }
}
