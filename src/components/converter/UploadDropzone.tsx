"use client";

import React, { useRef, useState } from "react";
import { Film, ShieldCheck, UploadCloud } from "lucide-react";
import { Alert, Badge, Button, Card } from "@/components/ui/Primitives";

interface UploadDropzoneProps {
  onFileSelected: (file: File) => void;
  isProbing: boolean;
  error: { title: string; message: string } | null;
}

export function UploadDropzone({
  onFileSelected,
  isProbing,
  error,
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    // One video at a time; no batch conversion
    onFileSelected(files[0]);
  };

  return (
    <div className="space-y-4">
      <Card
        className={`relative p-6 sm:p-10 text-center transition-all duration-150 border-2 border-dashed ${
          isDragging
            ? "border-[var(--qc-purple)] bg-[var(--qc-purple-soft)] scale-[1.005]"
            : "border-[var(--qc-border-strong)] hover:border-[var(--qc-purple)]/60"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
          if (!isProbing) {
            handleFiles(e.dataTransfer.files);
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".mp4,.webm,.mov,.avi,.mkv,video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska"
          className="sr-only"
          aria-label="Select a video file to convert"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <div className="mx-auto w-14 h-14 rounded-2xl qc-gradient-bg flex items-center justify-center text-white shadow-md mb-4">
          {isProbing ? (
            <Film className="w-7 h-7 animate-pulse" aria-hidden="true" />
          ) : (
            <UploadCloud className="w-7 h-7" aria-hidden="true" />
          )}
        </div>

        <h2 className="font-heading font-bold text-xl text-[var(--qc-text)]">
          {isProbing ? "Inspecting video file…" : "Drop your video here"}
        </h2>
        <p className="mt-1.5 text-sm text-[var(--qc-text-secondary)] max-w-md mx-auto">
          {isProbing ? (
            "Reading container metadata, dimensions, and duration locally in your browser."
          ) : (
            <>
              <span className="sm:hidden">Tap below to choose a video from your device.</span>
              <span className="hidden sm:inline">
                Drag and drop a single video file, or browse from your device.
              </span>
            </>
          )}
        </p>

        <div className="mt-5 flex justify-center">
          <Button
            size="lg"
            disabled={isProbing}
            onClick={() => inputRef.current?.click()}
            className="w-full sm:w-auto"
          >
            {isProbing ? "Validating…" : "Browse Video File"}
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Badge tone="neutral">MP4 • WebM • MOV • AVI • MKV</Badge>
          <Badge tone="neutral">Max 500 MB</Badge>
          <Badge tone="neutral">Max 60 min</Badge>
          <Badge tone="neutral">Up to 4K (3840 × 2160)</Badge>
        </div>

        <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[var(--qc-text-muted)]">
          <ShieldCheck className="w-4 h-4 text-[var(--qc-success)]" aria-hidden="true" />
          100% browser-based — your video is never uploaded to any server.
        </p>
      </Card>

      {error && (
        <Alert tone="error" title={error.title} description={error.message} />
      )}
    </div>
  );
}
