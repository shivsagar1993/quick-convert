import type {
  AudioCodecOption,
  ConversionSettings,
  SourceVideoMetadata,
  VideoCodecOption,
  VideoFormat,
} from "@/types/converter";

export const MAX_FILE_SIZE_BYTES = 500 * 1024 * 1024; // 500 MB strict cap
export const MAX_DURATION_SECONDS = 60 * 60; // 60 minutes
export const MAX_WIDTH = 3840;
export const MAX_HEIGHT = 2160;

export interface FormatDefinition {
  id: VideoFormat;
  label: string;
  extension: string;
  mimeType: string;
  description: string;
  videoCodecs: VideoCodecOption[];
  defaultVideoCodec: Exclude<VideoCodecOption, "auto">;
  audioCodecs: AudioCodecOption[];
  defaultAudioCodec: Exclude<AudioCodecOption, "auto">;
  supportsSubtitles: boolean;
}

export const FORMAT_LIST: FormatDefinition[] = [
  {
    id: "mp4",
    label: "MP4",
    extension: ".mp4",
    mimeType: "video/mp4",
    description: "Universal compatibility across web, mobile & desktop",
    videoCodecs: ["auto", "h264", "h265", "av1", "mpeg4"],
    defaultVideoCodec: "h264",
    audioCodecs: ["auto", "aac", "mp3", "opus"],
    defaultAudioCodec: "aac",
    supportsSubtitles: true,
  },
  {
    id: "webm",
    label: "WebM",
    extension: ".webm",
    mimeType: "video/webm",
    description: "Open web-optimized container for modern browsers",
    videoCodecs: ["auto", "vp8", "vp9", "av1"],
    defaultVideoCodec: "vp8",
    audioCodecs: ["auto", "vorbis", "opus"],
    defaultAudioCodec: "vorbis",
    supportsSubtitles: false,
  },
  {
    id: "mov",
    label: "MOV",
    extension: ".mov",
    mimeType: "video/quicktime",
    description: "Apple QuickTime format for macOS, iOS & editing",
    videoCodecs: ["auto", "h264", "h265", "mjpeg"],
    defaultVideoCodec: "h264",
    audioCodecs: ["auto", "aac", "mp3"],
    defaultAudioCodec: "aac",
    supportsSubtitles: true,
  },
  {
    id: "avi",
    label: "AVI",
    extension: ".avi",
    mimeType: "video/x-msvideo",
    description: "Legacy Windows container for older media players",
    videoCodecs: ["auto", "mpeg4", "h264", "mjpeg"],
    defaultVideoCodec: "mpeg4",
    audioCodecs: ["auto", "mp3", "aac"],
    defaultAudioCodec: "mp3",
    supportsSubtitles: false,
  },
  {
    id: "mkv",
    label: "MKV",
    extension: ".mkv",
    mimeType: "video/x-matroska",
    description: "Flexible Matroska container with broad codec & track support",
    videoCodecs: ["auto", "h264", "h265", "vp9", "av1", "vp8", "mpeg4"],
    defaultVideoCodec: "h264",
    audioCodecs: ["auto", "aac", "vorbis", "mp3", "opus"],
    defaultAudioCodec: "aac",
    supportsSubtitles: true,
  },
];

export const FORMAT_MAP: Record<VideoFormat, FormatDefinition> = Object.fromEntries(
  FORMAT_LIST.map((f) => [f.id, f])
) as Record<VideoFormat, FormatDefinition>;

export const VIDEO_CODEC_LABELS: Record<VideoCodecOption, string> = {
  auto: "Auto (Recommended)",
  h264: "H.264 (AVC)",
  h265: "H.265 (HEVC)",
  vp9: "VP9",
  av1: "AV1",
  vp8: "VP8",
  mpeg4: "MPEG-4 Part 2",
  mjpeg: "MJPEG",
};

export const AUDIO_CODEC_LABELS: Record<AudioCodecOption, string> = {
  auto: "Auto (Recommended)",
  aac: "AAC",
  vorbis: "Vorbis",
  opus: "Opus",
  mp3: "MP3",
};

export function detectContainerFromFile(file: File): VideoFormat | null {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "mp4" || ext === "m4v") return "mp4";
  if (ext === "webm") return "webm";
  if (ext === "mov") return "mov";
  if (ext === "avi") return "avi";
  if (ext === "mkv") return "mkv";

  const mime = file.type.toLowerCase();
  if (mime === "video/mp4") return "mp4";
  if (mime === "video/webm") return "webm";
  if (mime === "video/quicktime") return "mov";
  if (mime === "video/x-msvideo" || mime === "video/avi") return "avi";
  if (mime === "video/x-matroska") return "mkv";

  return null;
}

export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

export function getDefaultOutputFormat(sourceFormat: VideoFormat): VideoFormat {
  if (sourceFormat === "mp4") return "webm";
  return "mp4";
}

export function createDefaultSettings(
  source: SourceVideoMetadata
): ConversionSettings {
  const outputFormat = getDefaultOutputFormat(source.container);
  const mobile = isMobileDevice();
  return {
    outputFormat,
    resolution: mobile && (source.height === 0 || source.height > 720) ? "720p" : "original",
    fps: "original",
    qualityPreset: "balanced",
    qualityValue: 70,
    aspectRatio: "original",
    customWidth: "",
    customHeight: "",
    videoCodec: "auto",
    videoBitrateMode: "auto",
    videoBitrateMbps: "",
    audioCodec: "auto",
    audioBitrate: "auto",
    audioCustomBitrateKbps: "",
    audioSampleRate: "original",
    audioChannels: "original",
    audioVolumePercent: 100,
    selectedAudioTrack: 0,
    selectedSubtitleTrack: source.subtitleTracks.length > 0 ? 0 : "none",
  };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIdx = 0;
  while (value >= 1024 && unitIdx < units.length - 1) {
    value /= 1024;
    unitIdx++;
  }
  return `${value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)} ${units[unitIdx]}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.round(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function getResolutionTargetHeight(option: ConversionSettings["resolution"]): number | null {
  switch (option) {
    case "4k":
      return 2160;
    case "1080p":
      return 1080;
    case "720p":
      return 720;
    case "480p":
      return 480;
    default:
      return null;
  }
}
