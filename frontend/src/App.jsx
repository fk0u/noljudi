import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CekSitus from './pages/CekSitus';
import Blacklist from './pages/Blacklist';
import Edukasi from './pages/Edukasi';
import Dashboard from './pages/Dashboard';

const queryClient = new QueryClient();

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <Router>
                <div className="min-h-screen bg-background text-white font-sans selection:bg-primary/30">
                    <Navbar />
                    <main>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/cek" element={<CekSitus />} />
                            <Route path="/blacklist" element={<Blacklist />} />
                            <Route path="/edukasi" element={<Edukasi />} />
                            <Route path="/dashboard" element={<Dashboard />} />
                        </Routes>
                    </main>
                    <Toaster position="top-center" theme="dark" />
                </div>
            </Router>
        </QueryClientProvider>
    );
}

export default App;
