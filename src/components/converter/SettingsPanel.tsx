"use client";

import React from "react";
import type {
  AspectRatioOption,
  AudioBitrateOption,
  AudioChannelsOption,
  AudioCodecOption,
  AudioSampleRateOption,
  ConversionSettings,
  FpsOption,
  QualityPreset,
  ResolutionOption,
  SourceVideoMetadata,
  VideoCodecOption,
} from "@/types/converter";
import {
  AUDIO_CODEC_LABELS,
  FORMAT_MAP,
  getResolutionTargetHeight,
  VIDEO_CODEC_LABELS,
} from "@/lib/format-matrix";
import {
  Card,
  Collapsible,
  FieldLabel,
  SelectControl,
} from "@/components/ui/Primitives";

export function SettingsPanel({
  source,
  settings,
  onChange,
  disabled,
}: {
  source: SourceVideoMetadata;
  settings: ConversionSettings;
  onChange: (next: ConversionSettings) => void;
  disabled?: boolean;
}) {
  const formatDef = FORMAT_MAP[settings.outputFormat];

  const update = <K extends keyof ConversionSettings>(
    key: K,
    value: ConversionSettings[K]
  ) => {
    onChange({ ...settings, [key]: value });
  };

  const resolutionOptions: Array<{ value: ResolutionOption; label: string }> = [
    {
      value: "original",
      label:
        source.width > 0 && source.height > 0
          ? `Original (${source.width} × ${source.height})`
          : "Original (Auto)",
    },
    { value: "4k", label: "4K (2160p)" },
    { value: "1080p", label: "Full HD (1080p)" },
    { value: "720p", label: "HD (720p)" },
    { value: "480p", label: "SD (480p)" },
  ];

  const fpsOptions: Array<{ value: FpsOption; label: string }> = [
    { value: "original", label: source.fps ? `Original (${source.fps} FPS)` : "Original FPS" },
    { value: "24", label: "24 FPS" },
    { value: "30", label: "30 FPS" },
    { value: "60", label: "60 FPS" },
  ];

  const handleQualityPreset = (preset: QualityPreset) => {
    const presetMap: Record<Exclude<QualityPreset, "custom">, number> = {
      original: 100,
      high: 85,
      balanced: 70,
      standard: 50,
    };
    if (preset === "custom") {
      update("qualityPreset", "custom");
    } else {
      onChange({
        ...settings,
        qualityPreset: preset,
        qualityValue: presetMap[preset],
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-medium text-sm text-[var(--qc-text)]">
          2. Conversion settings
        </h3>
        <span className="text-xs text-[var(--qc-text-muted)]">
          Basic settings visible · Advanced collapsed
        </span>
      </div>

      {/* Basic Settings (Always Visible) */}
      <Card className="p-4 sm:p-5 space-y-4">
        {/* 1-Tap Quick Mode (Mobile-friendly) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--qc-border)]">
          <span className="text-xs font-semibold text-[var(--qc-text-secondary)]">
            Quick Mode:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {source.height > 720 && (
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onChange({
                    ...settings,
                    resolution: "720p",
                    qualityPreset: "balanced",
                    qualityValue: 70,
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors duration-150 cursor-pointer touch-manipulation ${
                  settings.resolution === "720p" && settings.qualityPreset === "balanced"
                    ? "bg-[var(--qc-accent-soft)] border-[var(--qc-accent)] text-[var(--qc-accent-text)]"
                    : "bg-[var(--qc-surface-muted)] border-[var(--qc-border)] text-[var(--qc-text-secondary)] hover:border-[var(--qc-border-strong)]"
                }`}
              >
                Mobile fast (720p)
              </button>
            )}
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...settings,
                  resolution: "original",
                  qualityPreset: "original",
                  qualityValue: 100,
                })
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors duration-150 cursor-pointer touch-manipulation ${
                settings.resolution === "original" && settings.qualityPreset === "original"
                  ? "bg-[var(--qc-accent-soft)] border-[var(--qc-accent)] text-[var(--qc-accent-text)]"
                  : "bg-[var(--qc-surface-muted)] border-[var(--qc-border)] text-[var(--qc-text-secondary)] hover:border-[var(--qc-border-strong)]"
              }`}
            >
              Original (100%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Resolution */}
          <div>
            <FieldLabel
              htmlFor="qc-resolution"
              label="Resolution"
              hint="No upscaling"
            />
            <SelectControl
              id="qc-resolution"
              value={settings.resolution}
              disabled={disabled}
              onChange={(val) => update("resolution", val as ResolutionOption)}
            >
              {resolutionOptions.map((opt) => {
                const targetH = getResolutionTargetHeight(opt.value);
                const aboveSource = targetH !== null && targetH > source.height;
                return (
                  <option key={opt.value} value={opt.value} disabled={aboveSource}>
                    {opt.label}
                    {aboveSource ? " (Above source)" : ""}
                  </option>
                );
              })}
            </SelectControl>
          </div>

          {/* Quality Preset */}
          <div>
            <FieldLabel
              htmlFor="qc-quality-preset"
              label="Quality"
              hint={`Value: ${settings.qualityValue}`}
            />
            <SelectControl
              id="qc-quality-preset"
              value={settings.qualityPreset}
              disabled={disabled}
              onChange={(val) => handleQualityPreset(val as QualityPreset)}
            >
              <option value="original">Original (100)</option>
              <option value="high">High (85)</option>
              <option value="balanced">Balanced (70 — Default)</option>
              <option value="standard">Standard (50)</option>
              <option value="custom">Custom ({settings.qualityValue})</option>
            </SelectControl>
          </div>

          {/* Frame Rate */}
          <div>
            <FieldLabel htmlFor="qc-fps" label="Frame Rate" />
            <SelectControl
              id="qc-fps"
              value={settings.fps}
              disabled={disabled}
              onChange={(val) => update("fps", val as FpsOption)}
            >
              {fpsOptions.map((opt) => {
                const numeric = opt.value === "original" ? null : Number(opt.value);
                const aboveSource =
                  source.fps !== null && numeric !== null && numeric > source.fps;
                return (
                  <option key={opt.value} value={opt.value} disabled={aboveSource}>
                    {opt.label}
                    {aboveSource ? " (Above source)" : ""}
                  </option>
                );
              })}
            </SelectControl>
          </div>
        </div>
      </Card>

      {/* Advanced Settings (Collapsed by default) */}
      <Collapsible
        title="Advanced Video, Audio & Subtitle Settings"
        subtitle="Aspect ratio, codecs, bitrates, audio gain & track selection"
      >
        <div className="space-y-6 pt-2">
          {/* Advanced Video */}
          <div>
            <h4 className="text-xs font-medium text-[var(--qc-text-muted)] mb-3">
              Video options
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Quality Slider */}
              <div>
                <FieldLabel
                  htmlFor="qc-quality-slider"
                  label="Quality Slider"
                  hint={`${settings.qualityValue}/100`}
                />
                <input
                  id="qc-quality-slider"
                  type="range"
                  min={20}
                  max={100}
                  step={1}
                  disabled={disabled}
                  value={settings.qualityValue}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    onChange({
                      ...settings,
                      qualityPreset: val === 100 ? "original" : "custom",
                      qualityValue: val,
                    });
                  }}
                  className="w-full accent-[var(--qc-accent)] mt-2 cursor-pointer"
                />
              </div>

              {/* Aspect Ratio */}
              <div>
                <FieldLabel
                  htmlFor="qc-aspect"
                  label="Aspect Ratio"
                  hint="Pads with black bars"
                />
                <SelectControl
                  id="qc-aspect"
                  value={settings.aspectRatio}
                  disabled={disabled}
                  onChange={(val) => update("aspectRatio", val as AspectRatioOption)}
                >
                  <option value="original">Original (No padding)</option>
                  <option value="16:9">16:9 Widescreen</option>
                  <option value="9:16">9:16 Vertical</option>
                  <option value="1:1">1:1 Square</option>
                  <option value="custom">Custom Width × Height</option>
                </SelectControl>
              </div>

              {/* Video Codec */}
              <div>
                <FieldLabel htmlFor="qc-vcodec" label="Video Codec" />
                <SelectControl
                  id="qc-vcodec"
                  value={settings.videoCodec}
                  disabled={disabled}
                  onChange={(val) => update("videoCodec", val as VideoCodecOption)}
                >
                  {formatDef.videoCodecs.map((codec) => (
                    <option key={codec} value={codec}>
                      {VIDEO_CODEC_LABELS[codec]}
                    </option>
                  ))}
                </SelectControl>
              </div>

              {/* Video Bitrate */}
              <div>
                <FieldLabel htmlFor="qc-vbitrate-mode" label="Video Bitrate" />
                <SelectControl
                  id="qc-vbitrate-mode"
                  value={settings.videoBitrateMode}
                  disabled={disabled}
                  onChange={(val) =>
                    update("videoBitrateMode", val as "auto" | "custom")
                  }
                >
                  <option value="auto">Auto (Calibrated)</option>
                  <option value="custom">Custom (Mbps)</option>
                </SelectControl>
              </div>
            </div>

            {/* Custom Aspect Ratio or Custom Video Bitrate inputs */}
            {(settings.aspectRatio === "custom" ||
              settings.videoBitrateMode === "custom") && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {settings.aspectRatio === "custom" && (
                  <>
                    <div>
                      <FieldLabel htmlFor="qc-custom-w" label="Custom Width (px)" />
                      <input
                        id="qc-custom-w"
                        type="number"
                        min={64}
                        max={3840}
                        step={2}
                        disabled={disabled}
                        placeholder="e.g. 1280"
                        value={settings.customWidth}
                        onChange={(e) =>
                          update(
                            "customWidth",
                            e.target.value ? Number(e.target.value) : ""
                          )
                        }
                        className="w-full rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface)] px-3 py-2 text-sm text-[var(--qc-text)]"
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="qc-custom-h" label="Custom Height (px)" />
                      <input
                        id="qc-custom-h"
                        type="number"
                        min={64}
                        max={2160}
                        step={2}
                        disabled={disabled}
                        placeholder="e.g. 720"
                        value={settings.customHeight}
                        onChange={(e) =>
                          update(
                            "customHeight",
                            e.target.value ? Number(e.target.value) : ""
                          )
                        }
                        className="w-full rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface)] px-3 py-2 text-sm text-[var(--qc-text)]"
                      />
                    </div>
                  </>
                )}

                {settings.videoBitrateMode === "custom" && (
                  <div>
                    <FieldLabel
                      htmlFor="qc-vbitrate-mbps"
                      label="Target Video Bitrate (Mbps)"
                    />
                    <input
                      id="qc-vbitrate-mbps"
                      type="number"
                      min={0.2}
                      max={80}
                      step={0.5}
                      disabled={disabled}
                      placeholder="e.g. 5"
                      value={settings.videoBitrateMbps}
                      onChange={(e) =>
                        update(
                          "videoBitrateMbps",
                          e.target.value ? Number(e.target.value) : ""
                        )
                      }
                      className="w-full rounded-xl border border-[var(--qc-border)] bg-[var(--qc-surface)] px-3 py-2 text-sm text-[var(--qc-text)]"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Audio Settings — Hidden when source has no audio */}
          {source.hasAudio && (
            <div className="pt-4 border-t border-[var(--qc-border)]">
              <h4 className="text-xs font-medium text-[var(--qc-text-muted)] mb-3">
                Audio options
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <FieldLabel htmlFor="qc-acodec" label="Audio Codec" />
                  <SelectControl
                    id="qc-acodec"
                    value={settings.audioCodec}
                    disabled={disabled}
                    onChange={(val) => update("audioCodec", val as AudioCodecOption)}
                  >
                    {formatDef.audioCodecs.map((codec) => (
                      <option key={codec} value={codec}>
                        {AUDIO_CODEC_LABELS[codec]}
                      </option>
                    ))}
                  </SelectControl>
                </div>

                <div>
                  <FieldLabel htmlFor="qc-abitrate" label="Audio Bitrate" />
                  <SelectControl
                    id="qc-abitrate"
                    value={settings.audioBitrate}
                    disabled={disabled}
                    onChange={(val) =>
                      update("audioBitrate", val as AudioBitrateOption)
                    }
                  >
                    <option value="auto">Auto</option>
                    <option value="64">64 kbps</option>
                    <option value="96">96 kbps</option>
                    <option value="128">128 kbps</option>
                    <option value="192">192 kbps</option>
                    <option value="256">256 kbps</option>
                    <option value="320">320 kbps</option>
                    <option value="custom">Custom</option>
                  </SelectControl>
                </div>

                <div>
                  <FieldLabel htmlFor="qc-asamplerate" label="Sample Rate" />
                  <SelectControl
                    id="qc-asamplerate"
                    value={settings.audioSampleRate}
                    disabled={disabled}
                    onChange={(val) =>
                      update("audioSampleRate", val as AudioSampleRateOption)
                    }
                  >
                    <option value="original">Original</option>
                    <option value="44100">44.1 kHz</option>
                    <option value="48000">48 kHz</option>
                    <option value="96000">96 kHz</option>
                  </SelectControl>
                </div>

                <div>
                  <FieldLabel htmlFor="qc-achannels" label="Channels" />
                  <SelectControl
                    id="qc-achannels"
                    value={settings.audioChannels}
                    disabled={disabled}
                    onChange={(val) =>
                      update("audioChannels", val as AudioChannelsOption)
                    }
                  >
                    <option value="original">Original</option>
                    <option value="1">Mono (1.0)</option>
                    <option value="2">Stereo (2.0)</option>
                    <option value="6">5.1 Surround</option>
                    <option value="8">7.1 Surround</option>
                  </SelectControl>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <FieldLabel
                    htmlFor="qc-volume"
                    label="Audio Volume"
                    hint={
                      settings.audioVolumePercent > 100
                        ? `${settings.audioVolumePercent}% (Peak limiter active)`
                        : `${settings.audioVolumePercent}%`
                    }
                  />
                  <input
                    id="qc-volume"
                    type="range"
                    min={0}
                    max={200}
                    step={5}
                    disabled={disabled}
                    value={settings.audioVolumePercent}
                    onChange={(e) =>
                      update("audioVolumePercent", Number(e.target.value))
                    }
                    className="w-full accent-[var(--qc-accent)] cursor-pointer"
                  />
                </div>

                {source.audioTracks.length > 1 && (
                  <div>
                    <FieldLabel htmlFor="qc-atrack" label="Audio Track" />
                    <SelectControl
                      id="qc-atrack"
                      value={settings.selectedAudioTrack}
                      disabled={disabled}
                      onChange={(val) => update("selectedAudioTrack", Number(val))}
                    >
                      {source.audioTracks.map((t) => (
                        <option key={t.index} value={t.index}>
                          {t.label}
                        </option>
                      ))}
                    </SelectControl>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Subtitles — Hidden if no subtitle tracks exist */}
          {source.subtitleTracks.length > 0 && (
            <div className="pt-4 border-t border-[var(--qc-border)]">
              <h4 className="text-xs font-medium text-[var(--qc-text-muted)] mb-3">
                Subtitles (no burn-in)
              </h4>
              <div className="max-w-sm">
                <FieldLabel htmlFor="qc-strack" label="Subtitle Track" />
                <SelectControl
                  id="qc-strack"
                  value={settings.selectedSubtitleTrack}
                  disabled={disabled}
                  onChange={(val) =>
                    update(
                      "selectedSubtitleTrack",
                      val === "none" ? "none" : Number(val)
                    )
                  }
                >
                  <option value="none">Exclude subtitles</option>
                  {source.subtitleTracks.map((t) => (
                    <option key={t.index} value={t.index}>
                      {t.label}
                    </option>
                  ))}
                </SelectControl>
              </div>
            </div>
          )}
        </div>
      </Collapsible>
    </div>
  );
}
