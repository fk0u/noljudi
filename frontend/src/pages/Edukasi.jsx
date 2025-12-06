import React from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { BanknotesIcon, HeartIcon, ScaleIcon, LifebuoyIcon } from '@heroicons/react/24/solid';

export default function Edukasi() {
    return (
        <div className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
            <div className="text-center mb-16">
                <h1 className="text-4xl md:text-5xl font-bold mb-6">Kenali Bahayanya</h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                    Judi online bukan sekadar permainan, tapi jebakan sistematis yang merusak finansial, mental, dan kehidupan sosial.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 mb-16">
                <Card hover className="bg-gradient-to-b from-red-900/10 to-transparent border-red-500/20">
                    <div className="w-14 h-14 rounded-2xl bg-red-500/20 flex items-center justify-center mb-6 text-red-500">
                        <BanknotesIcon className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-4">Dampak Finansial</h2>
                    <ul className="space-y-3 text-gray-400">
                        <li className="flex items-start gap-2">
                            <span className="text-red-500 mt-1">•</span> Kebangkrutan dan jeratan hutang (Pinjol)
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-red-500 mt-1">•</span> Kehilangan aset berharga (Rumah, Kendaraan)
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-red-500 mt-1">•</span> Kemiskinan struktural jangka panjang
                        </li>
                    </ul>
                </Card>

                <Card hover className="bg-gradient-to-b from-orange-900/10 to-transparent border-orange-500/20">
                    <div className="w-14 h-14 rounded-2xl bg-orange-500/20 flex items-center justify-center mb-6 text-orange-500">
                        <HeartIcon className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-4">Kesehatan Mental</h2>
                    <ul className="space-y-3 text-gray-400">
                        <li className="flex items-start gap-2">
                            <span className="text-orange-500 mt-1">•</span> Depresi berat dan gangguan kecemasan
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-orange-500 mt-1">•</span> Keinginan untuk bunuh diri meningkat
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-orange-500 mt-1">•</span> Gangguan tidur dan emosi tidak stabil
                        </li>
                    </ul>
                </Card>

                <Card hover className="bg-gradient-to-b from-purple-900/10 to-transparent border-purple-500/20">
                    <div className="w-14 h-14 rounded-2xl bg-purple-500/20 flex items-center justify-center mb-6 text-purple-500">
                        <ScaleIcon className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-4">Konsekuensi Hukum</h2>
                    <ul className="space-y-3 text-gray-400">
                        <li className="flex items-start gap-2">
                            <span className="text-purple-500 mt-1">•</span> Pelanggaran Pasal 303 KUHP
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-purple-500 mt-1">•</span> Pelanggaran UU ITE Pasal 27 Ayat (2)
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-purple-500 mt-1">•</span> Ancaman pidana penjara hingga 6 tahun
                        </li>
                    </ul>
                </Card>
            </div>

            <Card className="bg-gradient-to-r from-blue-900/40 to-slate-900 border-blue-500/30 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 p-4">
                    <div className="p-4 bg-blue-500/20 rounded-full shrink-0">
                        <LifebuoyIcon className="w-12 h-12 text-blue-400" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h2 className="text-2xl font-bold mb-2">Anda Tidak Sendirian</h2>
                        <p className="text-gray-300 mb-6">
                            Jika Anda atau kerabat Anda mengalami kecanduan judi, segera cari bantuan profesional sebelum terlambat.
                            Pemerintah menyediakan layanan pengaduan dan konseling.
                        </p>
                        <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                            <a href="https://aduankonten.id" target="_blank" rel="noreferrer">
                                <Button variant="primary">Lapor AduanKonten.id</Button>
                            </a>
                            <Button variant="secondary">Cari Psikolog Terdekat</Button>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
}
