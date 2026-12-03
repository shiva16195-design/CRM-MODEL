import React from 'react';
import { cn } from '@/utils/cn';

const bars = ['wave1', 'wave2', 'wave3', 'wave4', 'wave5', 'wave4', 'wave3', 'wave2'] as const;

// The waveform is VoiceCRM AI's signature mark: it stands in for the logo
// glyph, for "a call is live" indicators, and for static call recordings.
export function Waveform({
  active = false,
  color = 'bg-signal-500',
  height = 20,
  className,
}: {
  active?: boolean;
  color?: string;
  height?: number;
  className?: string;
}) {
  return (
    <div className={cn('flex items-end gap-[3px]', className)} style={{ height }} aria-hidden>
      {bars.map((anim, i) => (
        <span
          key={i}
          className={cn('w-[3px] origin-bottom rounded-full', color, active && `animate-${anim}`)}
          style={{ height: active ? '100%' : `${20 + ((i * 37) % 60)}%` }}
        />
      ))}
    </div>
  );
}

export function LiveCallBadge({ durationLabel }: { durationLabel: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-signal-50 px-3 py-1.5 text-xs font-semibold text-signal-700">
      <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-signal-600" />
      Live Call
      <span className="font-mono text-signal-600">{durationLabel}</span>
    </div>
  );
}
