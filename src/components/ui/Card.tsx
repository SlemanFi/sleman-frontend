/**
 * Card Component
 * Reusable card component following Morpho design system
 */

import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  intensity?: 'low' | 'medium' | 'high';
}

const intensityStyles = {
  low: 'bg-white/[0.02] backdrop-blur-sm border-white/[0.05]',
  medium: 'bg-white/[0.03] backdrop-blur-md border-white/[0.08]',
  high: 'bg-white/[0.05] backdrop-blur-xl border-white/[0.12]'
};

export function Card({ children, className, hover = false, intensity = 'medium' }: CardProps) {
  return (
    <div className={cn(
      "cursor-target relative overflow-hidden rounded-2xl border p-6",
      intensityStyles[intensity],
      "shadow-[0_8px_32px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.05)]",
      hover && "transition-all duration-300 hover:bg-white/[0.05] hover:border-white/[0.12] hover:shadow-[0_12px_48px_rgba(0,0,0,0.2)]",
      className
    )}>
      {/* Glass reflection effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none" />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return <div className={cn("flex flex-col space-y-1.5 pb-6", className)}>{children}</div>;
}

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function CardTitle({ children, className }: CardTitleProps) {
  return (
    <h3 className={cn("text-xl font-semibold leading-none tracking-tight text-foreground dark:text-foreground-dark", className)}>
      {children}
    </h3>
  );
}

interface CardDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

export function CardDescription({ children, className }: CardDescriptionProps) {
  return (
    <p className={cn("text-sm text-muted dark:text-muted-dark mt-2 leading-relaxed", className)}>
      {children}
    </p>
  );
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export function CardContent({ children, className }: CardContentProps) {
  return <div className={cn("pt-0", className)}>{children}</div>;
}

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function CardFooter({ children, className }: CardFooterProps) {
  return (
    <div className={cn("flex items-center mt-6 pt-6 border-t border-border dark:border-border-dark", className)}>
      {children}
    </div>
  );
}
