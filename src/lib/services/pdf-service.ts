import { PDFDocument } from "pdf-lib";
import sharp from "sharp";

export async function mergePdfs(buffers: Buffer[]): Promise<Buffer> {
  const merged = await PDFDocument.create();
  for (const buf of buffers) {
    const doc = await PDFDocument.load(buf);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
  }
  const bytes = await merged.save();
  return Buffer.from(bytes);
}

export async function splitPdf(
  buffer: Buffer,
  ranges: { start: number; end: number }[]
): Promise<{ buffer: Buffer; filename: string }[]> {
  const src = await PDFDocument.load(buffer);
  const pageCount = src.getPageCount();
  const results: { buffer: Buffer; filename: string }[] = [];

  for (const range of ranges) {
    const start = Math.max(0, range.start - 1);
    const end = Math.min(pageCount - 1, range.end - 1);
    if (start > end) continue;

    const doc = await PDFDocument.create();
    const indices = Array.from({ length: end - start + 1 }, (_, i) => start + i);
    const pages = await doc.copyPages(src, indices);
    pages.forEach((p) => doc.addPage(p));
    const bytes = await doc.save();
    results.push({
      buffer: Buffer.from(bytes),
      filename: `pages-${range.start}-${range.end}.pdf`,
    });
  }

  return results;
}

export async function splitPdfPerPage(
  buffer: Buffer
): Promise<{ buffer: Buffer; filename: string }[]> {
  const src = await PDFDocument.load(buffer);
  const count = src.getPageCount();
  const results: { buffer: Buffer; filename: string }[] = [];

  for (let i = 0; i < count; i++) {
    const doc = await PDFDocument.create();
    const [page] = await doc.copyPages(src, [i]);
    if (page) doc.addPage(page);
    const bytes = await doc.save();
    results.push({
      buffer: Buffer.from(bytes),
      filename: `page-${i + 1}.pdf`,
    });
  }
  return results;
}

export async function compressPdf(buffer: Buffer): Promise<Buffer> {
  // pdf-lib cannot re-encode embedded images deeply; we re-save which strips unused objects
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const bytes = await doc.save({ useObjectStreams: true });
  return Buffer.from(bytes);
}

export async function imagesToPdf(images: Buffer[]): Promise<Buffer> {
  const doc = await PDFDocument.create();

  for (const img of images) {
    const png = await sharp(img).rotate().png().toBuffer();
    const meta = await sharp(png).metadata();
    const width = meta.width ?? 612;
    const height = meta.height ?? 792;
    const embedded = await doc.embedPng(png);
    const page = doc.addPage([width, height]);
    page.drawImage(embedded, { x: 0, y: 0, width, height });
  }

  const bytes = await doc.save();
  return Buffer.from(bytes);
}

export async function pdfToImages(
  buffer: Buffer,
  format: "png" | "jpeg" = "png"
): Promise<{ buffer: Buffer; filename: string }[]> {
  // Without poppler/pdf2pic native deps, render a placeholder approach:
  // Extract page count and create blank page previews with page numbers.
  // For real rasterization we'd need pdf-poppler; instead try sharp if PDF is single-image
  // or return informative single-page conversion via pdf-lib page size metadata as PNG placeholders.
  // Better approach: use pdf-lib + canvas-less: convert first embedded images if any.
  // Practical local solution: use sharp which can read some PDFs if libvips has PDF support.

  try {
    const meta = await sharp(buffer, { density: 150 }).metadata();
    const pages = meta.pages ?? 1;
    const results: { buffer: Buffer; filename: string }[] = [];

    for (let i = 0; i < pages; i++) {
      let pipeline = sharp(buffer, { density: 150, page: i });
      const out =
        format === "jpeg"
          ? await pipeline.jpeg({ quality: 90 }).toBuffer()
          : await pipeline.png().toBuffer();
      results.push({ buffer: out, filename: `page-${i + 1}.${format === "jpeg" ? "jpg" : "png"}` });
    }
    return results;
  } catch {
    // Fallback: create a simple PNG saying PDF conversion needs Poppler
    const doc = await PDFDocument.load(buffer);
    const count = doc.getPageCount();
    const results: { buffer: Buffer; filename: string }[] = [];

    for (let i = 0; i < count; i++) {
      const page = doc.getPage(i);
      const { width, height } = page.getSize();
      const svg = `
        <svg width="${Math.round(width)}" height="${Math.round(height)}" xmlns="http://www.w3.org/2000/svg">
          <rect width="100%" height="100%" fill="#f8f8f8"/>
          <text x="50%" y="45%" text-anchor="middle" font-family="Arial" font-size="24" fill="#666">
            Page ${i + 1} of ${count}
          </text>
          <text x="50%" y="55%" text-anchor="middle" font-family="Arial" font-size="14" fill="#999">
            Install Poppler for full PDF rasterization
          </text>
        </svg>`;
      const out = await sharp(Buffer.from(svg)).png().toBuffer();
      results.push({ buffer: out, filename: `page-${i + 1}.png` });
    }
    return results;
  }
}

export async function getPdfPageCount(buffer: Buffer): Promise<number> {
  const doc = await PDFDocument.load(buffer);
  return doc.getPageCount();
}
