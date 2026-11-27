import React from 'react';

interface BrandMarkProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ variant = 'dark', size = 'md' }) => {
  const boxSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const strokeColor = variant === 'dark' ? '#C6A25A' : '#0A1529';
  const bgClass =
    variant === 'dark'
      ? 'bg-[#10203D] border border-[#C6A25A]/45'
      : 'bg-[#FAF8F3] border border-[#0A1529]/15';

  return (
    <div
      className={`${boxSize} ${bgClass} rounded-md flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 28 28" className="w-5 h-5" fill="none">
        <rect x="3.5" y="3.5" width="21" height="21" rx="2" stroke={strokeColor} strokeWidth="1.5" />
        <path
          d="M9.5 10.5C9.5 9.4 10.4 8.5 11.5 8.5H16.5C17.6 8.5 18.5 9.4 18.5 10.5C18.5 11.6 17.6 12.5 16.5 12.5H11.5C10.4 12.5 9.5 13.4 9.5 14.5V17.5C9.5 18.6 10.4 19.5 11.5 19.5H16.5C17.6 19.5 18.5 18.6 18.5 17.5"
          stroke={strokeColor}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
