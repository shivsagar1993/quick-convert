import React from "react";
import {
  Cpu,
  FileVideo,
  Lock,
  Sliders,
  Sparkles,
  Zap,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { QuickConvertApp } from "@/components/converter/QuickConvertApp";
import { Badge, Card, Collapsible } from "@/components/ui/Primitives";
import { FORMAT_LIST } from "@/lib/format-matrix";

const FEATURES = [
  {
    icon: Lock,
    title: "100% Local & Private",
    description:
      "Your video never leaves your device. All decoding, encoding, and verification happen inside your browser.",
  },
  {
    icon: Cpu,
    title: "Powered by FFmpeg.wasm",
    description:
      "Uses real WebAssembly FFmpeg with multithreaded Web Workers when cross-origin isolation is available.",
  },
  {
    icon: Sliders,
    title: "Smart Copy & Fine Controls",
    description:
      "Automatically copies compatible streams when unmodified, or customize resolution, FPS, codecs, and audio.",
  },
  {
    icon: Zap,
    title: "Honest Real-Time Feedback",
    description:
      "Real FFmpeg progress events, live speed multiplier, and verified output checks—never fake progress or metadata.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Drop Your Video",
    detail:
      "Select one MP4, WebM, MOV, AVI, or MKV file (up to 500 MB, 60 minutes, and 4K resolution).",
  },
  {
    step: "02",
    title: "Pick Format & Settings",
    detail:
      "Choose your target container and optionally adjust quality, resolution, FPS, codecs, or audio.",
  },
  {
    step: "03",
    title: "Convert & Download",
    detail:
      "FFmpeg.wasm converts locally in your browser. Preview the result, inspect technical details, and download.",
  },
];

const FAQS = [
  {
    q: "Are my videos uploaded to a server?",
    a: "No. QuickConvert processes your video 100% locally in your browser using FFmpeg.wasm. No media bytes are ever sent to a conversion server, and there are no accounts, tracking cookies, or conversion histories.",
  },
  {
    q: "Why is there a 500 MB / 60-minute / 4K limit?",
    a: "Browser-based WebAssembly runs inside your device's RAM. These limits help prevent browser tab crashes, though actual performance still depends on your device's available memory and CPU.",
  },
  {
    q: "Why does the first conversion take a moment to start?",
    a: "To keep the homepage fast, FFmpeg.wasm is loaded lazily only when you click Convert Video for the first time.",
  },
  {
    q: "Why can't my browser preview AVI or MKV files?",
    a: "Browsers natively support MP4 and WebM playback best. Even if your browser cannot preview an AVI or MKV output inline, the converted file is still verified and ready to download for desktop players like VLC.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero + Converter Flow */}
        <section
          id="converter"
          className="relative py-10 sm:py-14 px-4 sm:px-6 overflow-hidden"
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-60"
            style={{ background: "var(--qc-gradient-subtle)" }}
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-5xl">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <Badge tone="purple" className="mb-3">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Free • No Uploads • No Sign-Up
              </Badge>
              <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[var(--qc-text)]">
                Convert Videos{" "}
                <span className="qc-gradient-text">Privately</span> in Your Browser
              </h1>
              <p className="mt-3 text-base text-[var(--qc-text-secondary)]">
                Fast, honest video-to-video conversion between MP4, WebM, MOV, AVI, and MKV—running
                100% locally on your device.
              </p>
            </div>

            <QuickConvertApp />
          </div>
        </section>

        {/* Supported Formats */}
        <section className="py-12 px-4 sm:px-6 border-t border-[var(--qc-border)] bg-[var(--qc-surface)]">
          <div className="mx-auto max-w-6xl">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="font-heading font-bold text-2xl text-[var(--qc-text)]">
                Supported Video Formats
              </h2>
              <p className="mt-2 text-sm text-[var(--qc-text-secondary)]">
                Convert between five popular video containers with smart codec selection.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {FORMAT_LIST.map((fmt) => (
                <Card key={fmt.id} className="p-4">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[var(--qc-purple-soft)] text-[var(--qc-purple)] flex items-center justify-center">
                      <FileVideo className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span className="font-heading font-bold text-base text-[var(--qc-text)]">
                      {fmt.label}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--qc-text-secondary)] leading-relaxed">
                    {fmt.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-14 px-4 sm:px-6 border-t border-[var(--qc-border)]">
          <div className="mx-auto max-w-6xl">
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[var(--qc-text)]">
                Built for Privacy & Honesty
              </h2>
              <p className="mt-2 text-sm text-[var(--qc-text-secondary)]">
                No ads, no analytics, and no server queues—just a focused video converter.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <Card key={feat.title} className="p-5">
                    <div className="w-10 h-10 rounded-xl qc-gradient-bg text-white flex items-center justify-center mb-4 shadow-sm">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-heading font-bold text-base text-[var(--qc-text)]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--qc-text-secondary)] leading-relaxed">
                      {feat.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="py-14 px-4 sm:px-6 border-t border-[var(--qc-border)] bg-[var(--qc-surface)]"
        >
          <div className="mx-auto max-w-5xl">
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[var(--qc-text)]">
                How QuickConvert Works
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((s) => (
                <Card key={s.step} className="p-6">
                  <span className="font-heading font-extrabold text-2xl qc-gradient-text">
                    {s.step}
                  </span>
                  <h3 className="mt-2 font-heading font-bold text-lg text-[var(--qc-text)]">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--qc-text-secondary)] leading-relaxed">
                    {s.detail}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-14 px-4 sm:px-6 border-t border-[var(--qc-border)]">
          <div className="mx-auto max-w-3xl">
            <div className="text-center mb-8">
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[var(--qc-text)]">
                Frequently Asked Questions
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
