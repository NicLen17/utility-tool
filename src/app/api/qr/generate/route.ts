import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { buildVCard, buildWifiQr, generateQr } from "@/lib/services/qr-service";

export const runtime = "nodejs";

const bodySchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("text"),
    content: z.string().min(1),
    size: z.number().optional(),
    dark: z.string().optional(),
    light: z.string().optional(),
    format: z.enum(["png", "svg"]).optional(),
  }),
  z.object({
    type: z.literal("url"),
    content: z.string().min(1),
    size: z.number().optional(),
    dark: z.string().optional(),
    light: z.string().optional(),
    format: z.enum(["png", "svg"]).optional(),
  }),
  z.object({
    type: z.literal("wifi"),
    ssid: z.string().min(1),
    password: z.string(),
    encryption: z.enum(["WPA", "WEP", "nopass"]).optional(),
    size: z.number().optional(),
    dark: z.string().optional(),
    light: z.string().optional(),
    format: z.enum(["png", "svg"]).optional(),
  }),
  z.object({
    type: z.literal("vcard"),
    name: z.string().min(1),
    phone: z.string().optional(),
    email: z.string().optional(),
    size: z.number().optional(),
    dark: z.string().optional(),
    light: z.string().optional(),
    format: z.enum(["png", "svg"]).optional(),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    const json: unknown = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
    }

    const data = parsed.data;
    const { size, dark, light, format } = data;

    let content: string;
    switch (data.type) {
      case "text":
      case "url":
        content = data.content;
        break;
      case "wifi":
        content = buildWifiQr(data.ssid, data.password, data.encryption ?? "WPA");
        break;
      case "vcard":
        content = buildVCard(data.name, data.phone, data.email);
        break;
    }

    const result = await generateQr({ content, size, dark, light, format });

    return new NextResponse(new Uint8Array(result.buffer), {
      headers: {
        "Content-Type": result.mime,
        "Content-Disposition": `inline; filename="${result.filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "QR generation failed" },
      { status: 500 }
    );
  }
}
