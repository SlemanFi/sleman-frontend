'use client';

import { AlertCircle } from 'lucide-react';

interface FormErrorProps {
  message: string;
  className?: string;
}

/**
 * FormError Component
 * Displays validation errors inline with form inputs
 */
export function FormError({ message, className = '' }: FormErrorProps) {
  if (!message) return null;

  return (
    <div
      className={`flex items-start gap-2 text-sm text-destructive mt-2 animate-in slide-in-from-top-1 duration-200 ${className}`}
      role="alert"
      aria-live="polite"
    >
      <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
      <span>{message}</span>
    </div>
  );
}
