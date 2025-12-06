import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { MagnifyingGlassIcon, CheckCircleIcon, XCircleIcon, ExclamationTriangleIcon, PlusIcon } from '@heroicons/react/24/solid';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { addBlacklist, checkDomain } from '../lib/api';

export default function CekSitus() {
    const [url, setUrl] = useState('');
    const [result, setResult] = useState(null);

    const checkMutation = useMutation({
        mutationFn: async (domain) => checkDomain(domain),
        onSuccess: (data) => setResult(data),
        onError: () => toast.error('Gagal memeriksa domain'),
    });

    const addMutation = useMutation({
        mutationFn: ({ domain }) => addBlacklist({ domain, source: 'user' }),
        onSuccess: () => toast.success('Domain ditambahkan ke blacklist'),
        onError: () => toast.error('Gagal menambahkan domain'),
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!url) return;
        setResult(null);
        checkMutation.mutate(url);
    };

    const handleAddBlacklist = () => {
        if (!result?.domain) return;
        addMutation.mutate({ domain: result.domain });
    };

    return (
        <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 pt-20">
            <div className="w-full max-w-2xl">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">Cek Keamanan Website</h1>
                    <p className="text-gray-400 text-lg">
                        Analisis domain menggunakan AI dan database blacklist nasional.
                    </p>
                </div>

                <Card className="p-2 mb-12">
                    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
                        <Input
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="Masukkan URL (contoh: zeus88.com)"
                            icon={MagnifyingGlassIcon}
                            className="bg-transparent border-none focus:ring-0"
                        />
                        <Button
                            type="submit"
                            disabled={checkMutation.isPending}
                            className="w-full sm:w-auto min-w-[140px]"
                        >
                            {checkMutation.isPending ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : 'Periksa'}
                        </Button>
                    </form>
                </Card>

                <AnimatePresence mode="wait">
                    {result && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ type: "spring", duration: 0.5 }}
                        >
                            <Card className={result.is_gambling ? "border-red-500/30 bg-red-950/10" : "border-green-500/30 bg-green-950/10"}>
                                <div className="flex flex-col md:flex-row items-center gap-8 p-4">
                                    <div className="shrink-0">
                                        {result.is_gambling ? (
                                            <div className="relative">
                                                <div className="absolute inset-0 bg-red-500 blur-2xl opacity-20 animate-pulse" />
                                                <XCircleIcon className="w-24 h-24 text-red-500 relative z-10" />
                                            </div>
                                        ) : (
                                            <div className="relative">
                                                <div className="absolute inset-0 bg-green-500 blur-2xl opacity-20" />
                                                <CheckCircleIcon className="w-24 h-24 text-green-500 relative z-10" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1 text-center md:text-left">
                                        <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                                            <h2 className={result.is_gambling ? "text-3xl font-bold text-red-400" : "text-3xl font-bold text-green-400"}>
                                                {result.is_gambling ? "BERBAHAYA" : "AMAN"}
                                            </h2>
                                            {result.is_gambling && (
                                                <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold uppercase tracking-wider border border-red-500/20">
                                                    {result.category}
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-xl text-white font-mono mb-4">{result.domain}</p>
                                        <p className="text-xs text-gray-500 mb-4">Reason: {result.reason}</p>

                                        <p className="text-gray-400 leading-relaxed">
                                            {result.is_gambling
                                                ? "Situs ini teridentifikasi dalam database blacklist kami sebagai situs perjudian online. Akses ke situs ini sangat tidak disarankan."
                                                : "Situs ini tidak ditemukan dalam database blacklist kami. Namun, tetap waspada terhadap konten yang mencurigakan."}
                                        </p>

                                        <div className="mt-6 flex flex-col sm:flex-row gap-3">
                                            <Button
                                                variant={result.is_gambling ? 'danger' : 'secondary'}
                                                onClick={handleAddBlacklist}
                                                disabled={addMutation.isPending}
                                            >
                                                {addMutation.isPending ? 'Menyimpan...' : (
                                                    <>
                                                        <PlusIcon className="w-5 h-5" />
                                                        Tambah ke Blacklist
                                                    </>
                                                )}
                                            </Button>
                                        </div>

                                        {result.is_gambling && (
                                            <div className="mt-6 p-4 rounded-xl bg-red-900/20 border border-red-500/20 flex items-start gap-3 text-left">
                                                <ExclamationTriangleIcon className="w-6 h-6 text-red-400 shrink-0" />
                                                <div className="text-sm text-gray-300">
                                                    <span className="font-bold text-red-300">Tindakan Diperlukan:</span> Segera tutup tab ini dan jangan berikan informasi pribadi atau keuangan apapun.
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
