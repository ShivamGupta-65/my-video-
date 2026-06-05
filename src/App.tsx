import React, { useState, useEffect } from 'react';
import { Download, Link2, Music, History, Smartphone, HelpCircle, Film, ArrowRight, ShieldCheck, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import LinkDownloader from './components/LinkDownloader';
import VideoAudioConverter from './components/VideoAudioConverter';
import DownloadHistory from './components/DownloadHistory';
import { DownloadHistoryItem } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'downloader' | 'converter' | 'history'>('downloader');
  const [historyList, setHistoryList] = useState<DownloadHistoryItem[]>([]);

  // Load history on startup
  useEffect(() => {
    try {
      const stored = localStorage.getItem('download_history');
      if (stored) {
        setHistoryList(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to parse history from localStorage:', e);
    }
  }, []);

  // Save history to localStorage
  const saveHistory = (newList: DownloadHistoryItem[]) => {
    setHistoryList(newList);
    localStorage.setItem('download_history', JSON.stringify(newList));
  };

  const handleAddHistory = (item: Omit<DownloadHistoryItem, 'id' | 'downloadedAt'>) => {
    const newItem: DownloadHistoryItem = {
      ...item,
      id: crypto.randomUUID(),
      downloadedAt: new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    saveHistory([newItem, ...historyList]);
  };

  const handleClearItem = (id: string) => {
    const filtered = historyList.filter(item => item.id !== id);
    saveHistory(filtered);
  };

  const handleClearAllHistory = () => {
    saveHistory([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Premium Bento Header */}
      <header className="border-b border-slate-900/60 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
              <Download className="w-5 h-5 font-bold" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-100 flex items-center gap-1.5 font-display">
                <span>स्मार्ट मीडिया डाउनलोडर</span>
                <span className="text-indigo-400 font-bold">•</span>
                <span className="text-slate-400 font-medium text-xs">MediaFlow Pro</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">Fast video downloader & premium local audio engine</p>
            </div>
          </div>

          {/* Bento-style Status indicators */}
          <div className="flex items-center gap-2.5 text-[10px] uppercase tracking-wider font-mono select-none font-semibold text-slate-400">
            <span className="flex items-center gap-1.5 bg-slate-900/80 px-3.5 py-1.5 rounded-full border border-slate-800">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              <span>Offline Converter: Active</span>
            </span>
            <span className="flex items-center gap-1.5 bg-slate-900/80 px-3.5 py-1.5 rounded-full border border-slate-800">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
              <span>API Gateway: Online</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Layout container */}
      <main className="flex-grow max-w-4xl w-full mx-auto px-4 py-8 space-y-8">
        
        {/* Navigation Tabs (Styled as a premium Bento component) */}
        <div className="grid grid-cols-3 gap-1.5 bg-slate-900/50 border border-slate-800/80 p-2 rounded-3xl select-none shadow-xl">
          <button
            id="tab-downloader"
            onClick={() => setActiveTab('downloader')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-2 py-3.5 rounded-2xl text-xs font-semibold tracking-tight transition-all relative cursor-pointer ${
              activeTab === 'downloader'
                ? 'bg-slate-950 text-indigo-400 ring-1 ring-slate-800/80 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950/20'
            }`}
          >
            <Link2 className={`w-4 h-4 shrink-0 transition-transform ${activeTab === 'downloader' ? 'scale-110 text-indigo-400' : ''}`} />
            <span className="text-center">लिंक डाउनलोडर</span>
            {activeTab === 'downloader' && (
              <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-1 bg-indigo-400 rounded-full" />
            )}
          </button>

          <button
            id="tab-converter"
            onClick={() => setActiveTab('converter')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-2 py-3.5 rounded-2xl text-xs font-semibold tracking-tight transition-all relative cursor-pointer ${
              activeTab === 'converter'
                ? 'bg-slate-950 text-indigo-400 ring-1 ring-slate-800/80 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950/20'
            }`}
          >
            <Music className={`w-4 h-4 shrink-0 transition-transform ${activeTab === 'converter' ? 'scale-110 text-indigo-400' : ''}`} />
            <span className="text-center">ऑडियो कनवर्टर</span>
            {activeTab === 'converter' && (
              <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-1 bg-indigo-400 rounded-full" />
            )}
          </button>

          <button
            id="tab-history"
            onClick={() => setActiveTab('history')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-2 py-3.5 rounded-2xl text-xs font-semibold tracking-tight transition-all relative cursor-pointer ${
              activeTab === 'history'
                ? 'bg-slate-950 text-indigo-400 ring-1 ring-slate-800/80 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950/20'
            }`}
          >
            <div className="relative">
              <History className={`w-4 h-4 shrink-0 transition-transform ${activeTab === 'history' ? 'scale-110 text-indigo-400' : ''}`} />
              {historyList.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-500"></span>
                </span>
              )}
            </div>
            <span className="text-center flex items-center gap-1">
              <span>डाउनलोड इतिहास</span>
              {historyList.length > 0 && (
                <span className="bg-slate-950 text-indigo-400 text-[9px] font-mono px-1.5 py-0.5 rounded-full border border-slate-850 font-bold">
                  {historyList.length}
                </span>
              )}
            </span>
            {activeTab === 'history' && (
              <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-1 bg-indigo-400 rounded-full" />
            )}
          </button>
        </div>

        {/* Tab Modules Routing Panels */}
        <div id="active-panel-container">
          <AnimatePresence mode="wait">
            {activeTab === 'downloader' && (
              <motion.div
                key="downloader-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
              >
                <LinkDownloader onAddHistory={handleAddHistory} />
              </motion.div>
            )}

            {activeTab === 'converter' && (
              <motion.div
                key="converter-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
              >
                <VideoAudioConverter />
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="history-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
              >
                <DownloadHistory
                  history={historyList}
                  onClearItem={handleClearItem}
                  onClearAll={handleClearAllHistory}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Responsive Elegant Footer */}
      <footer className="border-t border-slate-900/60 bg-slate-950/30 py-6 mt-12 text-center text-[10px] text-slate-500 select-none space-y-1.5 font-mono">
        <p>स्मार्ट मीडिया डाउनलोडर और कनवर्टर टूलकिट • MediaFlow Bento Pro</p>
        <p className="text-slate-600">Privacy First • Local Conversion Engine • Native Client Sandbox</p>
      </footer>
    </div>
  );
}
