import React from 'react';

interface PixelCardProps {
  children: React.ReactNode;
  className?: string;
}

export const PixelCard: React.FC<PixelCardProps> = ({ children, className = '' }) => (
  <div className={`px-panel p-3 sm:p-4 ${className}`}>{children}</div>
);

type ButtonVariant = 'primary' | 'success' | 'gold' | 'danger' | 'neutral' | 'purple';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[#3b5dc9] text-[#f4f4f4]',
  success: 'bg-[#38b764] text-[#0e1019]',
  gold: 'bg-[#ffcd75] text-[#1a1c2c]',
  danger: 'bg-[#b13e53] text-[#f4f4f4]',
  neutral: 'bg-[#3d4666] text-[#f4f4f4]',
  purple: 'bg-[#7d56a8] text-[#f4f4f4]',
};

interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
}

export const PixelButton: React.FC<PixelButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const sizeClass =
    size === 'sm'
      ? 'px-2.5 py-1.5 text-xs min-h-[34px]'
      : size === 'lg'
        ? 'px-5 py-3 text-sm sm:text-base min-h-[48px]'
        : 'px-3.5 py-2 text-xs sm:text-sm min-h-[40px]';

  return (
    <button
      {...props}
      className={`px-btn font-pixel-title inline-flex items-center justify-center gap-1.5 ${VARIANT_CLASSES[variant]} ${sizeClass} ${className}`}
    >
      {children}
    </button>
  );
};

interface PixelBarProps {
  value: number; // 0..100
  color?: string;
  height?: number;
  label?: string;
}

export const PixelBar: React.FC<PixelBarProps> = ({
  value,
  color = '#38b764',
  height = 12,
  label,
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="px-bar-track relative w-full" style={{ height }}>
      <div
        className="px-bar-fill"
        style={{
          width: `${clamped}%`,
          backgroundColor: color,
        }}
      />
      {label && (
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-pixel-num text-white drop-shadow-[0_1px_0_#000]">
          {label}
        </span>
      )}
    </div>
  );
};

interface PixelBadgeProps {
  children: React.ReactNode;
  color?: string;
  className?: string;
}

export const PixelBadge: React.FC<PixelBadgeProps> = ({
  children,
  color = '#41a6f6',
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-bold border-2 border-[#0e1019] text-[#0e1019] ${className}`}
    style={{ backgroundColor: color }}
  >
    {children}
  </span>
);
