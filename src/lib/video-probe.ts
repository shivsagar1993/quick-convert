import type { SourceVideoMetadata } from "@/types/converter";
import {
  detectContainerFromFile,
  FORMAT_MAP,
  formatBytes,
  MAX_DURATION_SECONDS,
  MAX_FILE_SIZE_BYTES,
  MAX_HEIGHT,
  MAX_WIDTH,
} from "@/lib/format-matrix";

export interface VideoProbeSuccess {
  ok: true;
  metadata: SourceVideoMetadata;
}

export interface VideoProbeFailure {
  ok: false;
  title: string;
  message: string;
}

export type VideoProbeResult = VideoProbeSuccess | VideoProbeFailure;

export async function probeAndValidateVideo(file: File): Promise<VideoProbeResult> {
  // 1. Validate container format
  const container = detectContainerFromFile(file);
  if (!container) {
    return {
      ok: false,
      title: "Unsupported file format",
      message: `"${file.name}" is not a supported video container. Please select an MP4, WebM, MOV, AVI, or MKV file.`,
    };
  }

  // 2. Validate strict 500 MB cap
  if (file.size === 0) {
    return {
      ok: false,
      title: "Empty file",
      message: "The selected file is 0 bytes and cannot be converted.",
    };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      title: "File exceeds 500 MB limit",
      message: `This file is ${formatBytes(file.size)}. QuickConvert enforces a 500 MB cap for browser-based conversion.`,
    };
  }

  // 3. Probe metadata via HTMLVideoElement
  const objectUrl = URL.createObjectURL(file);
  try {
    const probed = await readVideoElementMetadata(objectUrl);

    if (!Number.isFinite(probed.duration) || probed.duration <= 0) {
      return {
        ok: false,
        title: "Unreadable video duration",
        message:
          "We could not read a valid duration from this file. Unreadable durations fail validation rather than being guessed.",
      };
    }

    if (probed.duration > MAX_DURATION_SECONDS) {
      return {
        ok: false,
        title: "Video exceeds 60-minute limit",
        message: `This video is ${Math.round(probed.duration / 60)} minutes long. The maximum supported duration is 60 minutes.`,
      };
    }

    if (probed.width <= 0 || probed.height <= 0) {
      return {
        ok: false,
        title: "Unreadable video dimensions",
        message:
          "Could not decode video dimensions. The file may use a codec your browser cannot preview or may be corrupted.",
      };
    }

    if (probed.width > MAX_WIDTH || probed.height > MAX_HEIGHT) {
      return {
        ok: false,
        title: "Resolution exceeds 4K (3840 × 2160) limit",
        message: `Decoded dimensions are ${probed.width} × ${probed.height}. Maximum supported input resolution is 3840 × 2160.`,
      };
    }

    const thumbnailUrl = await extractThumbnailAtMidpoint(probed.video, probed.duration).catch(
      () => null
    );

    // Best-effort audio track detection
    const audioTracksRaw = (probed.video as HTMLVideoElement & {
      audioTracks?: { length: number; [index: number]: { language?: string; label?: string } };
    }).audioTracks;

    const audioTracks =
      audioTracksRaw && audioTracksRaw.length > 0
        ? Array.from({ length: audioTracksRaw.length }, (_, idx) => ({
            index: idx,
            language: audioTracksRaw[idx]?.language || undefined,
            label:
              audioTracksRaw[idx]?.label ||
              (audioTracksRaw[idx]?.language
                ? `Track ${idx + 1} (${audioTracksRaw[idx].language})`
                : `Track ${idx + 1}`),
          }))
        : [
            {
              index: 0,
              label: "Track 1 (Default)",
            },
          ];

    const hasAudio =
      typeof (probed.video as HTMLVideoElement & { mozHasAudio?: boolean }).mozHasAudio === "boolean"
        ? Boolean((probed.video as HTMLVideoElement & { mozHasAudio?: boolean }).mozHasAudio)
        : true; // Assume audio present unless browser explicitly reports none; FFmpeg will handle actual streams

    const metadata: SourceVideoMetadata = {
      file,
      name: file.name,
      sizeBytes: file.size,
      container,
      mimeType: file.type || FORMAT_MAP[container].mimeType,
      durationSeconds: probed.duration,
      width: probed.width,
      height: probed.height,
      fps: null, // Not reliably exposed by HTMLVideoElement; never guessed
      videoCodec: null,
      audioCodec: null,
      hasAudio,
      audioTracks,
      subtitleTracks: [], // Populated if textTracks detected or via container inspection
      thumbnailUrl,
    };

    return { ok: true, metadata };
  } catch {
    return {
      ok: false,
      title: "Unable to read video file",
      message:
        "Your browser could not decode metadata from this file. It may be corrupted or use an unsupported container/codec.",
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function readVideoElementMetadata(url: string): Promise<{
  video: HTMLVideoElement;
  duration: number;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("Metadata probe timed out"));
    }, 12000);

    const onLoaded = () => {
      cleanup();
      resolve({
        video,
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
      });
    };

    const onError = () => {
      cleanup();
      reject(new Error("Failed to load video metadata"));
    };

    const cleanup = () => {
      window.clearTimeout(timeout);
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("error", onError);
    };

    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("error", onError);
    video.src = url;
  });
}

export function extractThumbnailAtMidpoint(
  video: HTMLVideoElement,
  durationSeconds: number
): Promise<string | null> {
  return new Promise((resolve) => {
    const targetTime = Math.max(0.1, Math.min(durationSeconds * 0.5, durationSeconds - 0.1));
    const timeout = window.setTimeout(() => {
      cleanup();
      resolve(null);
    }, 5000);

    const onSeeked = () => {
      try {
        const canvas = document.createElement("canvas");
        const maxThumbWidth = 480;
        const scale = video.videoWidth > maxThumbWidth ? maxThumbWidth / video.videoWidth : 1;
        canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          cleanup();
          resolve(null);
          return;
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        cleanup();
        resolve(dataUrl);
      } catch {
        cleanup();
        resolve(null);
      }
    };

    const onError = () => {
      cleanup();
      resolve(null);
    };

    const cleanup = () => {
      window.clearTimeout(timeout);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
    };

    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onError);
    video.currentTime = targetTime;
  });
}
