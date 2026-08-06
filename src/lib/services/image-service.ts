import sharp, { type Metadata, type Sharp } from "sharp";
import type { ImageFormat } from "@/types";
import { getExtension } from "@/lib/utils/formats";

export type CompressOptions = {
  quality?: number;
  format?: ImageFormat;
};

export type ConvertOptions = {
  format: ImageFormat;
  quality?: number;
};

export type ResizeOptions = {
  width?: number;
  height?: number;
  fit?: "cover" | "contain" | "fill" | "inside" | "outside";
  maintainAspect?: boolean;
  format?: ImageFormat;
  quality?: number;
};

export type CropOptions = {
  left: number;
  top: number;
  width: number;
  height: number;
  rotate?: number;
  format?: ImageFormat;
  quality?: number;
};

export type WatermarkOptions = {
  text: string;
  position?: "northwest" | "northeast" | "southwest" | "southeast" | "center";
  opacity?: number;
  fontSize?: number;
  format?: ImageFormat;
  quality?: number;
};

async function applyFormat(
  pipeline: Sharp,
  format: ImageFormat,
  quality = 80
): Promise<Buffer> {
  switch (format) {
    case "jpeg":
      return pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();
    case "png":
      return pipeline.png({ compressionLevel: 9, quality }).toBuffer();
    case "webp":
      return pipeline.webp({ quality }).toBuffer();
    case "avif":
      return pipeline.avif({ quality }).toBuffer();
    case "tiff":
      return pipeline.tiff({ quality }).toBuffer();
    case "gif":
      return pipeline.gif().toBuffer();
    case "bmp":
      return pipeline.png().toBuffer();
    default:
      return pipeline.webp({ quality }).toBuffer();
  }
}

function detectFormat(meta: Metadata): ImageFormat {
  const f = String(meta.format ?? "jpeg");
  if (f === "jpeg" || f === "jpg") return "jpeg";
  if (f === "png") return "png";
  if (f === "webp") return "webp";
  if (f === "avif" || f === "heif") return "avif";
  if (f === "tiff") return "tiff";
  if (f === "gif") return "gif";
  return "jpeg";
}

export async function compressImage(
  input: Buffer,
  options: CompressOptions = {}
): Promise<{ buffer: Buffer; format: ImageFormat; width: number; height: number }> {
  const meta = await sharp(input).metadata();
  const format = options.format ?? detectFormat(meta);
  const quality = options.quality ?? 80;
  const pipeline = sharp(input).rotate();
  const buffer = await applyFormat(pipeline, format, quality);
  const outMeta = await sharp(buffer).metadata();
  return {
    buffer,
    format,
    width: outMeta.width ?? 0,
    height: outMeta.height ?? 0,
  };
}

export async function convertImage(
  input: Buffer,
  options: ConvertOptions
): Promise<{ buffer: Buffer; format: ImageFormat }> {
  const quality = options.quality ?? 90;
  const pipeline = sharp(input).rotate();
  const buffer = await applyFormat(pipeline, options.format, quality);
  return { buffer, format: options.format };
}

export async function resizeImage(
  input: Buffer,
  options: ResizeOptions
): Promise<{ buffer: Buffer; format: ImageFormat; width: number; height: number }> {
  const meta = await sharp(input).metadata();
  const format = options.format ?? detectFormat(meta);
  const quality = options.quality ?? 90;

  let width = options.width;
  let height = options.height;

  if (options.maintainAspect !== false) {
    if (width && !height) height = undefined;
    if (height && !width) width = undefined;
  }

  const pipeline = sharp(input)
    .rotate()
    .resize({
      width,
      height,
      fit: options.fit ?? "inside",
      withoutEnlargement: false,
    });

  const buffer = await applyFormat(pipeline, format, quality);
  const outMeta = await sharp(buffer).metadata();
  return {
    buffer,
    format,
    width: outMeta.width ?? 0,
    height: outMeta.height ?? 0,
  };
}

export async function cropImage(
  input: Buffer,
  options: CropOptions
): Promise<{ buffer: Buffer; format: ImageFormat }> {
  const meta = await sharp(input).metadata();
  const format = options.format ?? detectFormat(meta);
  const quality = options.quality ?? 90;

  let pipeline = sharp(input);
  if (options.rotate) {
    pipeline = pipeline.rotate(options.rotate);
  }
  pipeline = pipeline.extract({
    left: Math.max(0, Math.round(options.left)),
    top: Math.max(0, Math.round(options.top)),
    width: Math.max(1, Math.round(options.width)),
    height: Math.max(1, Math.round(options.height)),
  });

  const buffer = await applyFormat(pipeline, format, quality);
  return { buffer, format };
}

export async function watermarkImage(
  input: Buffer,
  options: WatermarkOptions
): Promise<{ buffer: Buffer; format: ImageFormat }> {
  const meta = await sharp(input).metadata();
  const format = options.format ?? detectFormat(meta);
  const quality = options.quality ?? 90;
  const opacity = options.opacity ?? 0.4;
  const fontSize = options.fontSize ?? Math.max(24, Math.round((meta.width ?? 800) / 20));
  const text = options.text || "Watermark";

  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const svg = `
    <svg width="${meta.width ?? 800}" height="${meta.height ?? 600}">
      <style>
        .wm { fill: rgba(255,255,255,${opacity}); font-size: ${fontSize}px; font-family: Arial, sans-serif; font-weight: bold; }
      </style>
      <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" class="wm"
        transform="rotate(-30 ${((meta.width ?? 800) / 2)} ${((meta.height ?? 600) / 2)})">${escaped}</text>
    </svg>
  `;

  const pipeline = sharp(input)
    .rotate()
    .composite([{ input: Buffer.from(svg), gravity: options.position ?? "center" }]);

  const buffer = await applyFormat(pipeline, format, quality);
  return { buffer, format };
}

export async function stripMetadata(
  input: Buffer
): Promise<{ buffer: Buffer; format: ImageFormat; metadata: Metadata }> {
  const meta = await sharp(input).metadata();
  const format = detectFormat(meta);
  const buffer = await applyFormat(sharp(input).rotate().withMetadata({}), format, 95);
  // Re-strip: withMetadata({}) still may keep some; use removeExif via rotate + no withMetadata
  const clean = await applyFormat(sharp(input).rotate(), format, 95);
  return { buffer: clean, format, metadata: meta };
}

export async function getImageMetadata(input: Buffer): Promise<Metadata> {
  return sharp(input).metadata();
}

export async function removeBackgroundSimple(
  input: Buffer
): Promise<{ buffer: Buffer; format: ImageFormat }> {
  // Lightweight chroma-key style fallback: convert near-white/near-uniform edges to alpha
  // Full AI removal requires @imgly/background-removal-node — use threshold-based approach
  // that works offline without large models: keep subject by creating alpha from luminance.
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const threshold = 245;
  for (let i = 0; i < data.length; i += info.channels) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    if (r >= threshold && g >= threshold && b >= threshold) {
      data[i + 3] = 0;
    }
  }

  const buffer = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();

  return { buffer, format: "png" };
}

export function outputFilename(original: string, format: ImageFormat, suffix = ""): string {
  const base = original.replace(/\.[^.]+$/, "");
  return `${base}${suffix}.${getExtension(format)}`;
}
