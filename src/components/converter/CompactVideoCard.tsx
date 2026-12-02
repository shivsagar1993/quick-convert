"use client";

import React from "react";
import { CheckCircle2, Film, RefreshCw } from "lucide-react";
import type { SourceVideoMetadata } from "@/types/converter";
import { formatBytes, formatDuration } from "@/lib/format-matrix";
import { Badge, Button, Card, Collapsible } from "@/components/ui/Primitives";

export function CompactVideoCard({
  source,
  onReplaceFile,
  disabled,
}: {
  source: SourceVideoMetadata;
  onReplaceFile: () => void;
  disabled?: boolean;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Thumbnail */}
        <div className="relative w-full sm:w-36 aspect-video rounded-xl overflow-hidden bg-[var(--qc-surface-muted)] border border-[var(--qc-border)] shrink-0 flex items-center justify-center">
          {source.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={source.thumbnailUrl}
              alt={`Thumbnail preview of ${source.name}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <Film className="w-7 h-7 text-[var(--qc-text-muted)]" aria-hidden="true" />
          )}
        </div>

        {/* Core Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-medium text-sm text-[var(--qc-text)] truncate max-w-full">
              {source.name}
            </h3>
            <Badge tone="success">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              Ready
            </Badge>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--qc-text-secondary)] font-mono tabular-nums">
            <span>
              Format <strong className="font-medium text-[var(--qc-text)] uppercase">{source.container}</strong>
            </span>
            <span>
              Size <strong className="font-medium text-[var(--qc-text)]">{formatBytes(source.sizeBytes)}</strong>
            </span>
            <span>
              Resolution{" "}
              <strong className="font-medium text-[var(--qc-text)]">
                {source.width > 0 && source.height > 0
                  ? `${source.width} × ${source.height}`
                  : "Auto"}
              </strong>
            </span>
            <span>
              Duration{" "}
              <strong className="font-medium text-[var(--qc-text)]">
                {source.durationSeconds > 0
                  ? formatDuration(source.durationSeconds)
                  : "Auto"}
              </strong>
            </span>
          </div>
        </div>

        {/* Change File */}
        <div className="shrink-0">
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={onReplaceFile}
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Change Video
          </Button>
        </div>
      </div>

      {/* Expandable Metadata */}
      <div className="mt-4">
        <Collapsible title="Source Metadata" subtitle="Detected container & stream details">
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <dt className="text-[var(--qc-text-muted)]">Container</dt>
              <dd className="font-semibold text-[var(--qc-text)] uppercase mt-0.5">
                {source.container}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--qc-text-muted)]">MIME Type</dt>
              <dd className="font-semibold text-[var(--qc-text)] mt-0.5 truncate">
                {source.mimeType}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--qc-text-muted)]">Audio</dt>
              <dd className="font-semibold text-[var(--qc-text)] mt-0.5">
                {source.hasAudio
                  ? `${source.audioTracks.length} track${source.audioTracks.length > 1 ? "s" : ""}`
                  : "No audio detected"}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--qc-text-muted)]">Subtitles</dt>
              <dd className="font-semibold text-[var(--qc-text)] mt-0.5">
                {source.subtitleTracks.length > 0
                  ? `${source.subtitleTracks.length} track(s)`
                  : "None detected"}
              </dd>
            </div>
          </dl>
        </Collapsible>
      </div>
    </Card>
  );
}
