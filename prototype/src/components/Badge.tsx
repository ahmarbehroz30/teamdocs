import type { Role } from '../lib/types';

export interface BadgeProps {
  role: Role;
  label?: string;
  className?: string;
}

const ROLE_STYLES: Record<Role, { className: string; defaultLabel: string }> = {
  owner: {
    className: 'bg-[#EBEEF3] text-[#3F4A5C]',
    defaultLabel: 'Owner',
  },
  editor: {
    className: 'bg-accent-soft text-accent',
    defaultLabel: 'Can edit',
  },
  viewer: {
    className: 'bg-warn-soft text-warn',
    defaultLabel: 'View only',
  },
};

export function Badge({ role, label, className = '' }: BadgeProps) {
  const config = ROLE_STYLES[role];

  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium leading-4 whitespace-nowrap shrink-0',
        config.className,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {label ?? config.defaultLabel}
    </span>
  );
}
