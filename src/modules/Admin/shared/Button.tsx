import type React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}

export default function Button({
  children,
  variant = 'primary',
  onClick,
  className = '',
  disabled = false,
}: ButtonProps) {
  const baseStyles = 'px-6 py-2 rounded font-medium transition-colors';

  const variants = {
    primary: 'bg-primary text-background hover:bg-primary-dark',
    secondary: 'bg-surface-light text-foreground border border-border hover:bg-border',
    danger: 'bg-danger text-background hover:bg-red-600',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
