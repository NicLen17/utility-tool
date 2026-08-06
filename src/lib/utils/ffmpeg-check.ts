import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

export type FfmpegStatus = {
  available: boolean;
  version?: string;
  path?: string;
  error?: string;
};

export async function checkFfmpeg(): Promise<FfmpegStatus> {
  try {
    const { stdout } = await execFileAsync("ffmpeg", ["-version"]);
    const firstLine = stdout.split("\n")[0] ?? "";
    const match = firstLine.match(/ffmpeg version ([^\s]+)/i);
    return {
      available: true,
      version: match?.[1] ?? "unknown",
      path: "ffmpeg",
    };
  } catch {
    return {
      available: false,
      error:
        "FFmpeg is not installed or not in PATH. Install it with: choco install ffmpeg (Windows) or brew install ffmpeg (macOS).",
    };
  }
}
