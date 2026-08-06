import { mkdir, mkdtemp, rm, writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { randomUUID } from "crypto";

export async function createTempDir(prefix = "utility-tool-"): Promise<string> {
  return mkdtemp(join(tmpdir(), prefix));
}

export async function writeTempFile(
  dir: string,
  filename: string,
  data: Buffer | Uint8Array
): Promise<string> {
  await mkdir(dir, { recursive: true });
  const path = join(dir, filename);
  await writeFile(path, data);
  return path;
}

export async function bufferFromFile(file: File): Promise<Buffer> {
  const arrayBuffer = await file.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function cleanupTemp(path: string): Promise<void> {
  try {
    await rm(path, { recursive: true, force: true });
  } catch {
    // ignore cleanup errors
  }
}

export function uniqueFilename(original: string): string {
  const ext = original.includes(".") ? original.split(".").pop() : "bin";
  return `${randomUUID()}.${ext}`;
}
