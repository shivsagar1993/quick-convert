import type {
  ConversionSettings,
  PreflightMessage,
  SourceVideoMetadata,
} from "@/types/converter";
import { FORMAT_MAP, formatBytes } from "@/lib/format-matrix";

export function evaluatePreflight(
  source: SourceVideoMetadata,
  settings: ConversionSettings
): PreflightMessage[] {
  const messages: PreflightMessage[] = [];
  const targetFormat = FORMAT_MAP[settings.outputFormat];

  // Critical: same format guard
  if (settings.outputFormat === source.container) {
    messages.push({
      id: "same-format",
      severity: "critical",
      title: "Same-format conversion is disabled",
      detail: `Your source file is already ${source.container.toUpperCase()}. Select a different output format.`,
      blocking: true,
    });
  }

  // Critical: custom aspect ratio validation
  if (settings.aspectRatio === "custom") {
    const w = Number(settings.customWidth);
    const h = Number(settings.customHeight);
    if (!w || !h || w < 64 || h < 64 || w > 3840 || h > 2160) {
      messages.push({
        id: "invalid-custom-aspect",
        severity: "critical",
        title: "Invalid custom dimensions",
        detail: "Custom width and height must be between 64 and 3840 × 2160 pixels.",
        blocking: true,
      });
    }
  }

  // Warning: large input memory advisory
  if (source.sizeBytes > 200 * 1024 * 1024) {
    messages.push({
      id: "large-file-advisory",
      severity: "warning",
      title: "Large file browser memory advisory",
      detail: `Your input is ${formatBytes(source.sizeBytes)}. Browser-based conversion keeps files in memory; if your device runs low on memory, try lowering output resolution (e.g. 1080p or 720p).`,
    });
  }

  // Warning: heavy codecs in WASM
  if (settings.videoCodec === "h265" || settings.videoCodec === "av1") {
    messages.push({
      id: "heavy-codec-warning",
      severity: "warning",
      title: `${settings.videoCodec.toUpperCase()} encoding is CPU-intensive`,
      detail:
        "Software encoding for H.265/AV1 in WebAssembly can be significantly slower than H.264 or VP9.",
    });
  }

  // Warning: subtitle incompatibility
  if (
    settings.selectedSubtitleTrack !== "none" &&
    !targetFormat.supportsSubtitles
  ) {
    messages.push({
      id: "subtitle-incompatible",
      severity: "warning",
      title: `${targetFormat.label} does not support embedded subtitle streams`,
      detail:
        "The selected subtitle track will be excluded automatically (QuickConvert does not burn subtitles into video).",
    });
  }

  // Info: WebM browser preview & codec note
  if (settings.outputFormat === "avi" || settings.outputFormat === "mkv") {
    messages.push({
      id: "browser-preview-note",
      severity: "info",
      title: `${targetFormat.label} preview depends on browser support`,
      detail:
        "Some browsers cannot play AVI or MKV containers natively in the preview player, even when the converted download is completely valid.",
    });
  }

  messages.push({
    id: "execution-mode",
    severity: "info",
    title: "100% Browser-Based FFmpeg.wasm (Self-Hosted)",
    detail:
      "Your video stays on your device and converts locally inside your browser—no server upload required.",
  });

  return messages;
}
