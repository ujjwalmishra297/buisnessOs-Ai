import React from 'react';
import { motion } from 'framer-motion';

export const Card = ({
  children,
  className = '',
  variant = 'glass', // glass | shadow | borderless
  hoverEffect = false,
  onClick,
}) => {
  const baseStyles = 'rounded-xl overflow-hidden p-6 transition-all duration-300';
  
  const variantStyles = {
    glass: 'glass-card border border-white/20 dark:border-white/5',
    shadow: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md shadow-slate-100/50 dark:shadow-none',
    borderless: 'bg-slate-100 dark:bg-slate-900/50 border-none',
  };

  const hoverStyles = hoverEffect && onClick 
    ? 'cursor-pointer hover:shadow-xl hover:-translate-y-1 hover:border-brand-500/30' 
    : hoverEffect 
      ? 'hover:shadow-lg dark:hover:border-slate-700' 
      : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`${baseStyles} ${variantStyles[variant]} ${hoverStyles} ${className}`}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
};

export default Card;
