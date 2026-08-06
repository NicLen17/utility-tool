import ffmpeg from "fluent-ffmpeg";
import { join } from "path";
import type { VideoFormat } from "@/types";
import { createTempDir, writeTempFile, cleanupTemp, uniqueFilename } from "@/lib/utils/server-files";
import { readFile } from "fs/promises";

export type VideoCompressOptions = {
  crf?: number;
  preset?: "ultrafast" | "fast" | "medium" | "slow";
  format?: VideoFormat;
  onProgress?: (percent: number) => void;
};

export type VideoConvertOptions = {
  format: VideoFormat;
  onProgress?: (percent: number) => void;
};

function formatToExt(format: VideoFormat): string {
  return format;
}

function videoCodec(format: VideoFormat): { vcodec: string; acodec: string } {
  switch (format) {
    case "webm":
      return { vcodec: "libvpx-vp9", acodec: "libopus" };
    case "mp4":
    case "mov":
    case "mkv":
    case "avi":
    default:
      return { vcodec: "libx264", acodec: "aac" };
  }
}

function runFfmpeg(
  inputPath: string,
  outputPath: string,
  configure: (cmd: ffmpeg.FfmpegCommand) => void,
  onProgress?: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    let cmd = ffmpeg(inputPath);
    configure(cmd);
    cmd
      .on("progress", (p) => {
        if (typeof p.percent === "number" && onProgress) {
          onProgress(Math.min(99, Math.max(0, p.percent)));
        }
      })
      .on("end", () => {
        onProgress?.(100);
        resolve();
      })
      .on("error", (err) => reject(err))
      .save(outputPath);
  });
}

export async function compressVideo(
  input: Buffer,
  originalName: string,
  options: VideoCompressOptions = {}
): Promise<{ buffer: Buffer; format: VideoFormat; filename: string }> {
  const format = options.format ?? "mp4";
  const crf = options.crf ?? 28;
  const preset = options.preset ?? "medium";
  const dir = await createTempDir("video-");
  try {
    const inPath = await writeTempFile(dir, uniqueFilename(originalName), input);
    const outName = `out.${formatToExt(format)}`;
    const outPath = join(dir, outName);
    const { vcodec, acodec } = videoCodec(format);

    await runFfmpeg(
      inPath,
      outPath,
      (cmd) => {
        cmd
          .videoCodec(vcodec)
          .audioCodec(acodec)
          .outputOptions([`-crf ${crf}`, `-preset ${preset}`]);
        if (format === "mp4" || format === "mov") {
          cmd.outputOptions(["-movflags +faststart"]);
        }
      },
      options.onProgress
    );

    const buffer = await readFile(outPath);
    const base = originalName.replace(/\.[^.]+$/, "");
    return { buffer, format, filename: `${base}-compressed.${formatToExt(format)}` };
  } finally {
    await cleanupTemp(dir);
  }
}

export async function convertVideo(
  input: Buffer,
  originalName: string,
  options: VideoConvertOptions
): Promise<{ buffer: Buffer; format: VideoFormat; filename: string }> {
  const format = options.format;
  const dir = await createTempDir("video-");
  try {
    const inPath = await writeTempFile(dir, uniqueFilename(originalName), input);
    const outPath = join(dir, `out.${formatToExt(format)}`);
    const { vcodec, acodec } = videoCodec(format);

    await runFfmpeg(
      inPath,
      outPath,
      (cmd) => {
        cmd.videoCodec(vcodec).audioCodec(acodec);
        if (format === "mp4" || format === "mov") {
          cmd.outputOptions(["-movflags +faststart"]);
        }
      },
      options.onProgress
    );

    const buffer = await readFile(outPath);
    const base = originalName.replace(/\.[^.]+$/, "");
    return { buffer, format, filename: `${base}.${formatToExt(format)}` };
  } finally {
    await cleanupTemp(dir);
  }
}
