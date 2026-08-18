import { motion } from 'framer-motion';

/**
 * The Bramble wordmark. Original type treatment — a rounded display face with a
 * berry cluster replacing the dot on the "i"-less name, plus a thorn flourish.
 */
export function Wordmark({ className = '', size = 'lg' }: { className?: string; size?: 'sm' | 'lg' }) {
  const text = size === 'lg' ? 'text-5xl' : 'text-2xl';

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <motion.svg
        width={size === 'lg' ? 40 : 24}
        height={size === 'lg' ? 40 : 24}
        viewBox="0 0 24 24"
        aria-hidden="true"
        initial={{ rotate: -12, scale: 0.8 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 16 }}
      >
        <circle cx="9" cy="14" r="4.6" fill="#ff4f88" />
        <circle cx="15" cy="14" r="4.6" fill="#e42c68" />
        <circle cx="12" cy="9.5" r="4.6" fill="#ff7ea8" />
        <circle cx="10.4" cy="8.2" r="1.5" fill="#fff" opacity="0.55" />
        <path d="M12 5.4c0-1.6 1.2-2.9 2.8-3.1-.2 1.7-1.3 2.9-2.8 3.1z" fill="#4fe0b5" />
      </motion.svg>

      <span
        className={`font-display font-extrabold leading-none tracking-tight ${text}`}
        style={{
          background: 'linear-gradient(100deg, #ffcb6e, #ff7ea8 55%, #a37cf5)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }}
      >
        Bramble
      </span>
    </div>
  );
}
