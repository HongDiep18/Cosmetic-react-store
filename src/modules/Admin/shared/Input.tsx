import type React from 'react';

interface InputProps {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  name?: string;
  disabled?: boolean;
}

export default function Input({
  placeholder,
  value = '',
  onChange,
  type = 'text',
  name,
  disabled = false,
}: InputProps) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      name={name}
      disabled={disabled}
      className='w-full px-4 py-2 bg-surface-light border border-border rounded text-foreground placeholder-foreground-muted focus:outline-none focus:border-primary transition-colors'
    />
  );
}
