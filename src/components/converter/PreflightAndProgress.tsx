"use client";

import React from "react";
import { Play, RotateCcw, Square } from "lucide-react";
import type {
  ConversionError,
  ConversionProgressState,
  PreflightMessage,
} from "@/types/converter";
import { formatDuration } from "@/lib/format-matrix";
import {
  Alert,
  Badge,
  Button,
  Card,
  ProgressBar,
} from "@/components/ui/Primitives";

export function PreflightAndProgress({
  preflightMessages,
  progress,
  error,
  onStartConvert,
  onCancel,
  onRetry,
  onRetrySingleThread,
  onRetryLowerResolution,
}: {
  preflightMessages: PreflightMessage[];
  progress: ConversionProgressState;
  error: ConversionError | null;
  onStartConvert: () => void;
  onCancel: () => void;
  onRetry: () => void;
  onRetrySingleThread: () => void;
  onRetryLowerResolution: () => void;
}) {
  const hasBlocking = preflightMessages.some((m) => m.blocking);
  const isBusy =
    progress.stage === "loading-engine" ||
    progress.stage === "converting" ||
    progress.stage === "verifying";

  return (
    <div className="space-y-4">
      {/* Preflight Summary */}
      {!isBusy && preflightMessages.length > 0 && (
        <div className="space-y-2.5">
          {preflightMessages.map((msg) => (
            <Alert
              key={msg.id}
              tone={
                msg.severity === "critical"
                  ? "error"
                  : msg.severity === "warning"
                  ? "warning"
                  : "info"
              }
              title={msg.title}
              description={msg.detail}
            />
          ))}
        </div>
      )}

      {/* Error Recovery */}
      {error && (
        <Alert
          tone="error"
          title={error.title}
          description={`${error.message} ${error.suggestion}`}
          actions={
            <>
              {error.canRetry && (
                <Button size="sm" onClick={onRetry}>
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  {error.code === "ENGINE_LOAD_FAILED"
                    ? "Retry Loading"
                    : "Retry Conversion"}
                </Button>
              )}
              {error.canRetryLowerResolution && (
                <Button size="sm" variant="secondary" onClick={onRetryLowerResolution}>
                  Retry at 720p
                </Button>
              )}
              {error.canRetrySingleThread && (
                <Button size="sm" variant="outline" onClick={onRetrySingleThread}>
                  Retry Single-Thread
                </Button>
              )}
            </>
          }
        />
      )}

      {/* Convert Action or Live Progress */}
      {!isBusy ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[var(--qc-text-muted)]">
            Self-hosted FFmpeg.wasm loads lazily on your first conversion. No files leave your device.
          </p>
          <Button
            size="lg"
            disabled={hasBlocking}
            onClick={onStartConvert}
            className="w-full sm:w-auto min-w-[200px]"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            Convert Video
          </Button>
        </div>
      ) : (
        <Card className="p-5 border-[var(--qc-purple)]/40">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-heading font-bold text-sm text-[var(--qc-text)]">
                {progress.statusText}
              </span>
              {progress.stage === "converting" && (
                <Badge tone="purple">
                  {progress.speedX !== null
                    ? `${progress.speedX.toFixed(1)}× speed`
                    : "Calculating…"}
                </Badge>
              )}
              {progress.etaSeconds !== null && progress.stage === "converting" && (
                <Badge tone="neutral">
                  ETA ~{formatDuration(progress.etaSeconds)}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-3">
              {progress.progressPercent !== null && (
                <span className="font-heading font-bold text-sm text-[var(--qc-purple)]">
                  {progress.progressPercent}%
                </span>
              )}
              <Button variant="outline" size="sm" onClick={onCancel}>
                <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                Cancel
              </Button>
            </div>
          </div>

          <ProgressBar
            value={progress.progressPercent}
            label={progress.statusText}
          />

          <p className="mt-2.5 text-xs text-[var(--qc-text-muted)]">
            {progress.stage === "loading-engine"
              ? "First-time engine download may take a few seconds depending on your connection."
              : "Keep this tab open while converting. Cancelling safely stops the worker and cleans temporary files."}
          </p>
        </Card>
      )}
    </div>
  );
}
