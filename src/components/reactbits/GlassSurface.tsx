"use client";

import React from 'react';

export interface GlassSurfaceProps {
  children?: React.ReactNode;
  className?: string;
  intensity?: 'low' | 'medium' | 'high';
  hover?: boolean;
  style?: React.CSSProperties;
}

const GlassSurface: React.FC<GlassSurfaceProps> = ({
  children,
  className = '',
  intensity = 'medium',
  hover = true,
  style = {}
}) => {
  const intensityStyles = {
    low: 'bg-white/[0.02] backdrop-blur-sm border-white/[0.05]',
    medium: 'bg-white/[0.03] backdrop-blur-md border-white/[0.08]',
    high: 'bg-white/[0.05] backdrop-blur-xl border-white/[0.12]'
  };

  return (
    <div
      className={`
        relative overflow-hidden rounded-2xl border
        ${intensityStyles[intensity]}
        shadow-[0_8px_32px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.05)]
        ${hover ? 'transition-all duration-300 hover:bg-white/[0.05] hover:border-white/[0.12] hover:shadow-[0_12px_48px_rgba(0,0,0,0.2)]' : ''}
        ${className}
      `}
      style={style}
    >
      {/* Glass reflection effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none" />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default GlassSurface;
