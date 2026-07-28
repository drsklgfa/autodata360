import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';
const variants = cva('inline-flex items-center justify-center rounded-xl font-semibold transition disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-sky-400', { variants: { variant: { primary: 'bg-sky-400 text-slate-950 hover:bg-sky-300 shadow-glow', secondary: 'bg-white/10 text-white hover:bg-white/15 border border-white/10', ghost: 'text-slate-300 hover:bg-white/10' }, size: { md: 'h-12 px-5', sm: 'h-10 px-4', lg: 'h-14 px-7 text-lg' } }, defaultVariants: { variant: 'primary', size: 'md' } });
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof variants> { asChild?: boolean }
export function Button({ className, variant, size, asChild, ...props }: ButtonProps) { const Comp = asChild ? Slot : 'button'; return <Comp className={cn(variants({ variant, size }), className)} {...props} />; }
