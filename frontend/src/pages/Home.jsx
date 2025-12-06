import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheckIcon, GlobeAltIcon, LockClosedIcon, ArrowRightIcon } from '@heroicons/react/24/solid';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useQuery } from '@tanstack/react-query';
import { fetchBlacklistStats } from '../lib/api';

export default function Home() {
    const { data: stats } = useQuery({
        queryKey: ['blacklist-stats'],
        queryFn: fetchBlacklistStats,
        staleTime: 2 * 60 * 1000,
    });

    const lastUpdateText = stats?.last_update ? new Date(stats.last_update).toLocaleString() : 'Memuat...';

    return (
        <div className="relative">
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] animate-blob" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[128px] animate-blob animation-delay-2000" />
            </div>

            {/* Hero Section */}
            <section className="min-h-[80vh] flex flex-col justify-center items-center text-center px-4 pt-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-sm font-medium text-green-400">Database Updated: {lastUpdateText}</span>
                    </div>
                    <h1 className="text-6xl md:text-8xl font-bold mb-6 tracking-tight">
                        Internet Sehat <br />
                        <span className="text-gradient">Tanpa Judi Online</span>
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Lindungi diri dan keluarga dari bahaya perjudian online.
                        Platform komprehensif untuk deteksi, edukasi, dan pemblokiran situs ilegal.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/cek">
                            <Button size="lg" className="w-full sm:w-auto group">
                                Cek Website
                                <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </Link>
                        <Link to="/blacklist">
                            <Button variant="glass" size="lg" className="w-full sm:w-auto">
                                Lihat Blacklist
                            </Button>
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* Features Grid */}
            <section className="py-20 px-4">
                <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
                    <Card hover>
                        <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6 text-primary">
                            <GlobeAltIcon className="w-7 h-7" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">Deteksi Real-time</h3>
                        <p className="text-gray-400">
                            Cek domain mencurigakan secara instan menggunakan database blacklist yang terintegrasi dengan Kominfo dan laporan komunitas.
                        </p>
                    </Card>
                    <Card hover>
                        <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center mb-6 text-secondary">
                            <ShieldCheckIcon className="w-7 h-7" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">Extension Pelindung</h3>
                        <p className="text-gray-400">
                            Pasang browser extension kami untuk memblokir akses ke situs judi secara otomatis. Aman, ringan, dan privasi terjaga.
                        </p>
                    </Card>
                    <Card hover>
                        <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-6 text-accent">
                            <LockClosedIcon className="w-7 h-7" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">Laporan Anonim</h3>
                        <p className="text-gray-400">
                            Temukan situs judi baru? Laporkan secara anonim untuk ditambahkan ke database blacklist nasional.
                        </p>
                    </Card>
                </div>
            </section>
        </div>
    );
}
