export type VideoFormat = "mp4" | "webm" | "mov" | "avi" | "mkv";

export type ResolutionOption = "original" | "4k" | "1080p" | "720p" | "480p";
export type FpsOption = "original" | "24" | "30" | "60";
export type QualityPreset = "original" | "high" | "balanced" | "standard" | "custom";
export type AspectRatioOption = "original" | "16:9" | "9:16" | "1:1" | "custom";

export type VideoCodecOption =
  | "auto"
  | "h264"
  | "h265"
  | "vp9"
  | "av1"
  | "vp8"
  | "mpeg4"
  | "mjpeg";

export type AudioCodecOption = "auto" | "aac" | "vorbis" | "opus" | "mp3";
export type AudioBitrateOption = "auto" | "64" | "96" | "128" | "192" | "256" | "320" | "custom";
export type AudioSampleRateOption = "original" | "44100" | "48000" | "96000";
export type AudioChannelsOption = "original" | "1" | "2" | "6" | "8";

export interface AudioTrackInfo {
  index: number;
  language?: string;
  codec?: string;
  channels?: string;
  label: string;
}

export interface SubtitleTrackInfo {
  index: number;
  language?: string;
  codec?: string;
  label: string;
}

export interface SourceVideoMetadata {
  jobId?: string;
  file?: File;
  name: string;
  sizeBytes: number;
  container: VideoFormat;
  mimeType: string;
  durationSeconds: number;
  width: number;
  height: number;
  fps: number | null;
  videoCodec: string | null;
  audioCodec: string | null;
  hasAudio: boolean;
  audioTracks: AudioTrackInfo[];
  subtitleTracks: SubtitleTrackInfo[];
  thumbnailUrl: string | null;
  colorInfo?: string | null;
}

export interface ConversionSettings {
  outputFormat: VideoFormat;
  // Video settings
  resolution: ResolutionOption;
  fps: FpsOption;
  qualityPreset: QualityPreset;
  qualityValue: number; // 1-100 (Original=100, High=85, Balanced=70, Standard=50)
  aspectRatio: AspectRatioOption;
  customWidth: number | "";
  customHeight: number | "";
  videoCodec: VideoCodecOption;
  videoBitrateMode: "auto" | "custom";
  videoBitrateMbps: number | "";
  // Audio settings
  audioCodec: AudioCodecOption;
  audioBitrate: AudioBitrateOption;
  audioCustomBitrateKbps: number | "";
  audioSampleRate: AudioSampleRateOption;
  audioChannels: AudioChannelsOption;
  audioVolumePercent: number; // 0-200, default 100
  selectedAudioTrack: number;
  // Subtitles
  selectedSubtitleTrack: number | "none";
}

export type PreflightSeverity = "critical" | "warning" | "info";

export interface PreflightMessage {
  id: string;
  severity: PreflightSeverity;
  title: string;
  detail: string;
  blocking?: boolean;
}

export type EngineStage =
  | "idle"
  | "loading-engine"
  | "converting"
  | "verifying"
  | "completed"
  | "cancelled"
  | "error";

export interface ConversionProgressState {
  stage: EngineStage;
  progressPercent: number | null; // null = indeterminate
  speedX: number | null; // null = Calculating...
  etaSeconds: number | null; // null = hidden
  statusText: string;
  isMultithreaded: boolean;
  elapsedMs: number;
}

export interface ValidationCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface ConversionResult {
  outputBlob?: Blob;
  outputUrl: string;
  outputFilename: string;
  outputFormat: VideoFormat;
  outputSizeBytes: number;
  originalSizeBytes: number;
  durationSeconds: number;
  width: number;
  height: number;
  fps: number | null;
  videoCodec: string;
  audioCodec: string | null;
  videoBitrateLabel: string;
  audioBitrateLabel: string | null;
  streamHandling: "Smart Copy" | "Re-encoded" | "Hybrid (Copy + Re-encode)";
  subtitleInfo: string;
  processingTimeMs: number;
  speedMultiplier: number | null; // media duration / processing time (1 decimal place)
  thumbnailUrl: string | null;
  validationChecks: ValidationCheckItem[];
  outputVerified: boolean;
  warnings: string[];
}

export interface ConversionError {
  code:
    | "ENGINE_LOAD_FAILED"
    | "UNSUPPORTED_CODEC"
    | "INSUFFICIENT_MEMORY"
    | "CORRUPTED_VIDEO"
    | "OUTPUT_VALIDATION_FAILED"
    | "CONVERSION_FAILED";
  title: string;
  message: string;
  suggestion: string;
  canRetry: boolean;
  canRetrySingleThread?: boolean;
  canRetryLowerResolution?: boolean;
}
