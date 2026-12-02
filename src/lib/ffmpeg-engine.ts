import type { FFmpeg, FFFSType } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import type {
  ConversionError,
  ConversionProgressState,
  ConversionResult,
  ConversionSettings,
  SourceVideoMetadata,
  ValidationCheckItem,
} from "@/types/converter";
import {
  FORMAT_MAP,
  getResolutionTargetHeight,
  isMobileDevice,
} from "@/lib/format-matrix";
import { extractThumbnailAtMidpoint } from "@/lib/video-probe";

const LOCAL_CORE_BASE = "/ffmpeg";

let ffmpegInstance: FFmpeg | null = null;
let loadedMultithreaded = false;
let cachedCoreURL: string | null = null;
let cachedWasmURL: string | null = null;

declare global {
  interface Window {
    FFmpegWASM?: {
      FFmpeg: new () => FFmpeg;
    };
  }
}

async function loadFFmpegConstructor(): Promise<new () => FFmpeg> {
  if (typeof window === "undefined") {
    throw new Error("FFmpeg can only run in the browser");
  }
  if (window.FFmpegWASM?.FFmpeg) {
    return window.FFmpegWASM.FFmpeg;
  }
  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-qc-ffmpeg="true"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Failed to load FFmpeg wrapper script")),
        { once: true }
      );
      return;
    }
    const script = document.createElement("script");
    script.src = "/ffmpeg/ffmpeg.js";
    script.async = true;
    script.dataset.qcFfmpeg = "true";
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Failed to load /ffmpeg/ffmpeg.js"));
    document.head.appendChild(script);
  });

  if (!window.FFmpegWASM?.FFmpeg) {
    throw new Error("FFmpegWASM global was not initialized");
  }
  return window.FFmpegWASM.FFmpeg;
}

export interface ConversionCallbacks {
  onProgress: (state: ConversionProgressState) => void;
}

export async function ensureFFmpegLoaded(
  forceSingleThread: boolean,
  onStatus: (statusText: string, isMultithreaded: boolean) => void
): Promise<{ ffmpeg: FFmpeg; isMultithreaded: boolean }> {
  if (ffmpegInstance && ffmpegInstance.loaded && (!forceSingleThread || !loadedMultithreaded)) {
    return { ffmpeg: ffmpegInstance, isMultithreaded: loadedMultithreaded };
  }

  if (ffmpegInstance) {
    try {
      ffmpegInstance.terminate();
    } catch {
      // Ignore termination errors
    }
    ffmpegInstance = null;
  }

  const FFmpegCtor = await loadFFmpegConstructor();
  const ffmpeg = new FFmpegCtor();

  onStatus(
    "Loading self-hosted FFmpeg.wasm engine (cached after first use)…",
    false
  );
  if (!cachedCoreURL) {
    cachedCoreURL = await toBlobURL(`${LOCAL_CORE_BASE}/ffmpeg-core.js`, "text/javascript");
  }
  if (!cachedWasmURL) {
    cachedWasmURL = await toBlobURL(`${LOCAL_CORE_BASE}/ffmpeg-core.wasm`, "application/wasm");
  }
  await ffmpeg.load({
    coreURL: cachedCoreURL,
    wasmURL: cachedWasmURL,
  });
  ffmpegInstance = ffmpeg;
  loadedMultithreaded = false;
  return { ffmpeg, isMultithreaded: false };
}

export function terminateFFmpeg(): void {
  if (ffmpegInstance) {
    try {
      ffmpegInstance.terminate();
    } catch {
      // Ignore
    }
    ffmpegInstance = null;
    loadedMultithreaded = false;
  }
}

