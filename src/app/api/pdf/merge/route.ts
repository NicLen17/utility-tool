import { NextRequest, NextResponse } from "next/server";
import { mergePdfs } from "@/lib/services/pdf-service";
import { bufferFromFile } from "@/lib/utils/server-files";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const rawFiles = form.getAll("files[]");
    const files = rawFiles.filter((f): f is File => f instanceof File);

    if (!files.length) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const buffers = await Promise.all(files.map((f) => bufferFromFile(f)));
    const merged = await mergePdfs(buffers);
    const filename = "merged.pdf";

    return new NextResponse(new Uint8Array(merged), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Merge failed" },
      { status: 500 }
    );
  }
}
