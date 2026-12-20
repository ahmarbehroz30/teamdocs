import { getAvatarPalette, getInitials } from '../lib/utils';

export interface AvatarProps {
  userId: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-8 w-8 text-xs',
  lg: 'h-10 w-10 text-sm',
};

export function Avatar({ userId, name, size = 'sm', className = '' }: AvatarProps) {
  const palette = getAvatarPalette(userId);
  const initials = getInitials(name);

  return (
    <span
      aria-hidden="true"
      className={[
        'inline-flex items-center justify-center rounded-full font-semibold shrink-0 select-none',
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ backgroundColor: palette.bg, color: palette.fg }}
    >
      {initials}
    </span>
  );
}
