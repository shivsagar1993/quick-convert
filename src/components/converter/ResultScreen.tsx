"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Film,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import type { ConversionResult } from "@/types/converter";
import { formatBytes, formatDuration } from "@/lib/format-matrix";
import {
  Alert,
  Badge,
  Button,
  Card,
  Collapsible,
} from "@/components/ui/Primitives";

export function ResultScreen({
  result,
  onAdjustSettings,
  onConvertAnother,
}: {
  result: ConversionResult;
  onAdjustSettings: () => void;
  onConvertAnother: () => void;
}) {
  const [previewError, setPreviewError] = useState(false);

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = result.outputUrl;
    a.download = result.outputFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const sizeDiffPercent =
    result.originalSizeBytes > 0
      ? Math.round(
          ((result.outputSizeBytes - result.originalSizeBytes) /
            result.originalSizeBytes) *
            100
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Success Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[var(--qc-success-border)] bg-[var(--qc-success-bg)] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--qc-success)] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-medium text-base text-[var(--qc-text)]">
              Conversion complete
            </h2>
            <p className="text-sm text-[var(--qc-text-secondary)]">
              Your video is ready. Preview locally or download directly to your device.
            </p>
          </div>
        </div>
        {result.outputVerified && (
          <Badge tone="success">Output Verified</Badge>
        )}
      </div>

      {/* Warnings if any (e.g. subtitle excluded) */}
      {result.warnings.length > 0 && (
        <div className="space-y-2">
          {result.warnings.map((w, i) => (
            <Alert key={i} tone="warning" title="Conversion Notice" description={w} />
          ))}
        </div>
      )}

      {/* Light Desktop 2-Column Layout: Large Preview on Left, Download/Actions/Info on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Large Native Video Preview */}
        <Card className="lg:col-span-7 p-4 sm:p-5">
          {!previewError ? (
            <div className="rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center">
              <video
                src={result.outputUrl}
                poster={result.thumbnailUrl ?? undefined}
                controls
                preload="metadata"
                playsInline
                onError={() => setPreviewError(true)}
                className="w-full h-full object-contain"
              >
                Your browser does not support inline video playback.
              </video>
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface-muted)] aspect-video p-6 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-full bg-[var(--qc-warning-bg)] text-[var(--qc-warning)] flex items-center justify-center mb-3">
                <AlertTriangle className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-heading font-bold text-base text-[var(--qc-text)]">
                Browser Preview Unavailable
              </h3>
              <p className="mt-1.5 text-sm text-[var(--qc-text-secondary)] max-w-md">
                Your browser cannot play this {result.outputFormat.toUpperCase()} container or
                codec natively, but your converted file is valid and ready to download.
              </p>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[var(--qc-text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
              Manual playback • Autoplay disabled
            </span>
            <span>Stored in browser memory only</span>
          </div>
        </Card>

        {/* Right Column: Primary Action, Secondary Actions, File Info & Technical Details */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-5 space-y-4">
            {/* Primary Action: Prominent Purple Download Video */}
            <Button
              size="lg"
              onClick={handleDownload}
              className="w-full text-base py-3.5 shadow-md"
            >
              <Download className="w-5 h-5" aria-hidden="true" />
              Download Video
            </Button>

            {/* Secondary Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Button
                variant="secondary"
                size="md"
                onClick={onAdjustSettings}
                className="w-full"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                Adjust Settings
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={onConvertAnother}
                className="w-full"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Convert Another
              </Button>
            </div>

            {/* File Information */}
            <div className="pt-4 border-t border-[var(--qc-border)]">
              <h3 className="text-xs font-medium text-[var(--qc-text-muted)] mb-3">
                File information
              </h3>
              <dl className="space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[var(--qc-text-secondary)] shrink-0">Filename</dt>
                  <dd className="font-mono text-xs font-medium text-[var(--qc-text)] truncate text-right">
                    {result.outputFilename}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[var(--qc-text-secondary)]">Output format</dt>
                  <dd className="font-mono text-xs font-medium text-[var(--qc-text)] uppercase">
                    {result.outputFormat}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[var(--qc-text-secondary)]">Resolution</dt>
                  <dd className="font-mono tabular-nums text-xs font-medium text-[var(--qc-text)]">
                    {result.width} × {result.height}
                    {result.fps ? ` · ${result.fps} FPS` : ""}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[var(--qc-text-secondary)]">Original size</dt>
                  <dd className="font-mono tabular-nums text-xs font-medium text-[var(--qc-text)]">
                    {formatBytes(result.originalSizeBytes)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[var(--qc-text-secondary)]">Output size</dt>
                  <dd className="font-mono tabular-nums text-xs font-medium text-[var(--qc-text)]">
                    {formatBytes(result.outputSizeBytes)}{" "}
                    <span className="font-normal text-[var(--qc-text-muted)]">
                      ({sizeDiffPercent > 0 ? `+${sizeDiffPercent}%` : `${sizeDiffPercent}%`})
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </Card>

          {/* Expandable Technical Details & Validation Report */}
          <Collapsible
            title="Technical Details & Validation"
            subtitle="Codecs, stream handling, integrity checks & speed"
            badge={
              result.outputVerified ? (
                <Badge tone="success">Verified</Badge>
              ) : undefined
            }
          >
            <div className="space-y-4 pt-1 text-xs">
              <dl className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="text-[var(--qc-text-muted)]">Video Codec</dt>
                  <dd className="font-semibold text-[var(--qc-text)] mt-0.5">
                    {result.videoCodec}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--qc-text-muted)]">Audio Codec</dt>
                  <dd className="font-semibold text-[var(--qc-text)] mt-0.5">
                    {result.audioCodec ?? "No audio"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--qc-text-muted)]">Video Bitrate</dt>
                  <dd className="font-semibold text-[var(--qc-text)] mt-0.5">
                    {result.videoBitrateLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--qc-text-muted)]">Audio Bitrate</dt>
                  <dd className="font-semibold text-[var(--qc-text)] mt-0.5">
                    {result.audioBitrateLabel ?? "N/A"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--qc-text-muted)]">Duration</dt>
                  <dd className="font-semibold text-[var(--qc-text)] mt-0.5">
                    {formatDuration(result.durationSeconds)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--qc-text-muted)]">Stream Handling</dt>
                  <dd className="font-semibold text-[var(--qc-text)] mt-0.5">
                    {result.streamHandling}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--qc-text-muted)]">Subtitles</dt>
                  <dd className="font-semibold text-[var(--qc-text)] mt-0.5">
                    {result.subtitleInfo}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--qc-text-muted)]">Performance</dt>
                  <dd className="font-semibold text-[var(--qc-text)] mt-0.5">
                    {(result.processingTimeMs / 1000).toFixed(1)}s
                    {result.speedMultiplier !== null
                      ? ` (${result.speedMultiplier.toFixed(1)}×)`
                      : ""}
                  </dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-[var(--qc-border)]">
                <p className="font-heading font-semibold text-[var(--qc-text)] mb-2">
                  Validation Report
                </p>
                <ul className="space-y-1.5">
                  {result.validationChecks.map((chk) => (
                    <li key={chk.id} className="flex items-start gap-2">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                          chk.passed ? "text-[var(--qc-success)]" : "text-[var(--qc-error)]"
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <span className="font-semibold text-[var(--qc-text)]">
                          {chk.label}:
                        </span>{" "}
                        <span className="text-[var(--qc-text-secondary)]">{chk.detail}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Collapsible>
        </div>
      </div>
    </div>
  );
}
