import React from 'react';

const Button = ({
  variant = 'primary',
  size = 'lg',
  icon: Icon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses = 'btn';
  
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    outline: 'btn-outline'
  };

  const sizes = {
    sm: '',
    md: '',
    lg: 'btn-lg'
  };

  const classes = [
    baseClasses,
    variants[variant],
    sizes[size],
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      className={classes}
      disabled={disabled}
      {...props}
    >
      {Icon && <Icon size={20} style={{ marginRight: '0.5rem' }} />}
      {children}
    </button>
  );
};

export default Button;