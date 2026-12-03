import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDateShort } from '@/utils/format';

const SIGNAL = '#5457E5';
const SIGNAL_LIGHT = '#C9CAFB';
const PALETTE = ['#5457E5', '#0E7C93', '#189B5C', '#B5750B', '#C23A3A', '#8891A6', '#7B7DF0'];

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-ink-100 bg-white px-3 py-2 text-xs shadow-popover">
      {label && <p className="mb-1 font-medium text-ink-700">{label}</p>}
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color || p.fill }} className="font-medium">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
}

export function CallsOverTimeChart({ data }: { data: { date: string; calls: number; successful: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={230}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="callsGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SIGNAL} stopOpacity={0.35} />
            <stop offset="100%" stopColor={SIGNAL} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F5" vertical={false} />
        <XAxis dataKey="date" tickFormatter={formatDateShort} tick={{ fontSize: 11, fill: '#8891A6' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: '#8891A6' }} axisLine={false} tickLine={false} width={32} />
        <Tooltip content={<ChartTooltip />} labelFormatter={(v) => formatDateShort(v as string)} />
        <Area type="monotone" dataKey="calls" name="Total calls" stroke={SIGNAL} fill="url(#callsGradient)" strokeWidth={2} />
        <Area type="monotone" dataKey="successful" name="Successful" stroke="#189B5C" fill="transparent" strokeWidth={2} strokeDasharray="4 3" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function DistributionDonut({ data }: { data: { label: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="label" innerRadius={55} outerRadius={80} paddingAngle={2}>
          {data.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function PerformanceBarChart({ data, barKey = 'successRate' }: { data: { name: string; successRate: number; calls: number }[]; barKey?: string }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F5" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11, fill: '#8891A6' }} axisLine={false} tickLine={false} unit="%" />
        <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 11, fill: '#454C5E' }} axisLine={false} tickLine={false} />
        <Tooltip content={<ChartTooltip />} />
        <Bar dataKey={barKey} name="Success rate" fill={SIGNAL} radius={[0, 6, 6, 0]} barSize={16} background={{ fill: '#F7F8FB' }} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SimpleBarChart({ data }: { data: { label: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F5" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#8891A6' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: '#8891A6' }} axisLine={false} tickLine={false} width={32} />
        <Tooltip content={<ChartTooltip />} />
        <Bar dataKey="value" fill={SIGNAL_LIGHT} radius={[6, 6, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={i === data.length - 1 ? SIGNAL : SIGNAL_LIGHT} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