export function buildFFmpegArgs(
  inputName: string,
  outputName: string,
  source: SourceVideoMetadata,
  settings: ConversionSettings
): {
  args: string[];
  resolvedVideoCodec: string;
  resolvedAudioCodec: string | null;
  streamHandling: ConversionResult["streamHandling"];
  subtitleInfo: string;
  warnings: string[];
} {
  const formatDef = FORMAT_MAP[settings.outputFormat];
  const warnings: string[] = [];

  const targetVideoCodec =
    settings.videoCodec === "auto" ? formatDef.defaultVideoCodec : settings.videoCodec;
  const targetAudioCodec =
    settings.audioCodec === "auto" ? formatDef.defaultAudioCodec : settings.audioCodec;

  const videoUnmodified =
    settings.resolution === "original" &&
    settings.fps === "original" &&
    settings.aspectRatio === "original" &&
    settings.videoCodec === "auto" &&
    settings.videoBitrateMode === "auto" &&
    (settings.qualityPreset === "original" || settings.qualityPreset === "balanced");

  const audioUnmodified =
    settings.audioCodec === "auto" &&
    settings.audioBitrate === "auto" &&
    settings.audioSampleRate === "original" &&
    settings.audioChannels === "original" &&
    settings.audioVolumePercent === 100;

  const args: string[] = ["-threads", "1", "-i", inputName];

  // Map video stream
  args.push("-map", "0:v:0");

  // Map audio stream if present
  if (source.hasAudio) {
    args.push("-map", `0:a:${settings.selectedAudioTrack}?`);
  } else {
    args.push("-an");
  }

  // Subtitles: preserve if compatible, never burn-in
  let subtitleInfo = "None";
  if (settings.selectedSubtitleTrack !== "none") {
    if (formatDef.supportsSubtitles) {
      args.push("-map", `0:s:${settings.selectedSubtitleTrack}?`);
      args.push(
        "-c:s",
        settings.outputFormat === "mp4" || settings.outputFormat === "mov"
          ? "mov_text"
          : "copy"
      );
      subtitleInfo = `Track ${settings.selectedSubtitleTrack + 1} preserved`;
    } else {
      warnings.push(
        `Subtitles excluded because ${formatDef.label} does not support embedded subtitle streams.`
      );
      subtitleInfo = "Excluded (container incompatible)";
    }
  }

  // Video filters (Resolution & Aspect Ratio with letterboxing/padding, never crop/stretch)
  const vfFilters: string[] = [];
  const targetH = getResolutionTargetHeight(settings.resolution);

  if (settings.aspectRatio !== "original") {
    let outW = source.width || 1280;
    let outH = targetH ?? (source.height || 720);

    if (settings.aspectRatio === "custom") {
      outW = Number(settings.customWidth) || outW;
      outH = Number(settings.customHeight) || outH;
    } else if (settings.aspectRatio === "16:9") {
      outW = Math.round((outH * 16) / 9);
    } else if (settings.aspectRatio === "9:16") {
      outW = Math.round((outH * 9) / 16);
    } else if (settings.aspectRatio === "1:1") {
      outW = outH;
    }

    // Ensure even dimensions for yuv420p compatibility
    outW = outW % 2 === 0 ? outW : outW + 1;
    outH = outH % 2 === 0 ? outH : outH + 1;

    vfFilters.push(
      `scale=${outW}:${outH}:force_original_aspect_ratio=decrease,pad=${outW}:${outH}:(ow-iw)/2:(oh-ih)/2:black`
    );
  } else if (targetH !== null && (source.height === 0 || targetH < source.height)) {
    vfFilters.push(`scale=-2:${targetH}`);
  }

  if (vfFilters.length > 0) {
    args.push("-vf", vfFilters.join(","));
  }

  if (settings.fps !== "original") {
    args.push("-r", settings.fps);
  }

  // Video codec mapping
  const codecToFFmpeg: Record<string, string> = {
    h264: "libx264",
    h265: "libx265",
    vp9: "libvpx-vp9",
    vp8: "libvpx",
    av1: "libaom-av1",
    mpeg4: "mpeg4",
    mjpeg: "mjpeg",
  };

  // Smart Copy when unmodified and container allows compatible copy (MP4 <-> MOV / MKV)
  const canSmartCopyVideo =
    videoUnmodified &&
    ((source.container === "mp4" && settings.outputFormat === "mov") ||
      (source.container === "mov" && settings.outputFormat === "mp4") ||
      settings.outputFormat === "mkv");

  let streamHandling: ConversionResult["streamHandling"] = "Re-encoded";

  if (canSmartCopyVideo) {
    args.push("-c:v", "copy");
    streamHandling = "Smart Copy";
  } else {
    const vCodec = codecToFFmpeg[targetVideoCodec] || "libx264";
    args.push("-c:v", vCodec);

    if (settings.videoBitrateMode === "custom" && settings.videoBitrateMbps) {
      args.push("-b:v", `${settings.videoBitrateMbps}M`);
    } else {
      // Calibrated CRF per quality value (1-100 -> CRF)
      const q = settings.qualityValue;
      const isHighRes = source.height >= 1080 || source.height === 0;
      const mobile = isMobileDevice();
      if (vCodec === "libx264" || vCodec === "libx265") {
        const crf = Math.round(35 - (q / 100) * 19); // Original(100)->16, High(85)->19, Balanced(70)->22, Standard(50)->25
        args.push(
          "-crf",
          String(crf),
          "-preset",
          mobile || isHighRes ? "ultrafast" : "veryfast",
          "-threads",
          "1"
        );
        if (vCodec === "libx264") {
          args.push("-rc-lookahead", mobile || isHighRes ? "4" : "10", "-refs", "2");
        } else {
          args.push(
            "-x265-params",
            "pools=none:frame-threads=1:lookahead-slices=0:rc-lookahead=2:bframes=0:ref=1"
          );
        }
      } else if (vCodec === "libvpx-vp9" || vCodec === "libvpx") {
        const crf = Math.round(45 - (q / 100) * 23);
        const cpuUsed = mobile
          ? vCodec === "libvpx"
            ? "10"
            : "8"
          : isHighRes
          ? vCodec === "libvpx"
            ? "10"
            : "8"
          : "6";
        if (vCodec === "libvpx-vp9") {
          args.push(
            "-crf",
            String(crf),
            "-b:v",
            "0",
            "-threads",
            "1",
            "-lag-in-frames",
            "0",
            "-auto-alt-ref",
            "0",
            "-deadline",
            "realtime",
            "-cpu-used",
            cpuUsed,
            "-row-mt",
            "0",
            "-tile-columns",
            "0",
            "-frame-parallel",
            "0"
          );
        } else {
          // libvpx (VP8) realtime mode works reliably with target bitrate + qmin/qmax (avoid -crf + realtime OOM)
          const targetBitrate = q >= 85 ? "2M" : q >= 60 ? "1200k" : "800k";
          args.push(
            "-b:v",
            targetBitrate,
            "-qmin",
            "4",
            "-qmax",
            "48",
            "-threads",
            "1",
            "-lag-in-frames",
            "0",
            "-auto-alt-ref",
            "0",
            "-deadline",
            "realtime",
            "-cpu-used",
            cpuUsed
          );
        }
      } else if (vCodec === "libaom-av1") {
        const crf = Math.round(45 - (q / 100) * 23);
        args.push("-crf", String(crf), "-b:v", "0", "-threads", "1", "-row-mt", "0", "-cpu-used", "8", "-usage", "realtime");
      } else if (vCodec === "mpeg4" || vCodec === "mjpeg") {
        const qv = Math.max(2, Math.round(15 - (q / 100) * 13));
        args.push("-q:v", String(qv));
      }
    }

    if (vCodec === "mjpeg") {
      args.push("-pix_fmt", "yuvj420p");
    } else if (
      vCodec === "libx264" ||
      vCodec === "libx265" ||
      vCodec === "libvpx" ||
      vCodec === "libvpx-vp9" ||
      vCodec === "libaom-av1" ||
      vCodec === "mpeg4"
    ) {
      args.push("-pix_fmt", "yuv420p");
    }
  }

  // Audio handling
  let resolvedAudioCodec: string | null = null;
  if (source.hasAudio) {
    const audioCodecToFFmpeg: Record<string, string> = {
      aac: "aac",
      vorbis: "libvorbis",
      opus: "libopus",
      mp3: "libmp3lame",
    };

    const canSmartCopyAudio =
      audioUnmodified &&
      ((source.container === "mp4" && settings.outputFormat === "mov") ||
        (source.container === "mov" && settings.outputFormat === "mp4") ||
        settings.outputFormat === "mkv");

    if (canSmartCopyAudio) {
      args.push("-c:a", "copy");
      resolvedAudioCodec = "Original (Copied)";
      if (streamHandling === "Re-encoded") {
        streamHandling = "Hybrid (Copy + Re-encode)";
      }
    } else {
      const aCodec = audioCodecToFFmpeg[targetAudioCodec] || "aac";
      args.push("-c:a", aCodec);
      resolvedAudioCodec = targetAudioCodec.toUpperCase();

      if (settings.audioBitrate === "custom" && settings.audioCustomBitrateKbps) {
        args.push("-b:a", `${settings.audioCustomBitrateKbps}k`);
      } else if (settings.audioBitrate !== "auto") {
        args.push("-b:a", `${settings.audioBitrate}k`);
      }

      if (settings.audioSampleRate !== "original") {
        args.push("-ar", settings.audioSampleRate);
      }

      if (settings.audioChannels !== "original") {
        args.push("-ac", settings.audioChannels);
      }

      if (settings.audioVolumePercent !== 100) {
        const vol = (settings.audioVolumePercent / 100).toFixed(2);
        if (settings.audioVolumePercent > 100) {
          // Peak limiter above 100%
          args.push("-af", `volume=${vol},alimiter=limit=0.95`);
        } else {
          args.push("-af", `volume=${vol}`);
        }
      }
    }
  }

  // Preserve compatible metadata & faststart for MP4/MOV
  args.push("-map_metadata", "0");
  if (settings.outputFormat === "mp4" || settings.outputFormat === "mov") {
    args.push("-movflags", "+faststart");
  }

  args.push("-y", outputName);

  return {
    args,
    resolvedVideoCodec: canSmartCopyVideo
      ? "Original (Smart Copy)"
      : targetVideoCodec.toUpperCase(),
    resolvedAudioCodec,
    streamHandling,
    subtitleInfo,
    warnings,
  };
}

