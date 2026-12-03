import React from 'react';
import { Outlet } from 'react-router-dom';
import { Waveform } from '@/components/domain/Waveform';

export function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Form column */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-signal-600">
              <Waveform active color="bg-white" height={15} className="scale-90" />
            </div>
            <span className="font-display text-base font-semibold tracking-tight text-ink-900">
              VoiceCRM <span className="text-signal-600">AI</span>
            </span>
          </div>
          <Outlet />
        </div>
      </div>

      {/* Signature visual column */}
      <div className="relative hidden overflow-hidden bg-ink-950 lg:block">
        <div className="absolute inset-0 opacity-[0.15]" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #7B7DF0 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }} />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 24 }).map((_, i) => (
              <span
                key={i}
                className="w-1 animate-wave1 rounded-full bg-signal-400"
                style={{
                  height: `${16 + ((i * 47) % 56)}px`,
                  animationDelay: `${(i % 8) * 0.12}s`,
                  opacity: 0.35 + ((i % 5) * 0.13),
                }}
              />
            ))}
          </div>
          <div className="max-w-md">
            <p className="font-display text-3xl font-semibold leading-snug text-white">
              Every conversation, answered, understood, and acted on — automatically.
            </p>
            <p className="mt-4 text-sm text-ink-300">
              VoiceCRM AI listens to every call your AI agents make, scores the lead, and lines up
              the next action before your team even opens their inbox.
            </p>
          </div>
          <div className="flex items-center gap-6 text-sm text-ink-400">
            <span>5,460+ calls analyzed</span>
            <span>18.6% avg. conversion</span>
          </div>
        </div>
      </div>
    </div>
  );
}
