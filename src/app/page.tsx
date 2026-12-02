import React from "react";
import { Cpu, Lock, Sliders, Zap } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { QuickConvertApp } from "@/components/converter/QuickConvertApp";
import { Collapsible } from "@/components/ui/Primitives";
import {
  FORMAT_LIST,
} from "@/lib/format-matrix";
import type { VideoFormat } from "@/types/converter";

const FORMAT_GUIDE: Record<VideoFormat, string> = {
  mp4: "Everyday sharing, phones, TVs, and social apps",
  webm: "Fast-loading web pages and online playback",
  mov: "iPhone, iPad, Mac, and video editing",
  avi: "Older Windows players and legacy archives",
  mkv: "High-quality video with multiple audio or subtitle tracks",
};

const FEATURES = [
  {
    icon: Lock,
    title: "Stays on your device",
    description:
      "Your video never leaves your phone or computer. Everything happens right inside your browser.",
    tone: "cobalt" as const,
  },
  {
    icon: Cpu,
    title: "Fast, no-wait start",
    description:
      "No upload wait and no server queues—conversion begins directly on your device.",
    tone: "amber" as const,
  },
  {
    icon: Sliders,
    title: "Quality you can keep",
    description:
      "Keep your video's original quality when switching formats, or adjust size and sound.",
    tone: "emerald" as const,
  },
  {
    icon: Zap,
    title: "Clear progress, start to finish",
    description:
      "See real conversion progress and preview your finished video before saving it.",
    tone: "cobalt" as const,
  },
];

const STEPS = [
  {
    step: "01",
    title: "Select your video",
    detail:
      "Choose one MP4, WebM, MOV, AVI, or MKV file up to 500 MB and 60 minutes.",
    borderClass: "border-t-[var(--qc-accent)]",
    badgeClass: "bg-[var(--qc-accent-soft)] text-[var(--qc-accent-text)]",
  },
  {
    step: "02",
    title: "Pick format and settings",
    detail:
      "Choose the format you want and optionally adjust resolution, quality, or sound.",
    borderClass: "border-t-[var(--qc-amber)]",
    badgeClass: "bg-[var(--qc-amber-soft)] text-[var(--qc-amber-text)]",
  },
  {
    step: "03",
    title: "Convert and download",
    detail:
      "Your browser converts the file locally. Preview the result and save it straight to your device.",
    borderClass: "border-t-[var(--qc-success)]",
    badgeClass: "bg-[var(--qc-success-bg)] text-[var(--qc-success)]",
  },
];

const FORMAT_ACCENTS: Record<
  VideoFormat,
  { dot: string; tagBg: string; tagText: string }
> = {
  mp4: {
    dot: "bg-[var(--qc-accent)]",
    tagBg: "bg-[var(--qc-accent-soft)]",
    tagText: "text-[var(--qc-accent-text)]",
  },
  webm: {
    dot: "bg-[var(--qc-success)]",
    tagBg: "bg-[var(--qc-success-bg)]",
    tagText: "text-[var(--qc-success)]",
  },
  mov: {
    dot: "bg-[var(--qc-amber)]",
    tagBg: "bg-[var(--qc-amber-soft)]",
    tagText: "text-[var(--qc-amber-text)]",
  },
  avi: {
    dot: "bg-[var(--qc-text-muted)]",
    tagBg: "bg-[var(--qc-surface-muted)]",
    tagText: "text-[var(--qc-text-secondary)]",
  },
  mkv: {
    dot: "bg-[var(--qc-info)]",
    tagBg: "bg-[var(--qc-info-bg)]",
    tagText: "text-[var(--qc-info)]",
  },
};

const TONE_STYLES = {
  cobalt: {
    cardBorder: "border-t-2 border-t-[var(--qc-accent)]",
    iconBox: "bg-[var(--qc-accent-soft)] text-[var(--qc-accent-text)]",
  },
  amber: {
    cardBorder: "border-t-2 border-t-[var(--qc-amber)]",
    iconBox: "bg-[var(--qc-amber-soft)] text-[var(--qc-amber-text)]",
  },
  emerald: {
    cardBorder: "border-t-2 border-t-[var(--qc-success)]",
    iconBox: "bg-[var(--qc-success-bg)] text-[var(--qc-success)]",
  },
};