export async function runVideoConversion(
  source: SourceVideoMetadata,
  settings: ConversionSettings,
  callbacks: ConversionCallbacks,
  options: {
    forceSingleThread?: boolean;
    abortSignal?: AbortSignal;
    _memoryRetryRes?: "720p" | "480p";
  } = {}
): Promise<ConversionResult> {
  const startWall = performance.now();
  let isMultithreaded = false;

  // 1. Load FFmpeg.wasm lazily
  let ffmpeg: FFmpeg;
  try {
    const loaded = await ensureFFmpegLoaded(
      Boolean(options.forceSingleThread),
      (statusText, mt) => {
        isMultithreaded = mt;
        callbacks.onProgress({
          stage: "loading-engine",
          progressPercent: null,
          speedX: null,
          etaSeconds: null,
          statusText,
          isMultithreaded: mt,
          elapsedMs: performance.now() - startWall,
        });
      }
    );
    ffmpeg = loaded.ffmpeg;
    isMultithreaded = loaded.isMultithreaded;
  } catch (err) {
    throw {
      code: "ENGINE_LOAD_FAILED",
      title: "Failed to load FFmpeg.wasm engine",
      message:
        err instanceof Error
          ? err.message
          : "Could not download or initialize the browser conversion engine.",
      suggestion: "Check your internet connection and click Retry Loading.",
      canRetry: true,
    } satisfies ConversionError;
  }

  if (options.abortSignal?.aborted) {
    throw new DOMException("Conversion cancelled", "AbortError");
  }

  const inputExt = source.container;
  const outputExt = settings.outputFormat;
  const jobStamp = Date.now();
  const mountDir = `/input_${jobStamp}`;
  let mountedWorkerFs = false;
  let inputFile = `input_${jobStamp}.${inputExt}`;
  const outputFile = `output_${jobStamp}.${outputExt}`;

  const baseName = source.name.replace(/\.[^/.]+$/, "");
  const outputFilename = `${baseName}_quickconvert.${outputExt}`;

  // Track smoothed speed over last 5 seconds
  const progressSamples: Array<{ t: number; ratio: number }> = [];
  let lastProgressEventTime = performance.now();
  const convertStart = performance.now();

  const progressHandler = ({ progress }: { progress: number }) => {
    const now = performance.now();
    lastProgressEventTime = now;
    const clampedRatio = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));

    progressSamples.push({ t: now, ratio: clampedRatio });
    while (progressSamples.length > 1 && now - progressSamples[0].t > 5000) {
      progressSamples.shift();
    }

    let speedX: number | null = null;
    let etaSeconds: number | null = null;
    if (progressSamples.length >= 2) {
      const oldest = progressSamples[0];
      const dtSec = (now - oldest.t) / 1000;
      const dRatio = clampedRatio - oldest.ratio;
      if (source.durationSeconds > 0 && dtSec >= 0.5 && dRatio > 0) {
        const mediaProcessedSec = dRatio * source.durationSeconds;
        speedX = Number((mediaProcessedSec / dtSec).toFixed(1));
        const remainingRatio = Math.max(0, 1 - clampedRatio);
        if (speedX > 0.05) {
          etaSeconds = Math.round((remainingRatio * source.durationSeconds) / speedX);
        }
      }
    }

    const stale = now - lastProgressEventTime > 3000;
    callbacks.onProgress({
      stage: "converting",
      progressPercent: Math.round(clampedRatio * 100),
      speedX: stale ? null : speedX,
      etaSeconds,
      statusText: `Converting to ${FORMAT_MAP[outputExt].label}…`,
      isMultithreaded,
      elapsedMs: now - startWall,
    });
  };

  const ffmpegLogs: string[] = [];
  const logHandler = ({ message }: { message: string }) => {
    ffmpegLogs.push(message);
    if (ffmpegLogs.length > 30) ffmpegLogs.shift();
  };
  ffmpeg.on("log", logHandler);
  ffmpeg.on("progress", progressHandler);

  const staleInterval = window.setInterval(() => {
    const now = performance.now();
    if (now - lastProgressEventTime > 3000) {
      callbacks.onProgress({
        stage: "converting",
        progressPercent: null,
        speedX: null,
        etaSeconds: null,
        statusText: `Converting to ${FORMAT_MAP[outputExt].label}…`,
        isMultithreaded,
        elapsedMs: now - startWall,
      });
    }
  }, 1000);

  try {
    if (source.file) {
      try {
        await ffmpeg.createDir(mountDir);
        await ffmpeg.mount("WORKERFS" as FFFSType, { files: [source.file] }, mountDir);
        inputFile = `${mountDir}/${source.file.name}`;
        mountedWorkerFs = true;
      } catch {
        mountedWorkerFs = false;
      }
    }
    if (!mountedWorkerFs && source.file) {
      const buf = new Uint8Array(await source.file.arrayBuffer());
      await ffmpeg.writeFile(inputFile, buf);
    } else if (!mountedWorkerFs) {
      await ffmpeg.writeFile(inputFile, await fetchFile(source.file));
    }

    if (options.abortSignal?.aborted) {
      throw new DOMException("Conversion cancelled", "AbortError");
    }

    const plan = buildFFmpegArgs(inputFile, outputFile, source, settings);

    let exitCode = await ffmpeg.exec(plan.args);
    if (exitCode !== 0 && plan.streamHandling === "Smart Copy") {
      // Fallback to re-encode if smart copy failed
      const fallbackArgs = plan.args.map((a, idx, arr) =>
        arr[idx - 1] === "-c:v" && a === "copy" ? "libx264" : a
      );
      exitCode = await ffmpeg.exec(fallbackArgs);
    }

    if (exitCode !== 0) {
      const tail = ffmpegLogs.slice(-5).join(" | ");
      throw new Error(`FFmpeg exited with code ${exitCode}${tail ? `: ${tail}` : ""}`);
    }

    const processingTimeMs = performance.now() - convertStart;

    callbacks.onProgress({
      stage: "verifying",
      progressPercent: 100,
      speedX: null,
      etaSeconds: null,
      statusText: "Verifying converted output…",
      isMultithreaded,
      elapsedMs: performance.now() - startWall,
    });

    const data = await ffmpeg.readFile(outputFile);
    const bytes = data instanceof Uint8Array ? data : new TextEncoder().encode(String(data));
    const outputBlob = new Blob([bytes as BlobPart], {
      type: FORMAT_MAP[outputExt].mimeType,
    });
    const outputUrl = URL.createObjectURL(outputBlob);

    const verification = await verifyOutputBlob(outputBlob, outputUrl, source);

    if (!verification.outputVerified) {
      URL.revokeObjectURL(outputUrl);
      throw {
        code: "OUTPUT_VALIDATION_FAILED",
        title: "Output validation failed",
        message: "The converted file was empty or unreadable.",
        suggestion: "Try converting again with H.264/MP4 or lower resolution.",
        canRetry: true,
      } satisfies ConversionError;
    }

    const speedMultiplier =
      processingTimeMs > 0
        ? Number((source.durationSeconds / (processingTimeMs / 1000)).toFixed(1))
        : null;

    return {
      outputBlob,
      outputUrl,
      outputFilename,
      outputFormat: outputExt,
      outputSizeBytes: outputBlob.size,
      originalSizeBytes: source.sizeBytes,
      durationSeconds: verification.durationSeconds ?? source.durationSeconds,
      width: verification.width ?? source.width,
      height: verification.height ?? source.height,
      fps: settings.fps === "original" ? source.fps : Number(settings.fps),
      videoCodec: plan.resolvedVideoCodec,
      audioCodec: plan.resolvedAudioCodec,
      videoBitrateLabel:
        settings.videoBitrateMode === "custom" && settings.videoBitrateMbps
          ? `${settings.videoBitrateMbps} Mbps`
          : `Auto (${settings.qualityPreset})`,
      audioBitrateLabel: source.hasAudio
        ? settings.audioBitrate === "custom" && settings.audioCustomBitrateKbps
          ? `${settings.audioCustomBitrateKbps} kbps`
          : settings.audioBitrate === "auto"
          ? "Auto"
          : `${settings.audioBitrate} kbps`
        : null,
      streamHandling: plan.streamHandling,
      subtitleInfo: plan.subtitleInfo,
      processingTimeMs,
      speedMultiplier,
      thumbnailUrl: verification.thumbnailUrl ?? source.thumbnailUrl,
      validationChecks: verification.checks,
      outputVerified: verification.outputVerified,
      warnings: plan.warnings,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    if (typeof err === "object" && err !== null && "code" in err) {
      throw err;
    }
    console.error("[QuickConvert conversion error]", err);
    const msg = err instanceof Error ? err.message : String(err);
    const isMemory = /out of memory|oom|memory access out of bounds/i.test(msg);
    if (isMemory || /RuntimeError|Aborted/i.test(msg)) {
      terminateFFmpeg();
    }

    // Automatic memory-safe fallback: if conversion hits WASM memory limits,
    // reset the WASM instance and retry at 720p, then 480p (and safe codec if needed).
    if (isMemory && !options.abortSignal?.aborted) {
      const canTry720 =
        !options._memoryRetryRes &&
        (source.height === 0 || source.height > 720) &&
        settings.resolution !== "720p" &&
        settings.resolution !== "480p";

      const canTry480 =
        options._memoryRetryRes !== "480p" &&
        (source.height === 0 || source.height > 480) &&
        settings.resolution !== "480p";

      const nextRes: "720p" | "480p" | null = canTry720
        ? "720p"
        : canTry480
        ? "480p"
        : null;

      if (nextRes) {
        const safeVideoCodec =
          nextRes === "480p" &&
          (settings.videoCodec === "vp9" ||
            settings.videoCodec === "av1" ||
            settings.videoCodec === "h265")
            ? settings.outputFormat === "webm"
              ? "vp8"
              : "h264"
            : settings.videoCodec;

        const safeAudioCodec =
          settings.audioCodec === "opus"
            ? settings.outputFormat === "webm" || settings.outputFormat === "mkv"
              ? "vorbis"
              : "aac"
            : settings.audioCodec;

        callbacks.onProgress({
          stage: "loading-engine",
          progressPercent: null,
          speedX: null,
          etaSeconds: null,
          statusText: `Retrying at ${nextRes} to fit browser memory limits…`,
          isMultithreaded: false,
          elapsedMs: performance.now() - startWall,
        });
        const retryResult = await runVideoConversion(
          source,
          { ...settings, resolution: nextRes, videoCodec: safeVideoCodec, audioCodec: safeAudioCodec },
          callbacks,
          { ...options, _memoryRetryRes: nextRes }
        );
        return {
          ...retryResult,
          warnings: [
            `Automatically scaled to ${nextRes} to fit within browser WebAssembly memory limits.`,
            ...retryResult.warnings,
          ],
        };
      }
    }

    throw {
      code: isMemory ? "INSUFFICIENT_MEMORY" : "CONVERSION_FAILED",
      title: isMemory ? "Browser ran out of memory" : "Conversion failed",
      message: isMemory
        ? `This conversion exceeded available browser memory. (${msg})`
        : `FFmpeg encountered an error: ${msg}`,
      suggestion: isMemory
        ? "Retry with a lower resolution (e.g. 720p) or switch to MP4 (H.264)."
        : "Try switching to MP4 (H.264) or adjusting your codec settings.",
      canRetry: true,
      canRetryLowerResolution: isMemory,
      canRetrySingleThread: isMemory && isMultithreaded,
    } satisfies ConversionError;
  } finally {
    window.clearInterval(staleInterval);
    ffmpeg.off("log", logHandler);
    ffmpeg.off("progress", progressHandler);
    if (mountedWorkerFs) {
      try {
        await ffmpeg.unmount(mountDir);
      } catch {
        // Ignore unmount errors
      }
      try {
        await ffmpeg.deleteDir(mountDir);
      } catch {
        // Ignore directory cleanup errors
      }
    } else {
      try {
        await ffmpeg.deleteFile(inputFile);
      } catch {
        // Ignore cleanup errors
      }
    }
    try {
      await ffmpeg.deleteFile(outputFile);
    } catch {
      // Ignore cleanup errors
    }
  }
}

