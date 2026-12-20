import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'default' | 'sm' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  active?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-white hover:bg-accent-hover border border-transparent disabled:opacity-50 disabled:hover:bg-accent',
  secondary:
    'bg-surface text-ink border border-line hover:bg-[#F7F9FB] hover:border-[#CDD4DF] disabled:opacity-50 disabled:hover:bg-surface',
  ghost:
    'bg-transparent text-ink-muted border border-transparent hover:bg-[#EBEEF3] hover:text-ink disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink-muted',
  danger:
    'bg-danger-soft text-danger border border-transparent hover:bg-[#F6D7D5] disabled:opacity-50',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: 'h-9 px-3.5 text-sm font-medium gap-2',
  sm: 'h-8 px-3 text-[13px] font-medium gap-1.5',
  icon: 'h-8 w-8 p-0 justify-center',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'default',
    active = false,
    className = '',
    type = 'button',
    children,
    ...rest
  },
  ref
) {
  const variantClasses =
    variant === 'ghost' && active
      ? 'bg-accent-soft text-accent border border-transparent hover:bg-accent-soft hover:text-accent disabled:opacity-50'
      : VARIANT_CLASSES[variant];

  return (
    <button
      ref={ref}
      type={type}
      className={[
        'inline-flex items-center rounded-[6px] whitespace-nowrap shrink-0 select-none cursor-pointer transition-colors duration-150 disabled:cursor-not-allowed',
        variantClasses,
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
});
