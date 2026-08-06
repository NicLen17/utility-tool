export type ToolCategory =
  | "image"
  | "video"
  | "audio"
  | "pdf"
  | "qr"
  | "dev";

export type ToolDefinition = {
  id: string;
  name: string;
  description: string;
  href: string;
  category: ToolCategory;
  icon: string;
  keywords: string[];
  phase: number;
};

export type ImageFormat =
  | "jpeg"
  | "png"
  | "webp"
  | "avif"
  | "tiff"
  | "gif"
  | "bmp";

export type VideoFormat = "mp4" | "webm" | "mov" | "avi" | "mkv";

export type AudioFormat = "mp3" | "wav" | "flac" | "ogg" | "aac" | "m4a";

export type ProcessingStatus =
  | "idle"
  | "uploading"
  | "processing"
  | "done"
  | "error";

export type FileResult = {
  blob: Blob;
  filename: string;
  originalSize: number;
  resultSize: number;
};

export type BatchFileItem = {
  id: string;
  file: File;
  status: ProcessingStatus;
  progress: number;
  error?: string;
  result?: FileResult;
};