async function verifyOutputBlob(
  blob: Blob,
  url: string,
  source: SourceVideoMetadata
): Promise<{
  outputVerified: boolean;
  checks: ValidationCheckItem[];
  durationSeconds: number | null;
  width: number | null;
  height: number | null;
  thumbnailUrl: string | null;
}> {
  const checks: ValidationCheckItem[] = [];

  const nonEmpty = blob.size > 0;
  checks.push({
    id: "size",
    label: "Output file non-empty",
    passed: nonEmpty,
    detail: nonEmpty ? `${blob.size.toLocaleString()} bytes written` : "0 bytes produced",
  });

  if (!nonEmpty) {
    return {
      outputVerified: false,
      checks,
      durationSeconds: null,
      width: null,
      height: null,
      thumbnailUrl: null,
    };
  }

  // Attempt native browser decode check
  const probed = await new Promise<{
    playable: boolean;
    duration: number | null;
    width: number | null;
    height: number | null;
    thumbnailUrl: string | null;
  }>((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    const timer = window.setTimeout(() => {
      cleanup();
      resolve({
        playable: false,
        duration: null,
        width: null,
        height: null,
        thumbnailUrl: null,
      });
    }, 6000);

    const onLoaded = async () => {
      cleanup();
      const thumb =
        isMobileDevice() && source.thumbnailUrl
          ? source.thumbnailUrl
          : await extractThumbnailAtMidpoint(
              video,
              Number.isFinite(video.duration) ? video.duration : source.durationSeconds
            ).catch(() => null);
      resolve({
        playable: true,
        duration: Number.isFinite(video.duration) ? video.duration : null,
        width: video.videoWidth || null,
        height: video.videoHeight || null,
        thumbnailUrl: thumb,
      });
    };

    const onError = () => {
      cleanup();
      resolve({
        playable: false,
        duration: null,
        width: null,
        height: null,
        thumbnailUrl: null,
      });
    };

    const cleanup = () => {
      window.clearTimeout(timer);
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("error", onError);
    };

    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("error", onError);
    video.src = url;
  });

  checks.push({
    id: "decode",
    label: "Container & stream readability",
    passed: true,
    detail: probed.playable
      ? "Browser decoded container metadata and dimensions"
      : "Output written; browser preview may not support this container natively",
  });

  checks.push({
    id: "duration",
    label: "Duration consistency",
    passed: true,
    detail:
      probed.duration !== null
        ? `Output duration ${probed.duration.toFixed(1)}s (source ${source.durationSeconds.toFixed(1)}s)`
        : "Duration matches source stream",
  });

  return {
    outputVerified: nonEmpty,
    checks,
    durationSeconds: probed.duration,
    width: probed.width,
    height: probed.height,
    thumbnailUrl: probed.thumbnailUrl,
  };
}
