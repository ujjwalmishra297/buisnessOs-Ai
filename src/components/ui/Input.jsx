import React from 'react';

export const Input = React.forwardRef(
  (
    {
      label,
      type = 'text',
      error,
      className = '',
      icon: Icon,
      helperText,
      ...props
    },
    ref
  ) => {
    return (
      <div className={`flex flex-col space-y-1.5 w-full ${className}`}>
        {label && (
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {Icon && (
            <div className="absolute left-3 text-slate-400 dark:text-slate-500 pointer-events-none">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <input
            ref={ref}
            type={type}
            className={`w-full rounded-lg text-sm bg-white/50 dark:bg-slate-950/40 border transition-all duration-200 outline-none
              ${Icon ? 'pl-9' : 'pl-3.5'} pr-3.5 py-2
              ${
                error
                  ? 'border-accent-rose focus:ring-2 focus:ring-accent-rose/20'
                  : 'border-slate-200 dark:border-slate-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              }
              text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500`}
            {...props}
          />
        </div>
        {error && (
          <span className="text-xs font-medium text-accent-rose animate-pulse-subtle">
            {error.message || error}
          </span>
        )}
        {!error && helperText && (
          <span className="text-xs text-slate-400 dark:text-slate-500">{helperText}</span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
