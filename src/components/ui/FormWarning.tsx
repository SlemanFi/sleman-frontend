'use client';

import { AlertTriangle } from 'lucide-react';

interface FormWarningProps {
  message: string;
  className?: string;
}

/**
 * FormWarning Component
 * Displays validation warnings inline with form inputs
 */
export function FormWarning({ message, className = '' }: FormWarningProps) {
  if (!message) return null;

  return (
    <div
      className={`flex items-start gap-2 text-sm text-warning mt-2 animate-in slide-in-from-top-1 duration-200 ${className}`}
      role="alert"
      aria-live="polite"
    >
      <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
      <span>{message}</span>
    </div>
  );
}
