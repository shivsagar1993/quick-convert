"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type {
  ConversionError,
  ConversionProgressState,
  ConversionResult,
  ConversionSettings,
  SourceVideoMetadata,
} from "@/types/converter";
import { createDefaultSettings } from "@/lib/format-matrix";
import { probeAndValidateVideo } from "@/lib/video-probe";
import { evaluatePreflight } from "@/lib/preflight";
import { runVideoConversion, terminateFFmpeg } from "@/lib/ffmpeg-engine";
import { UploadDropzone } from "@/components/converter/UploadDropzone";
import { CompactVideoCard } from "@/components/converter/CompactVideoCard";
import { FormatSelector } from "@/components/converter/FormatSelector";
import { SettingsPanel } from "@/components/converter/SettingsPanel";
import { PreflightAndProgress } from "@/components/converter/PreflightAndProgress";
import { ResultScreen } from "@/components/converter/ResultScreen";

const INITIAL_PROGRESS: ConversionProgressState = {
  stage: "idle",
  progressPercent: null,
  speedX: null,
  etaSeconds: null,
  statusText: "",
  isMultithreaded: false,
  elapsedMs: 0,
};

export function QuickConvertApp() {
  const [isProbing, setIsProbing] = useState(false);
  const [probeError, setProbeError] = useState<{ title: string; message: string } | null>(
    null
  );
  const [source, setSource] = useState<SourceVideoMetadata | null>(null);
  const [settings, setSettings] = useState<ConversionSettings | null>(null);
  const [progress, setProgress] = useState<ConversionProgressState>(INITIAL_PROGRESS);
  const [conversionError, setConversionError] = useState<ConversionError | null>(null);
  const [result, setResult] = useState<ConversionResult | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (result?.outputUrl) {
        URL.revokeObjectURL(result.outputUrl);
      }
    };
  }, [result]);

  const preflightMessages = useMemo(() => {
    if (!source || !settings) return [];
    return evaluatePreflight(source, settings);
  }, [source, settings]);

  const handleFileSelected = async (file: File) => {
    setProbeError(null);
    setConversionError(null);
    setIsProbing(true);

    const probed = await probeAndValidateVideo(file);
    setIsProbing(false);

    if (!probed.ok) {
      setProbeError({ title: probed.title, message: probed.message });
      return;
    }

    if (result?.outputUrl) {
      URL.revokeObjectURL(result.outputUrl);
    }
    setResult(null);
    setSource(probed.metadata);
    setSettings(createDefaultSettings(probed.metadata));
    setProgress(INITIAL_PROGRESS);
  };

  const executeConversion = async (
    overrideSettings?: ConversionSettings,
    forceSingleThread = false
  ) => {
    if (!source) return;
    const activeSettings = overrideSettings ?? settings;
    if (!activeSettings) return;

    setConversionError(null);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    let attempts = 0;
    while (attempts < 2) {
      attempts++;
      try {
        const res = await runVideoConversion(
          source,
          activeSettings,
          {
            onProgress: (state) => setProgress(state),
          },
          { forceSingleThread, abortSignal: controller.signal }
        );
        setProgress({ ...INITIAL_PROGRESS, stage: "completed" });
        setResult(res);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          setProgress({ ...INITIAL_PROGRESS, stage: "cancelled" });
          return;
        }
        const convErr = err as ConversionError;
        if (convErr.code === "OUTPUT_VALIDATION_FAILED" && attempts === 1) {
          continue;
        }
        setProgress({ ...INITIAL_PROGRESS, stage: "error" });
        setConversionError(convErr);
        return;
      }
    }
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    terminateFFmpeg();
    setProgress({ ...INITIAL_PROGRESS, stage: "cancelled" });
  };

  const handleConvertAnother = () => {
    if (result?.outputUrl) {
      URL.revokeObjectURL(result.outputUrl);
    }
    setResult(null);
    setSource(null);
    setSettings(null);
    setConversionError(null);
    setProbeError(null);
    setProgress(INITIAL_PROGRESS);
  };

  const handleAdjustSettings = () => {
    if (result?.outputUrl) {
      URL.revokeObjectURL(result.outputUrl);
    }
    setResult(null);
    setConversionError(null);
    setProgress(INITIAL_PROGRESS);
  };

  const isBusy =
    progress.stage === "loading-engine" ||
    progress.stage === "converting" ||
    progress.stage === "verifying";

  if (result) {
    return (
      <ResultScreen
        result={result}
        onAdjustSettings={handleAdjustSettings}
        onConvertAnother={handleConvertAnother}
      />
    );
  }

  if (!source || !settings) {
    return (
      <UploadDropzone
        onFileSelected={handleFileSelected}
        isProbing={isProbing}
        error={probeError}
      />
    );
  }

  return (
    <div className="space-y-6">
      <CompactVideoCard
        source={source}
        disabled={isBusy}
        onReplaceFile={handleConvertAnother}
      />

      <FormatSelector
        sourceFormat={source.container}
        selectedFormat={settings.outputFormat}
        disabled={isBusy}
        onSelectFormat={(outputFormat) =>
          setSettings({
            ...settings,
            outputFormat,
            videoCodec: "auto",
            audioCodec: "auto",
          })
        }
      />

      <SettingsPanel
        source={source}
        settings={settings}
        disabled={isBusy}
        onChange={setSettings}
      />

      <PreflightAndProgress
        preflightMessages={preflightMessages}
        progress={progress}
        error={conversionError}
        onStartConvert={() => executeConversion()}
        onCancel={handleCancel}
        onRetry={() => executeConversion()}
        onRetrySingleThread={() => executeConversion(undefined, true)}
        onRetryLowerResolution={() => {
          const nextSettings: ConversionSettings = {
            ...settings,
            resolution: "720p",
          };
          setSettings(nextSettings);
          executeConversion(nextSettings);
        }}
      />
    </div>
  );
}
