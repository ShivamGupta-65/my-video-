import React from 'react';
import { History, Trash2, Calendar, Film, Music, ExternalLink, HelpCircle } from 'lucide-react';
import { DownloadHistoryItem } from '../types';
import { getPlatformLabel } from '../utils';

interface DownloadHistoryProps {
  history: DownloadHistoryItem[];
  onClearItem: (id: string) => void;
  onClearAll: () => void;
}

export default function DownloadHistory({ history, onClearItem, onClearAll }: DownloadHistoryProps) {
  
  // Helper to resolve site icons / style indicators
  const getBadgeStyle = (platform: DownloadHistoryItem['platform']) => {
    switch (platform) {
      case 'youtube': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'instagram': return 'bg-pink-500/10 text-pink-400 border-pink-500/10';
      case 'tiktok': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'facebook': return 'bg-blue-650/10 text-blue-450 border-blue-500/20';
      case 'twitter': return 'bg-neutral-800 text-neutral-300 border-neutral-700';
      case 'reddit': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'pinterest': return 'bg-red-600/10 text-red-500 border-red-500/20';
      default: return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    }
  };

  return (
    <div id="download-history-panel" className="space-y-6">
      
      {/* Intro details */}
      <div className="bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 md:p-8 border border-slate-900/60 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-100 flex items-center gap-2.5 font-display">
            <History className="w-5 h-5 text-indigo-400" />
            डाउनलोड रिकॉर्ड इतिहास / Download History Log
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            आपके द्वारा हाल ही में डाउनलोड किए गए लिंक की सूची। यह रिकॉर्ड सुरक्षित रूप से केवल आपके डिवाइस पर सेव है। (Strictly offline storage)
          </p>
        </div>
        
        {history.length > 0 && (
          <button
            id="clear-all-history-btn"
            onClick={onClearAll}
            className="bg-red-950/40 hover:bg-red-950 text-red-400 border border-red-900/30 text-xs px-4 py-2.5 rounded-2xl transition-all font-bold shrink-0 flex items-center gap-1.5 cursor-pointer md:self-center"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>इतिहास मिटाएं (Clear All)</span>
          </button>
        )}
      </div>

      {/* History Items list container */}
      {history.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-800/65 rounded-3xl p-10 md:p-12 text-center space-y-3.5 shadow-xl">
          <div className="mx-auto w-12 h-12 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center text-slate-650">
            <History className="w-6 h-6 animate-pulse text-indigo-400" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-300">कोई डाउनलोड इतिहास नहीं मिला (No downloads recorded yet)</p>
            <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm mx-auto font-medium">
              ऊपर 'Link Downloader' टैब का उपयोग करके सोशल साइट्स के वीडियो डाउनलोड करें और वे यहाँ दीखेंगे!
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900/45 border border-slate-800/60 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:bg-slate-900/70 shadow-lg"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className={`p-2.5 rounded-xl border ${item.format === 'video' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/15' : 'bg-amber-500/10 text-amber-500 border-amber-500/15'} flex-shrink-0 mt-0.5`}>
                  {item.format === 'video' ? <Film className="w-4 h-4" /> : <Music className="w-4 h-4" />}
                </div>
                
                <div className="min-w-0 space-y-1.5 flex-1">
                  <p className="text-xs font-bold text-slate-200 truncate leading-snug">{item.title}</p>
                  
                  <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-400 select-none">
                    <span className={`px-2 py-0.5 rounded border text-[9px] font-bold ${getBadgeStyle(item.platform)} uppercase`}>
                      {getPlatformLabel(item.platform)}
                    </span>
                    <span>•</span>
                    <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-855 text-[9px] font-mono font-bold text-slate-350">
                      {item.quality}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-medium text-slate-500">
                      <Calendar className="w-3 h-3" />
                      <span>{item.downloadedAt}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action buttons (Redownload / Delete status) */}
              <div className="flex items-center gap-2 border-t border-slate-800/30 md:border-t-0 pt-3 md:pt-0 shrink-0">
                <a
                  href={item.downloadUrl}
                  target="_blank"
                  className="flex-1 md:flex-initial bg-slate-950 hover:bg-slate-850 hover:text-indigo-400 text-slate-300 text-[10px] font-bold px-3.5 py-2.5 rounded-xl border border-slate-855 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  title="Source Download Link"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Download Again</span>
                </a>
                
                <button
                  onClick={() => onClearItem(item.id)}
                  className="h-9 w-9 flex items-center justify-center bg-slate-950 border border-slate-855 hover:bg-red-950/60 hover:text-red-400 text-slate-500 rounded-xl transition-colors shrink-0 cursor-pointer"
                  title="Delete record from history"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Helpful Hint banner */}
      <div className="bg-slate-900/40 rounded-3xl p-6 border border-slate-900/60 flex items-start gap-4 text-slate-400 leading-relaxed shadow-md animate-fade-in">
        <HelpCircle className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-xs font-bold text-slate-205">फ़ाइल कहाँ सेव होती है? (Where are files saved?)</p>
          <p className="text-[11px] leading-relaxed text-slate-400">
            जब आप डाउनलोड बटन दबाते हैं, आपका डिवाइस वीडियो/ऑडियो फाइल को सीधे आपके फ़ोन के <b>'Downloads' फोल्डर (Android)</b> या <b>'Files App' (iOS)</b> में सीधे सहेजता है।
          </p>
        </div>
      </div>
    </div>
  );
}
