import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

function Popup() {
    const [stats, setStats] = useState({ lastSync: 'Never', ruleCount: 0, version: '-', lockUntil: null });
    const [syncing, setSyncing] = useState(false);

    const lockActive = stats.lockUntil && new Date(stats.lockUntil) > new Date();

    const refreshStats = () => {
        chrome.runtime.sendMessage({ action: 'get_status' }, (response) => {
            setStats({
                lastSync: response?.lastSync ? new Date(response.lastSync).toLocaleString() : 'Never',
                ruleCount: response?.ruleCount || 0,
                version: response?.version || '-',
                lockUntil: response?.lockUntil,
            });
        });
    };

    useEffect(() => {
        refreshStats();
    }, []);

    const handleSync = () => {
        setSyncing(true);
        chrome.runtime.sendMessage({ action: 'force_sync' }, () => {
            setSyncing(false);
            refreshStats();
        });
    };

    const handleLock = () => {
        chrome.runtime.sendMessage({ action: 'lock_24h' }, () => {
            refreshStats();
        });
    };

    return (
        <div className="popup-shell">
            <div className="header">
                <div className="logo">🛡️</div>
                <div>
                    <div className="title">NolJudi</div>
                    <div className="subtitle">Perisai anti judi untuk kamu</div>
                </div>
                <span className="badge">v{stats.version}</span>
            </div>

            <div className="card status">
                <div className="status-dot" />
                <div>
                    <div className="label">Proteksi Aktif</div>
                    <div className="muted">Terakhir sync: {stats.lastSync}</div>
                </div>
                {lockActive && <div className="pill pill-danger">Lock 24h aktif</div>}
            </div>

            <div className="grid">
                <div className="mini-card">
                    <div className="mini-label">Domain diblokir</div>
                    <div className="mini-value">{stats.ruleCount}</div>
                </div>
                <div className="mini-card">
                    <div className="mini-label">Lock status</div>
                    <div className={`mini-value ${lockActive ? 'text-amber' : ''}`}>{lockActive ? 'Aktif' : 'Nonaktif'}</div>
                </div>
            </div>

            <div className="actions">
                <button className="btn primary" onClick={handleSync} disabled={syncing}>
                    {syncing ? 'Syncing…' : 'Sync blacklist'}
                </button>
                <button className="btn ghost" onClick={handleLock} disabled={lockActive}>
                    {lockActive ? 'Sedang terkunci' : 'Kunci 24 jam'}
                </button>
            </div>

            <a className="link" href="http://localhost:3000/dashboard" target="_blank" rel="noreferrer">
                Buka dashboard
            </a>
        </div>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <Popup />
    </React.StrictMode>,
);
