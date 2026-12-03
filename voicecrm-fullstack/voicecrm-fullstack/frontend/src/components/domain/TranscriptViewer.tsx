import React from 'react';
import { Bot, User } from 'lucide-react';
import type { TranscriptLine } from '@/types';
import { cn } from '@/utils/cn';

function timestamp(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function TranscriptViewer({ lines }: { lines: TranscriptLine[] }) {
  if (lines.length === 0) {
    return <p className="py-8 text-center text-sm text-ink-400">No transcript is available for this call.</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      {lines.map((line) => {
        const isAi = line.speaker === 'ai';
        return (
          <div key={line.id} className={cn('flex items-end gap-2', isAi ? 'flex-row' : 'flex-row-reverse')}>
            <div
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                isAi ? 'bg-signal-100 text-signal-700' : 'bg-ink-100 text-ink-500'
              )}
            >
              {isAi ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
            </div>
            <div className={cn('max-w-[75%] rounded-2xl px-4 py-2.5 text-sm', isAi ? 'rounded-bl-sm bg-signal-50 text-ink-800' : 'rounded-br-sm bg-ink-900 text-white')}>
              <p>{line.text}</p>
              <p className={cn('mt-1 font-mono text-[10px]', isAi ? 'text-signal-500' : 'text-ink-300')}>{timestamp(line.timestampSec)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
