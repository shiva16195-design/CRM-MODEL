import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/primitives';

export function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink-50 px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-signal-50 text-signal-600">
        <Compass className="h-6 w-6" />
      </div>
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-900">Page not found</h1>
        <p className="mt-1.5 max-w-sm text-sm text-ink-500">
          The page you're looking for doesn't exist or may have been moved.
        </p>
      </div>
      <Link to="/dashboard">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  );
}
