import { NextRequest, NextResponse } from "next/server";
import { outputFilename, removeBackgroundSimple } from "@/lib/services/image-service";
import { bufferFromFile } from "@/lib/utils/server-files";
import { getImageMime } from "@/lib/utils/formats";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const input = await bufferFromFile(file);
    const result = await removeBackgroundSimple(input);
    const filename = outputFilename(file.name, result.format, "-nobg");

    return new NextResponse(new Uint8Array(result.buffer), {
      headers: {
        "Content-Type": getImageMime(result.format),
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Background removal failed" },
      { status: 500 }
    );
  }
}
