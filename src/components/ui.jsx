import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

// ---------- Card ----------
export function Card({ children, className = '', hover = false, ...props }) {
  const Comp = hover ? motion.div : 'div';
  return (
    <Comp
      className={cn(
        'rounded-lg border border-brand-border bg-brand-card p-6 noise-texture',
        hover && 'card-glow cursor-pointer transition-colors hover:bg-brand-card-hover',
        className
      )}
      {...(hover ? { whileHover: { y: -2 }, transition: { duration: 0.2 } } : {})}
      {...props}
    >
      {children}
    </Comp>
  );
}

// ---------- Card Title ----------
export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={cn('mb-3 text-sm font-bold tracking-wide text-slate-100', className)}>
      {children}
    </h3>
  );
}

// ---------- Tag / Badge ----------
export function Tag({ children, color = '#00e5ff', className = '' }) {
  return (
    <span
      className={cn('inline-block rounded px-2 py-0.5 text-[10px] font-bold tracking-wider', className)}
      style={{ background: `${color}22`, color }}
    >
      {children}
    </span>
  );
}

// ---------- Stat Box ----------
export function StatBox({ value, label, sublabel, color = '#00e5ff', children, className = '' }) {
  return (
    <div
      className={cn('rounded-lg p-5 text-center', className)}
      style={{ background: `${color}09`, border: `1px solid ${color}33` }}
    >
      <span className="block text-3xl font-extrabold" style={{ color }}>
        {children ?? value}
      </span>
      <span className="mt-1 block text-[11px] uppercase tracking-widest text-slate-400">{label}</span>
      {sublabel && <span className="mt-0.5 block text-[10px] text-slate-500">{sublabel}</span>}
    </div>
  );
}

// ---------- Section wrapper with stagger ----------
export function Section({ children, className = '' }) {
  return (
    <motion.section
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.08 } },
      }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

export function FadeIn({ children, className = '', ...props }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
