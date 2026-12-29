import { Link } from 'react-router-dom';

const BASE =
  'inline-flex select-none items-center justify-center gap-2 rounded-lg font-medium transition duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-55';

const VARIANTS = {
  primary: 'bg-accent text-surface hover:bg-accent-dark',
  secondary: 'border border-line-strong bg-surface text-ink hover:border-ink/50 hover:bg-paper',
  ghost: 'text-ink hover:bg-paper-deep',
  'on-dark': 'border border-paper/25 text-paper hover:border-paper/60 hover:bg-paper/10',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
};

export function buttonStyles({ variant = 'primary', size = 'md', className = '' } = {}) {
  const variantClasses = VARIANTS[variant] ?? VARIANTS.primary;
  const sizeClasses = SIZES[size] ?? SIZES.md;
  return [BASE, variantClasses, sizeClasses, className].filter(Boolean).join(' ');
}

export function Button({ type = 'button', variant, size, className, ...props }) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />;
}

export function ButtonLink({ to, href, variant, size, className, children, ...props }) {
  const classes = buttonStyles({ variant, size, className });

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  const external = typeof href === 'string' && /^https?:\/\//.test(href);

  return (
    <a
      href={href}
      className={classes}
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      {...props}
    >
      {children}
    </a>
  );
}
