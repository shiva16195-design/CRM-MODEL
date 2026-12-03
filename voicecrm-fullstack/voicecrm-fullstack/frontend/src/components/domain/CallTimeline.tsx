import React from 'react';
import { CalendarClock, MessageSquare, PhoneCall, RefreshCcw, StickyNote } from 'lucide-react';
import type { TimelineEvent } from '@/types';
import { formatDate } from '@/utils/format';
import { cn } from '@/utils/cn';

const ICONS: Record<TimelineEvent['kind'], React.ReactNode> = {
  call: <PhoneCall className="h-3.5 w-3.5" />,
  note: <StickyNote className="h-3.5 w-3.5" />,
  system: <RefreshCcw className="h-3.5 w-3.5" />,
  'follow-up': <CalendarClock className="h-3.5 w-3.5" />,
  crm: <MessageSquare className="h-3.5 w-3.5" />,
};

const TONE: Record<TimelineEvent['kind'], string> = {
  call: 'bg-signal-50 text-signal-600',
  note: 'bg-warning-50 text-warning-600',
  system: 'bg-ink-100 text-ink-500',
  'follow-up': 'bg-info-50 text-info-600',
  crm: 'bg-success-50 text-success-600',
};

export function CallTimeline({ events }: { events: TimelineEvent[] }) {
  const sorted = [...events].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return (
    <ol className="relative border-l border-ink-100 pl-6">
      {sorted.map((event) => (
        <li key={event.id} className="mb-6 last:mb-0">
          <span className={cn('absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full', TONE[event.kind])}>
            {ICONS[event.kind]}
          </span>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-400">{formatDate(event.date)}</p>
          <p className="mt-0.5 text-sm font-medium text-ink-800">{event.title}</p>
          {event.description && <p className="mt-0.5 text-sm text-ink-500">{event.description}</p>}
        </li>
      ))}
    </ol>
  );
}
