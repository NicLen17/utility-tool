import { NextRequest, NextResponse } from "next/server";
import { getImageMetadata, outputFilename, stripMetadata } from "@/lib/services/image-service";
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

    const action = String(form.get("action") ?? "view");
    const input = await bufferFromFile(file);

    if (action === "strip") {
      const result = await stripMetadata(input);
      const filename = outputFilename(file.name, result.format, "-clean");
      return new NextResponse(new Uint8Array(result.buffer), {
        headers: {
          "Content-Type": getImageMime(result.format),
          "Content-Disposition": `attachment; filename="${filename}"`,
        },
      });
    }

    const metadata = await getImageMetadata(input);
    return NextResponse.json({
      filename: file.name,
      metadata: {
        format: metadata.format,
        width: metadata.width,
        height: metadata.height,
        space: metadata.space,
        channels: metadata.channels,
        depth: metadata.depth,
        density: metadata.density,
        hasProfile: metadata.hasProfile,
        hasAlpha: metadata.hasAlpha,
        orientation: metadata.orientation,
        exif: metadata.exif ? "[binary EXIF data present]" : undefined,
        iptc: metadata.iptc ? "[binary IPTC data present]" : undefined,
        xmp: metadata.xmp ? "[binary XMP data present]" : undefined,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Metadata operation failed" },
      { status: 500 }
    );
  }
}
