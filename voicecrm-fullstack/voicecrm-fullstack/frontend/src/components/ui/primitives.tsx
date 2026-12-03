import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { initials } from '@/utils/format';

// ---------------------------------------------------------------
// Button
// ---------------------------------------------------------------
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-signal-600 text-white hover:bg-signal-700 shadow-sm disabled:bg-signal-300',
  secondary: 'bg-ink-100 text-ink-800 hover:bg-ink-200 disabled:text-ink-400',
  outline: 'bg-white border border-ink-200 text-ink-700 hover:bg-ink-50 disabled:text-ink-300',
  ghost: 'bg-transparent text-ink-600 hover:bg-ink-100 disabled:text-ink-300',
  danger: 'bg-danger-500 text-white hover:bg-danger-600 disabled:bg-danger-500/50',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'text-xs px-2.5 py-1.5 gap-1.5 rounded-lg',
  md: 'text-sm px-3.5 py-2 gap-2 rounded-lg',
  lg: 'text-sm px-5 py-2.5 gap-2 rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  loading,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors whitespace-nowrap',
        variantClasses[variant],
        sizeClasses[size],
        (disabled || loading) && 'cursor-not-allowed opacity-70',
        className
      )}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        icon
      )}
      {children}
    </button>
  );
}

// ---------------------------------------------------------------
// Card
// ---------------------------------------------------------------
export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('rounded-2xl border border-ink-100 bg-white shadow-card', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex items-center justify-between gap-3 border-b border-ink-100 px-5 py-4', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-5 py-4', className)} {...rest}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------
// Avatar
// ---------------------------------------------------------------
export function Avatar({ name, size = 36, className }: { name: string; size?: number; className?: string }) {
  const hues = ['bg-signal-100 text-signal-700', 'bg-info-50 text-info-600', 'bg-success-50 text-success-600', 'bg-warning-50 text-warning-600'];
  const hue = hues[name.length % hues.length];
  return (
    <div
      className={cn('flex shrink-0 items-center justify-center rounded-full font-display font-semibold', hue, className)}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials(name)}
    </div>
  );
}

// ---------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------
export function Pagination({
  page,
  pageCount,
  onChange,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-ink-100 px-5 py-3">
      <span className="text-xs text-ink-500">
        Page {page} of {pageCount}
      </span>
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="sm" onClick={() => onChange(Math.max(1, page - 1))} disabled={page === 1} icon={<ChevronLeft className="h-3.5 w-3.5" />}>
          Prev
        </Button>
        <Button variant="outline" size="sm" onClick={() => onChange(Math.min(pageCount, page + 1))} disabled={page === pageCount}>
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// Section heading used inside pages
// ---------------------------------------------------------------
export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="font-display text-sm font-semibold text-ink-800">{title}</h3>
      {action}
    </div>
  );
}
