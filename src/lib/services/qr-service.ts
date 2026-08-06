import QRCode from "qrcode";

export type QrOptions = {
  content: string;
  size?: number;
  dark?: string;
  light?: string;
  errorCorrectionLevel?: "L" | "M" | "Q" | "H";
  format?: "png" | "svg";
};

export async function generateQr(options: QrOptions): Promise<{ buffer: Buffer; mime: string; filename: string }> {
  const size = options.size ?? 300;
  const dark = options.dark ?? "#000000";
  const light = options.light ?? "#ffffff";
  const errorCorrectionLevel = options.errorCorrectionLevel ?? "M";
  const format = options.format ?? "png";

  if (format === "svg") {
    const svg = await QRCode.toString(options.content, {
      type: "svg",
      width: size,
      color: { dark, light },
      errorCorrectionLevel,
      margin: 2,
    });
    return {
      buffer: Buffer.from(svg),
      mime: "image/svg+xml",
      filename: "qrcode.svg",
    };
  }

  const buffer = await QRCode.toBuffer(options.content, {
    type: "png",
    width: size,
    color: { dark, light },
    errorCorrectionLevel,
    margin: 2,
  });

  return { buffer, mime: "image/png", filename: "qrcode.png" };
}

export function buildWifiQr(ssid: string, password: string, encryption: "WPA" | "WEP" | "nopass" = "WPA"): string {
  return `WIFI:T:${encryption};S:${ssid};P:${password};;`;
}

export function buildVCard(name: string, phone?: string, email?: string): string {
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${name}`,
    phone ? `TEL:${phone}` : "",
    email ? `EMAIL:${email}` : "",
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\n");
}
