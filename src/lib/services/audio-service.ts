import ffmpeg from "fluent-ffmpeg";
import { join } from "path";
import { readFile } from "fs/promises";
import type { AudioFormat } from "@/types";
import { createTempDir, writeTempFile, cleanupTemp, uniqueFilename } from "@/lib/utils/server-files";

export type AudioConvertOptions = {
  format: AudioFormat;
  bitrate?: string;
  onProgress?: (percent: number) => void;
};

export type AudioCompressOptions = {
  bitrate?: string;
  format?: AudioFormat;
  onProgress?: (percent: number) => void;
};

function audioCodec(format: AudioFormat): { codec: string; ext: string } {
  switch (format) {
    case "mp3":
      return { codec: "libmp3lame", ext: "mp3" };
    case "wav":
      return { codec: "pcm_s16le", ext: "wav" };
    case "flac":
      return { codec: "flac", ext: "flac" };
    case "ogg":
      return { codec: "libvorbis", ext: "ogg" };
    case "aac":
      return { codec: "aac", ext: "aac" };
    case "m4a":
      return { codec: "aac", ext: "m4a" };
    default:
      return { codec: "libmp3lame", ext: "mp3" };
  }
}

function runFfmpeg(
  inputPath: string,
  outputPath: string,
  configure: (cmd: ffmpeg.FfmpegCommand) => void,
  onProgress?: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    let cmd = ffmpeg(inputPath).noVideo();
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

export async function convertAudio(
  input: Buffer,
  originalName: string,
  options: AudioConvertOptions
): Promise<{ buffer: Buffer; format: AudioFormat; filename: string }> {
  const { codec, ext } = audioCodec(options.format);
  const dir = await createTempDir("audio-");
  try {
    const inPath = await writeTempFile(dir, uniqueFilename(originalName), input);
    const outPath = join(dir, `out.${ext}`);

    await runFfmpeg(
      inPath,
      outPath,
      (cmd) => {
        cmd.audioCodec(codec);
        if (options.bitrate && options.format !== "wav" && options.format !== "flac") {
          cmd.audioBitrate(options.bitrate);
        }
      },
      options.onProgress
    );

    const buffer = await readFile(outPath);
    const base = originalName.replace(/\.[^.]+$/, "");
    return { buffer, format: options.format, filename: `${base}.${ext}` };
  } finally {
    await cleanupTemp(dir);
  }
}

export async function compressAudio(
  input: Buffer,
  originalName: string,
  options: AudioCompressOptions = {}
): Promise<{ buffer: Buffer; format: AudioFormat; filename: string }> {
  const format = options.format ?? "mp3";
  const bitrate = options.bitrate ?? "128k";
  return convertAudio(input, originalName, {
    format,
    bitrate,
    onProgress: options.onProgress,
  });
}
