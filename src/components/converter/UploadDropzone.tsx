"use client";

import React, { useRef, useState } from "react";
import { Film, ShieldCheck, UploadCloud } from "lucide-react";
import { Alert, Button, Card } from "@/components/ui/Primitives";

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
        className={`relative p-6 sm:p-10 text-center transition-[background-color,border-color] duration-150 ease-[var(--qc-ease)] border border-dashed ${
          isProbing ? "cursor-wait" : "cursor-pointer"
        } ${
          isDragging
            ? "border-[var(--qc-accent)] bg-[var(--qc-accent-soft)]"
            : "border-[var(--qc-border-strong)] hover:border-[var(--qc-text-muted)]"
        }`}
        onClick={() => {
          if (!isProbing) {
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsDragging(false);
          }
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
          accept="video/*,.mp4,.m4v,.webm,.mov,.avi,.mkv"
          className="sr-only"
          aria-label="Select a video file to convert"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <div className="mx-auto w-12 h-12 rounded-xl bg-[var(--qc-surface-muted)] border border-[var(--qc-border)] flex items-center justify-center text-[var(--qc-text-secondary)] mb-4">
          {isProbing ? (
            <Film className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <UploadCloud className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
          )}
        </div>

        <h2 className="font-medium text-lg text-[var(--qc-text)]">
          {isProbing ? "Inspecting video file…" : "Drop your video here"}
        </h2>
        <p className="mt-1.5 text-sm text-[var(--qc-text-secondary)] max-w-md mx-auto">
          {isProbing ? (
            "Checking your video file in your browser."
          ) : (
            <>
              <span className="sm:hidden">Tap below to choose a video from your device</span>
              <span className="hidden sm:inline">
                Drag and drop a single video file, or browse from your device
              </span>
            </>
          )}
        </p>

        <div className="mt-5 flex justify-center">
          <Button
            size="lg"
            disabled={isProbing}
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
            className="w-full sm:w-auto"
          >
            {isProbing ? "Validating…" : "Browse video file"}
          </Button>
        </div>

        <div className="mt-6 pt-5 border-t border-[var(--qc-border)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--qc-text-muted)]">
          <span className="font-mono tabular-nums">
            MP4 · WebM · MOV · AVI · MKV · 500 MB max · 60 min · 4K
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[var(--qc-success)]" strokeWidth={1.5} aria-hidden="true" />
            Processed locally in your browser
          </span>
        </div>
      </Card>

      {error && (
        <Alert tone="error" title={error.title} description={error.message} />
      )}
    </div>
  );
}
