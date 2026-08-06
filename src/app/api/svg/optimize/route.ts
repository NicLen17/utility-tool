import { NextRequest, NextResponse } from "next/server";
import { optimize } from "svgo";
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
    const svg = input.toString("utf-8");
    const result = optimize(svg, {
      multipass: true,
      plugins: ["preset-default"],
    });

    const output = Buffer.from(result.data, "utf-8");
    const filename = changeExtension(file.name, "svg").replace(/\.svg$/i, "-optimized.svg");

    return new NextResponse(new Uint8Array(output), {
      headers: {
        "Content-Type": "image/svg+xml",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "SVG optimization failed" },
      { status: 500 }
    );
  }
}
