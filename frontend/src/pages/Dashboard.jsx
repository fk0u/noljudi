import React, { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowPathIcon, LockClosedIcon, ShieldCheckIcon, ArrowRightIcon } from '@heroicons/react/24/solid';
import { useMutation, useQuery } from '@tanstack/react-query';
import { fetchBlacklist, fetchBlacklistStats, syncBlacklist } from '../lib/api';
import { toast } from 'sonner';

export default function Dashboard() {
    const [lockUntil, setLockUntil] = useState(() => localStorage.getItem('nj_lock_until'));

    const { data: syncData, refetch: refetchSync, isFetching: syncing, dataUpdatedAt: syncUpdatedAt } = useQuery({
        queryKey: ['sync-blacklist'],
        queryFn: syncBlacklist,
        refetchInterval: 5 * 60 * 1000,
    });

    const { data: statsData } = useQuery({
        queryKey: ['blacklist-stats'],
        queryFn: fetchBlacklistStats,
        staleTime: 2 * 60 * 1000,
    });

    const { data: blacklistData } = useQuery({
        queryKey: ['blacklist-dashboard'],
        queryFn: () => fetchBlacklist({ page: 1 }),
    });

    const chartData = useMemo(() => {
        const count = syncData?.count ?? statsData?.active ?? 0;
        return [
            { name: 'Sen', blocked: Math.round(count * 0.15) },
            { name: 'Sel', blocked: Math.round(count * 0.13) },
            { name: 'Rab', blocked: Math.round(count * 0.12) },
            { name: 'Kam', blocked: Math.round(count * 0.11) },
            { name: 'Jum', blocked: Math.round(count * 0.16) },
            { name: 'Sab', blocked: Math.round(count * 0.17) },
            { name: 'Min', blocked: Math.round(count * 0.16) },
        ];
    }, [syncData, statsData]);

    const lockMutation = useMutation({
        mutationFn: () => {
            const until = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
            localStorage.setItem('nj_lock_until', until);
            setLockUntil(until);
            return until;
        },
        onSuccess: (until) => toast.success('Mode kunci aktif sampai ' + new Date(until).toLocaleString()),
    });

    useEffect(() => {
        const stored = localStorage.getItem('nj_lock_until');
        if (stored) setLockUntil(stored);
    }, []);

    const lockActive = lockUntil && new Date(lockUntil) > new Date();
    const lastSync = syncUpdatedAt
        ? new Date(syncUpdatedAt)
        : (syncData?.generated_at ? new Date(syncData.generated_at) : null);
    const autoSyncLabel = syncing ? 'Sinkronisasi...' : 'Auto sync aktif (5 menit)';
    const totalDomains = syncData?.count ?? statsData?.active ?? 0;
    const versionLabel = syncData?.version ? `v${syncData.version}` : 'Belum sync';

    return (
        <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Dashboard Pengguna</h1>
                    <p className="text-gray-400 flex items-center gap-2 flex-wrap">
                        <span>{autoSyncLabel}</span>
                        {syncData?.hash && (
                            <span className="px-2 py-1 text-xs rounded-full bg-white/5 border border-white/10 text-gray-300 font-mono">
                                hash {syncData.hash.slice(0, 8)}
                            </span>
                        )}
                        {statsData?.last_update && (
                            <span className="text-xs text-gray-500">Update: {new Date(statsData.last_update).toLocaleString()}</span>
                        )}
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="secondary" size="sm" onClick={() => refetchSync()} disabled={syncing}>
                        <ArrowPathIcon className="w-4 h-4 mr-2" />
                        {syncing ? 'Syncing...' : 'Sync Manual'}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card className="relative overflow-hidden">
                    <div className="absolute right-0 top-0 p-4 opacity-10">
                        <ShieldCheckIcon className="w-24 h-24" />
                    </div>
                    <div className="text-gray-400 text-sm font-medium mb-2">Total Situs Diblokir</div>
                    <div className="text-4xl font-bold text-white mb-2">{totalDomains}</div>
                    <div className="text-gray-500 text-sm">{versionLabel}{syncData?.hash ? ` · ${syncData.hash.slice(0, 10)}` : ''}</div>
                    {lastSync && <div className="text-xs text-gray-500 mt-1">Sinkron terakhir: {lastSync.toLocaleString()}</div>}
                </Card>

                <Card className="relative overflow-hidden">
                    <div className="absolute right-0 top-0 p-4 opacity-10">
                        <LockClosedIcon className="w-24 h-24" />
                    </div>
                    <div className="text-gray-400 text-sm font-medium mb-2">Status Lock 24 Jam</div>
                    <div className={`text-3xl font-bold ${lockActive ? 'text-red-400' : 'text-green-400'}`}>
                        {lockActive ? 'TERKUNCI' : 'NON-AKTIF'}
                    </div>
                    <div className="text-gray-500 text-sm">{lockActive ? 'Hingga ' + new Date(lockUntil).toLocaleString() : 'Siap diaktifkan'}</div>
                </Card>

                <Card className="bg-gradient-to-br from-primary/20 to-secondary/20 border-primary/20">
                    <div className="text-gray-300 text-sm font-medium mb-4">Ringkasan Blacklist</div>
                    <div className="flex items-center justify-between mb-3">
                        <span className="font-bold text-xl">Total</span>
                        <span className="text-2xl text-primary font-bold">{statsData?.total ?? blacklistData?.total ?? 0}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-300 mb-2">
                        <span>Aktif</span>
                        <span className="font-semibold">{statsData?.active ?? '-'}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                        <span>Non-aktif</span>
                        <span className="font-semibold">{statsData?.inactive ?? '-'}</span>
                    </div>
                    <p className="text-xs text-gray-400 mb-4">Data realtime dari server NolJudi. Auto-sync berjalan di extension & dashboard.</p>
                    <Button size="sm" className="w-full" onClick={() => toast.info('Sinkronisasi otomatis aktif. Gunakan tombol Sync Manual bila butuh segera.') }>
                        Detail Sinkronisasi
                    </Button>
                </Card>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2">
                    <h3 className="text-lg font-bold mb-6">Aktivitas Pemblokiran (estimasi 7 hari)</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis dataKey="name" stroke="#64748b" axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                                    itemStyle={{ color: '#10b981' }}
                                />
                                <Area type="monotone" dataKey="blocked" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorBlocked)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <div className="space-y-6">
                    <Card>
                        <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer" onClick={() => toast.info('Gunakan halaman Cek untuk melaporkan domain baru')}>
                                <span className="text-sm">Laporkan Domain Baru</span>
                                <ArrowRightIcon className="w-4 h-4 text-gray-400" />
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer" onClick={() => toast.info('Hubungi admin untuk whitelist domain.') }>
                                <span className="text-sm">Whitelist Domain</span>
                                <ArrowRightIcon className="w-4 h-4 text-gray-400" />
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer" onClick={() => toast.info('Gunakan tombol export di halaman blacklist.') }>
                                <span className="text-sm">Export Laporan CSV</span>
                                <ArrowRightIcon className="w-4 h-4 text-gray-400" />
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-red-900/10 border-red-500/20">
                        <h3 className="text-lg font-bold text-red-400 mb-2">Panic Button</h3>
                        <p className="text-xs text-gray-400 mb-4">Kunci browser selama 24 jam. Tidak bisa dibatalkan.</p>
                        <Button variant="danger" className="w-full" onClick={() => lockMutation.mutate()} disabled={lockActive}>
                            {lockActive ? 'Sudah Dikunci' : 'Kunci 24 Jam'}
                        </Button>
                    </Card>
                </div>
            </div>
        </div>
    );
}
