'use client';

import React, { useState } from 'react';
import GlassSurface from './glass-surface';
import StarBorder from './star-border';
import ShinyText from './shiny-text';

interface NavItem {
  label: string;
  href: string;
}

interface GlassPillNavProps {
  items?: NavItem[];
  className?: string;
}

const GlassPillNav: React.FC<GlassPillNavProps> = ({
  items = [
    { label: 'HOME', href: '#' },
    { label: 'ABOUT', href: '#about' },
    { label: 'WORK', href: '#work' },
    { label: 'CONTACT', href: '#contact' }
  ],
  className = ''
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <nav className={`fixed top-8 left-1/2 -translate-x-1/2 z-50 ${className}`}>
      <StarBorder
        as="div"
        color="white"
        speed="4s"
        thickness={2}
        className="rounded-full"
      >
        <GlassSurface
          width="auto"
          height={56}
          borderRadius={28}
          backgroundOpacity={0.1}
          className="px-2"
        >
          <div className="flex items-center gap-1">
            {items.map((item, index) => (
              <a
                key={index}
                href={item.href}
                onClick={() => setActiveIndex(index)}
                className={`
                  relative px-6 py-2 rounded-full text-xs font-bold tracking-wide
                  transition-all duration-300 ease-out
                  ${
                    activeIndex === index
                      ? 'bg-white shadow-lg'
                      : 'hover:bg-white/10'
                  }
                `}
              >
                <ShinyText
                  text={item.label}
                  speed={3}
                  disabled={activeIndex !== index}
                  className={activeIndex === index ? 'text-black' : 'text-white'}
                />
              </a>
            ))}
          </div>
        </GlassSurface>
      </StarBorder>
    </nav>
  );
};

export default GlassPillNav;
