import { NextRequest, NextResponse } from "next/server";
import { compressPdf } from "@/lib/services/pdf-service";
import { bufferFromFile } from "@/lib/utils/server-files";
import { changeExtension } from "@/lib/utils/file-helpers";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const input = await bufferFromFile(file);
    const result = await compressPdf(input);
    const filename = changeExtension(file.name, "pdf").replace(/\.pdf$/i, "-compressed.pdf");

    return new NextResponse(new Uint8Array(result), {
      headers: {
        "Content-Type": "application/pdf",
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
