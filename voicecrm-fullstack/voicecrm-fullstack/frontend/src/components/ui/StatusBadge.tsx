import React from 'react';
import { cn } from '@/utils/cn';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'signal';

const toneClasses: Record<Tone, string> = {
  neutral: 'bg-ink-100 text-ink-600',
  success: 'bg-success-50 text-success-600',
  warning: 'bg-warning-50 text-warning-600',
  danger: 'bg-danger-50 text-danger-600',
  info: 'bg-info-50 text-info-600',
  signal: 'bg-signal-50 text-signal-700',
};

const STATUS_TONE: Record<string, Tone> = {
  // Lead status
  New: 'info',
  Contacted: 'neutral',
  Interested: 'success',
  Qualified: 'signal',
  'Not Interested': 'danger',
  Converted: 'success',
  'Follow-up': 'warning',
  // Call status
  Completed: 'success',
  Failed: 'danger',
  'No Answer': 'neutral',
  Busy: 'warning',
  Transferred: 'info',
  'In Progress': 'signal',
  // Campaign status
  Draft: 'neutral',
  Scheduled: 'info',
  Running: 'signal',
  Paused: 'warning',
  // Sentiment
  Positive: 'success',
  Neutral: 'neutral',
  Negative: 'danger',
  // Intent
  Pricing: 'signal',
  Support: 'info',
  Callback: 'warning',
  Appointment: 'info',
  Unknown: 'neutral',
  // Agent
  Active: 'success',
  // Follow-up
  Due: 'danger',
  Upcoming: 'info',
  Cancelled: 'neutral',
  // Team
  Invited: 'warning',
  Suspended: 'danger',
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const tone = STATUS_TONE[status] ?? 'neutral';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        toneClasses[tone],
        className
      )}
    >
      {(status === 'Running' || status === 'In Progress' || status === 'Due') && (
        <span className={cn('h-1.5 w-1.5 rounded-full bg-current', status !== 'Due' && 'animate-pulseDot')} />
      )}
      {status}
    </span>
  );
}

export function LeadScorePill({ score }: { score: number }) {
  const tone = score >= 70 ? 'success' : score >= 40 ? 'warning' : 'danger';
  return (
    <span className={cn('inline-flex min-w-[2.5rem] items-center justify-center rounded-md px-2 py-0.5 text-xs font-semibold', toneClasses[tone])}>
      {score}
    </span>
  );
}
