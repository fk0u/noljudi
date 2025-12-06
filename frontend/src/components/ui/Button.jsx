import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Button({ className, variant = 'primary', size = 'md', children, ...props }) {
    const variants = {
        primary: 'bg-gradient-to-r from-primary to-emerald-600 text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40',
        secondary: 'bg-slate-800 text-white border border-slate-700 hover:bg-slate-700',
        danger: 'bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-lg shadow-red-500/20 hover:shadow-red-500/40',
        ghost: 'bg-transparent hover:bg-white/5 text-gray-300 hover:text-white',
        glass: 'glass text-white hover:bg-white/10',
    };

    const sizes = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-6 py-3 font-medium',
        lg: 'px-8 py-4 text-lg font-bold',
    };

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={twMerge(
                'rounded-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed',
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        >
            {children}
        </motion.button>
    );
}