const FAQS = [
  {
    q: "Are my videos uploaded to a server?",
    a: "No. QuickConvert processes your video right in your browser. Nothing is sent to any server, and there are no accounts, tracking cookies, or conversion histories.",
  },
  {
    q: "Why is there a 500 MB / 60-minute / 4K limit?",
    a: "Your browser converts videos using your device's own memory. Keeping files under 500 MB, 60 minutes, and 4K helps conversions run smoothly on most phones and laptops.",
  },
  {
    q: "Why does the first conversion take a moment to start?",
    a: "To keep the page fast to open, the converter only loads the first time you click Convert video.",
  },
  {
    q: "Why can't my browser preview AVI or MKV files?",
    a: "Most browsers can only play MP4 and WebM files directly. Even if an AVI or MKV file cannot preview on the page, your converted download is ready to open in players like VLC.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero + First-Fold Upload Workbench */}
        <section id="converter" className="py-8 sm:py-10 px-6">
          <div className="mx-auto max-w-4xl">
            <div className="text-center max-w-2xl mx-auto mb-7">
              <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--qc-text)] leading-[1.12]">
                Convert videos directly in your browser
              </h1>
              <p className="mt-2.5 text-base text-[var(--qc-text-secondary)] leading-relaxed">
                Switch between MP4, WebM, MOV, AVI, and MKV in seconds—no uploads, no sign-up, and
                your files stay on your device
              </p>
            </div>

            <div id="workbench">
              <QuickConvertApp />
            </div>
          </div>
        </section>

        {/* Supported Formats */}
        <section id="formats" className="py-14 px-6 border-t border-[var(--qc-border)] bg-[var(--qc-surface)]">
          <div className="mx-auto max-w-5xl">
            <div className="mb-8">
              <h2 className="text-xl font-medium tracking-[-0.01em] text-[var(--qc-text)]">
                Supported formats
              </h2>
              <p className="mt-1.5 text-sm text-[var(--qc-text-secondary)]">
                Convert between five popular video formats—each one converts to all of the others
              </p>
            </div>

            <div className="rounded-xl border border-[var(--qc-border)] bg-[var(--qc-bg)] overflow-hidden">
              <div className="hidden md:grid md:grid-cols-12 gap-4 px-4 py-3 border-b border-[var(--qc-border)] text-xs font-medium text-[var(--qc-text-muted)]">
                <div className="col-span-2">Format</div>
                <div className="col-span-4">Best for</div>
                <div className="col-span-3">Converts to</div>
                <div className="col-span-3">Notes</div>
              </div>

              <div className="divide-y divide-[var(--qc-border)]">
                {FORMAT_LIST.map((fmt) => {
                  const accent = FORMAT_ACCENTS[fmt.id];
                  const targets = FORMAT_LIST.filter((other) => other.id !== fmt.id)
                    .map((other) => other.label)
                    .join(" · ");

                  return (
                    <div
                      key={fmt.id}
                      className="p-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 md:items-center"
                    >
                      <div className="md:col-span-2 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-xs font-medium ${accent.tagBg} ${accent.tagText}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
                          {fmt.label}
                        </span>
                        <span className="font-mono text-xs text-[var(--qc-text-muted)]">
                          {fmt.extension}
                        </span>
                      </div>
                      <div className="md:col-span-4 text-xs text-[var(--qc-text-secondary)]">
                        <span className="md:hidden text-[var(--qc-text-muted)] mr-1.5">Best for:</span>
                        {FORMAT_GUIDE[fmt.id]}
                      </div>
                      <div className="md:col-span-3 font-mono text-xs text-[var(--qc-text-secondary)]">
                        <span className="md:hidden text-[var(--qc-text-muted)] mr-1.5">To:</span>
                        {targets}
                      </div>
                      <div className="md:col-span-3 text-xs text-[var(--qc-text-secondary)] leading-relaxed">
                        {fmt.description}
                        {fmt.supportsSubtitles && (
                          <span className="text-[var(--qc-amber-text)]"> · Subtitles</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-14 px-6 border-t border-[var(--qc-border)]">
          <div className="mx-auto max-w-5xl">
            <div className="mb-8">
              <h2 className="text-xl font-medium tracking-[-0.01em] text-[var(--qc-text)]">
                Built for your peace of mind
              </h2>
              <p className="mt-1.5 text-sm text-[var(--qc-text-secondary)]">
                No ads, no sign-up, and your videos stay private
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                const style = TONE_STYLES[feat.tone];
                return (
                  <div
                    key={feat.title}
                    className={`rounded-xl border border-[var(--qc-border)] ${style.cardBorder} bg-[var(--qc-surface)] p-5 flex items-start gap-3.5`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${style.iconBox}`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-medium text-sm text-[var(--qc-text)]">
                        {feat.title}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--qc-text-secondary)] leading-relaxed">
                        {feat.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="py-14 px-6 border-t border-[var(--qc-border)] bg-[var(--qc-surface)]"
        >
          <div className="mx-auto max-w-5xl">
            <div className="mb-8">
              <h2 className="text-xl font-medium tracking-[-0.01em] text-[var(--qc-text)]">
                How it works
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((s) => (
                <div
                  key={s.step}
                  className={`rounded-xl border border-[var(--qc-border)] border-t-2 ${s.borderClass} bg-[var(--qc-bg)] p-5`}
                >
                  <span
                    className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono tabular-nums text-xs font-medium ${s.badgeClass}`}
                  >
                    {s.step}
                  </span>
                  <h3 className="mt-3 font-medium text-base text-[var(--qc-text)]">
                    {s.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--qc-text-secondary)] leading-relaxed">
                    {s.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-14 px-6 border-t border-[var(--qc-border)]">
          <div className="mx-auto max-w-3xl">
            <div className="mb-8">
              <h2 className="text-xl font-medium tracking-[-0.01em] text-[var(--qc-text)]">
                Frequently asked questions
              </h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((item) => (
                <Collapsible key={item.q} title={item.q}>
                  <p className="text-sm text-[var(--qc-text-secondary)] leading-relaxed">
                    {item.a}
                  </p>
                </Collapsible>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
