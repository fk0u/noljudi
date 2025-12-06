import React, { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
    createColumnHelper,
    flexRender,
    getCoreRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { MagnifyingGlassIcon, ArrowDownTrayIcon } from '@heroicons/react/24/solid';
import { fetchBlacklist, exportBlacklist, fetchBlacklistStats } from '../lib/api';
import { toast } from 'sonner';

const columnHelper = createColumnHelper();

const columns = [
    columnHelper.accessor('domain', {
        header: 'Domain',
        cell: info => <span className="font-mono text-primary font-medium">{info.getValue()}</span>,
    }),
    columnHelper.accessor('category', {
        header: 'Kategori',
        cell: info => (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300 uppercase border border-slate-700">
                {info.getValue()}
            </span>
        ),
    }),
    columnHelper.accessor('source', {
        header: 'Sumber',
        cell: info => <span className="text-gray-400">{info.getValue()}</span>,
    }),
    columnHelper.accessor('created_at', {
        header: 'Tanggal',
        cell: info => <span className="text-gray-400">{new Date(info.getValue()).toLocaleDateString()}</span>,
    }),
];

export default function Blacklist() {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');

    const { data: stats } = useQuery({
        queryKey: ['blacklist-stats'],
        queryFn: fetchBlacklistStats,
        staleTime: 2 * 60 * 1000,
    });

    const { data, isLoading, isFetching } = useQuery({
        queryKey: ['blacklist', page, search, category],
        queryFn: () => fetchBlacklist({ page, search, category }),
        keepPreviousData: true,
    });

    const exportMutation = useMutation({
        mutationFn: () => exportBlacklist({ search, category }),
        onSuccess: (blob) => {
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'blacklist.csv');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        },
        onError: () => toast.error('Gagal mengunduh CSV'),
    });

    const rows = useMemo(() => data?.data ?? [], [data]);

    const table = useReactTable({
        data: rows,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    const totalPages = data?.last_page ?? 1;

    return (
        <div className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Database Blacklist</h1>
                    <p className="text-gray-400 flex flex-wrap gap-2 items-center">
                        <span>Daftar lengkap situs yang terindikasi konten perjudian.</span>
                        {stats?.last_update && (
                            <span className="text-xs px-2 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300">
                                Update: {new Date(stats.last_update).toLocaleString()}
                            </span>
                        )}
                        {stats?.active !== undefined && (
                            <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary border border-primary/30">
                                Aktif: {stats.active}
                            </span>
                        )}
                    </p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <Input
                            value={search}
                            onChange={e => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Cari domain..."
                            icon={MagnifyingGlassIcon}
                            className="w-full"
                        />
                    </div>
                    <select
                        value={category}
                        onChange={(e) => {
                            setCategory(e.target.value);
                            setPage(1);
                        }}
                        className="bg-slate-900 text-gray-200 border border-slate-700 rounded-xl px-4"
                    >
                        <option value="">Semua</option>
                        <option value="slot">Slot</option>
                        <option value="poker">Poker</option>
                        <option value="gaple">Gaple</option>
                        <option value="togel">Togel</option>
                        <option value="sportsbook">Sportsbook</option>
                        <option value="other">Lainnya</option>
                    </select>
                    <Button
                        variant="secondary"
                        className="px-4"
                        onClick={() => exportMutation.mutate()}
                        disabled={exportMutation.isPending}
                    >
                        {exportMutation.isPending ? '...' : <ArrowDownTrayIcon className="w-5 h-5" />}
                    </Button>
                </div>
            </div>

            <Card className="p-0 overflow-hidden border-slate-800 bg-slate-900/50">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-950/50 text-gray-400 uppercase text-xs tracking-wider border-b border-slate-800">
                            {table.getHeaderGroups().map(headerGroup => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map(header => (
                                        <th key={header.id} className="px-6 py-4 font-semibold">
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={columns.length} className="px-6 py-6 text-center text-gray-500">Memuat data...</td>
                                </tr>
                            ) : rows.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length} className="px-6 py-6 text-center text-gray-500">Tidak ada data</td>
                                </tr>
                            ) : (
                                table.getRowModel().rows.map(row => (
                                    <tr key={row.id} className="hover:bg-white/5 transition-colors">
                                        {row.getVisibleCells().map(cell => (
                                            <td key={cell.id} className="px-6 py-4 text-sm">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 border-t border-slate-800 flex justify-between items-center text-gray-400 text-sm">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1 || isFetching}
                    >
                        Previous
                    </Button>
                    <span>
                        Page <span className="text-white font-bold">{page}</span> of {totalPages}
                    </span>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page >= totalPages || isFetching}
                    >
                        Next
                    </Button>
                </div>
            </Card>
        </div>
    );
}
