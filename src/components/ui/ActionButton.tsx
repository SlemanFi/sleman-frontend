"use client";

import React from "react";

interface ActionButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit" | "reset";
  fullWidth?: boolean;
}

export function ActionButton({
  children,
  onClick,
  variant = "primary",
  disabled = false,
  className = "",
  type = "button",
  fullWidth = false,
}: ActionButtonProps) {
  const widthClass = fullWidth ? "w-full" : "";

  // Common base classes for all variants
  const baseClasses = "inline-flex items-center justify-center gap-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 rounded-lg";

  if (variant === "primary") {
    return (
      <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`${baseClasses} ${widthClass} ${className}
          h-11 px-6
          bg-gradient-to-r from-primary to-primary/90
          text-white
          shadow-md hover:shadow-lg hover:from-primary/90 hover:to-primary/80
          active:scale-[0.98]
        `}
      >
        {children}
      </button>
    );
  }

  if (variant === "secondary") {
    return (
      <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`${baseClasses} ${widthClass} ${className}
          h-11 px-6
          bg-card text-foreground
          border border-border
          hover:bg-card/80 hover:border-primary/50
          shadow-sm hover:shadow-md
          active:scale-[0.98]
        `}
      >
        {children}
      </button>
    );
  }

  // ghost variant - slightly smaller
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${widthClass} ${className}
        h-9 px-4
        text-foreground/70 hover:text-foreground
        hover:bg-white/5
        active:scale-[0.98]
      `}
    >
      {children}
    </button>
  );
}

export default ActionButton;
