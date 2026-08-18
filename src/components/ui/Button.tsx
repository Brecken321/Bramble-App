import { motion, type HTMLMotionProps } from 'framer-motion';
import { forwardRef, type ReactNode } from 'react';
import { sfx } from '@/audio/sfx';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children' | 'ref'> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  fullWidth?: boolean;
  /** Suppresses the click sound (e.g. for controls that make their own noise). */
  silent?: boolean;
}

/**
 * The Bramble button. A coloured face on a darker lip; pressing compresses the
 * lip so the button physically sinks. Every tap gets audio + haptic feedback.
 */
const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-honey-500 border-honey-700 text-ink hover:bg-honey-400 disabled:bg-surface-3 disabled:border-surface-2 disabled:text-lilac-dim',
  secondary:
    'bg-berry-500 border-berry-600 text-white hover:bg-berry-400 disabled:bg-surface-3 disabled:border-surface-2 disabled:text-lilac-dim',
  success:
    'bg-mint-400 border-mint-600 text-ink hover:bg-mint-300 disabled:bg-surface-3 disabled:border-surface-2 disabled:text-lilac-dim',
  danger:
    'bg-coral-500 border-coral-600 text-white hover:bg-coral-400 disabled:bg-surface-3 disabled:border-surface-2 disabled:text-lilac-dim',
  ghost: 'bg-transparent border-transparent text-lilac hover:text-cream hover:bg-surface-2',
  outline:
    'bg-surface border-surface-3 text-cream hover:bg-surface-2 disabled:text-lilac-dim disabled:border-surface-2',
};

const SIZES: Record<Size, string> = {
  sm: 'px-4 py-2 text-sm rounded-xl',
  md: 'px-6 py-3 text-base rounded-2xl',
  lg: 'px-8 py-4 text-lg rounded-2xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', children, fullWidth, silent, className = '', onClick, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileTap={rest.disabled ? undefined : { scale: 0.96, y: 3 }}
      whileHover={rest.disabled ? undefined : { y: -1 }}
      transition={{ type: 'spring', stiffness: 700, damping: 26 }}
      onClick={(e) => {
        if (!silent && !rest.disabled) sfx.tap();
        onClick?.(e);
      }}
      className={[
        'btn-3d select-none uppercase tracking-wide',
        'disabled:cursor-not-allowed disabled:shadow-none',
        'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-honey-400',
        VARIANTS[variant],
        SIZES[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </motion.button>
  );
});

/** Round icon button — used for exits, audio replay, settings. */
export function IconButton({
  children,
  label,
  onClick,
  className = '',
  disabled,
}: {
  children: ReactNode;
  label: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.88 }}
      whileHover={disabled ? undefined : { scale: 1.08 }}
      transition={{ type: 'spring', stiffness: 600, damping: 20 }}
      onClick={() => {
        if (!disabled) {
          sfx.tap();
          onClick?.();
        }
      }}
      className={[
        'grid h-11 w-11 place-items-center rounded-full text-lilac',
        'hover:bg-surface-2 hover:text-cream disabled:opacity-40',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey-400',
        className,
      ].join(' ')}
    >
      {children}
    </motion.button>
  );
}
