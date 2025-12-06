import React from 'react';
import { twMerge } from 'tailwind-merge';

export function Input({ className, icon: Icon, ...props }) {
    return (
        <div className="relative group">
            {Icon && (
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors">
                    <Icon className="w-5 h-5" />
                </div>
            )}
            <input
                className={twMerge(
                    'w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 px-4 text-white placeholder:text-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all duration-300',
                    Icon && 'pl-12',
                    className
                )}
                {...props}
            />
            {/* Glow effect */}
            <div className="absolute inset-0 rounded-xl bg-primary/20 blur-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 -z-10" />
        </div>
    );
}
