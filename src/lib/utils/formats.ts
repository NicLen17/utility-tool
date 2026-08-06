import type { AudioFormat, ImageFormat, VideoFormat } from "@/types";

export const IMAGE_FORMATS: { value: ImageFormat; label: string; mime: string }[] = [
  { value: "jpeg", label: "JPEG", mime: "image/jpeg" },
  { value: "png", label: "PNG", mime: "image/png" },
  { value: "webp", label: "WebP", mime: "image/webp" },
  { value: "avif", label: "AVIF", mime: "image/avif" },
  { value: "tiff", label: "TIFF", mime: "image/tiff" },
  { value: "gif", label: "GIF", mime: "image/gif" },
  { value: "bmp", label: "BMP", mime: "image/bmp" },
];

export const VIDEO_FORMATS: { value: VideoFormat; label: string; mime: string }[] = [
  { value: "mp4", label: "MP4", mime: "video/mp4" },
  { value: "webm", label: "WebM", mime: "video/webm" },
  { value: "mov", label: "MOV", mime: "video/quicktime" },
  { value: "avi", label: "AVI", mime: "video/x-msvideo" },
  { value: "mkv", label: "MKV", mime: "video/x-matroska" },
];

export const AUDIO_FORMATS: { value: AudioFormat; label: string; mime: string }[] = [
  { value: "mp3", label: "MP3", mime: "audio/mpeg" },
  { value: "wav", label: "WAV", mime: "audio/wav" },
  { value: "flac", label: "FLAC", mime: "audio/flac" },
  { value: "ogg", label: "OGG", mime: "audio/ogg" },
  { value: "aac", label: "AAC", mime: "audio/aac" },
  { value: "m4a", label: "M4A", mime: "audio/mp4" },
];

export const IMAGE_ACCEPT = {
  "image/*": [".jpg", ".jpeg", ".png", ".webp", ".avif", ".tiff", ".tif", ".gif", ".bmp", ".heic", ".heif"],
};

export const VIDEO_ACCEPT = {
  "video/*": [".mp4", ".webm", ".mov", ".avi", ".mkv", ".m4v", ".wmv", ".flv"],
};

export const AUDIO_ACCEPT = {
  "audio/*": [".mp3", ".wav", ".flac", ".ogg", ".aac", ".m4a", ".wma", ".opus"],
};

export const PDF_ACCEPT = {
  "application/pdf": [".pdf"],
};

export const SVG_ACCEPT = {
  "image/svg+xml": [".svg"],
};

export const RESIZE_PRESETS = [
  { name: "Instagram Square", width: 1080, height: 1080 },
  { name: "Instagram Story", width: 1080, height: 1920 },
  { name: "Twitter/X Post", width: 1600, height: 900 },
  { name: "Facebook Cover", width: 820, height: 312 },
  { name: "YouTube Thumbnail", width: 1280, height: 720 },
  { name: "LinkedIn Banner", width: 1584, height: 396 },
  { name: "HD 1080p", width: 1920, height: 1080 },
  { name: "Icon 512", width: 512, height: 512 },
] as const;

export function getImageMime(format: ImageFormat): string {
  return IMAGE_FORMATS.find((f) => f.value === format)?.mime ?? "application/octet-stream";
}

export function getExtension(format: string): string {
  if (format === "jpeg") return "jpg";
  return format;
}
