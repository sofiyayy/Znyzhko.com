import React from 'react';

interface BrandLogoProps {
  variant?: 'default' | 'light';
  size?: 'sm' | 'md';
}

/**
 * Оригінальний логотип Znyzhko.com: геолокаційна позначка з символом відсотка всередині.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'default',
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textClass = variant === 'light' ? 'text-white' : 'text-brand-dark';
  const subTextClass = variant === 'light' ? 'text-brand-lime' : 'text-brand-dark/70';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <path
          d="M32 4C18.745 4 8 14.745 8 28c0 15.83 18.886 29.74 22.392 32.164a2.8 2.8 0 0 0 3.216 0C37.114 57.74 56 43.83 56 28 56 14.745 45.255 4 32 4Z"
          fill={variant === 'light' ? '#A8D832' : '#06452F'}
        />
        <circle
          cx="32"
          cy="27"
          r="14.5"
          fill={variant === 'light' ? '#06452F' : '#A8D832'}
        />
        <circle
          cx="27"
          cy="22.5"
          r="2.6"
          fill={variant === 'light' ? '#A8D832' : '#06452F'}
        />
        <circle
          cx="37"
          cy="31.5"
          r="2.6"
          fill={variant === 'light' ? '#A8D832' : '#06452F'}
        />
        <path
          d="M37 22L27 32"
          stroke={variant === 'light' ? '#A8D832' : '#06452F'}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`text-lg font-extrabold tracking-tight ${textClass}`}>
          Znyzhko<span className="text-brand-lime">.com</span>
        </span>
        <span className={`text-[10px] font-medium tracking-wide uppercase mt-0.5 ${subTextClass}`}>
          Знижки поруч
        </span>
      </span>
    </span>
  );
};
