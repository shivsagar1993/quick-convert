import React from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/ui/Primitives";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-6">
          <div>
            <Link
              href="/"
              className="text-xs font-medium text-[var(--qc-accent-text)] hover:underline"
            >
              ← Back to QuickConvert
            </Link>
            <h1 className="mt-3 font-medium text-2xl sm:text-3xl tracking-[-0.02em] text-[var(--qc-text)]">
              Terms of service
            </h1>
            <p className="mt-1 text-sm text-[var(--qc-text-muted)]">
              Effective Date: November 30, 2026
            </p>
          </div>

          <Card className="p-6 sm:p-8 space-y-5 text-sm text-[var(--qc-text-secondary)] leading-relaxed">
            <section>
              <h2 className="font-heading font-bold text-base text-[var(--qc-text)] mb-2">
                1. Use of Service
              </h2>
              <p>
                QuickConvert is provided free of charge for local, browser-based
                video-to-video conversion. You are solely responsible for the media files
                you choose to convert on your device.
              </p>
            </section>

            <section>
              <h2 className="font-heading font-bold text-base text-[var(--qc-text)] mb-2">
                2. Browser & Hardware Limitations
              </h2>
              <p>
                Because conversion runs inside your browser using WebAssembly, file-size
                (500 MB), duration (60 minutes), and resolution (4K) limits are validation
                rules rather than universal performance guarantees. Results depend on your
                device&apos;s memory, CPU, and browser codec support.
              </p>
            </section>

            <section>
              <h2 className="font-heading font-bold text-base text-[var(--qc-text)] mb-2">
                3. No Warranty
              </h2>
              <p>
                QuickConvert is provided &ldquo;as is&rdquo; without warranties of any kind.
                Always keep a backup of your original video files.
              </p>
            </section>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
