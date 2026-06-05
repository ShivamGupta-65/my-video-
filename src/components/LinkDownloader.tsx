import React, { useState, useEffect } from 'react';
import { Download, Link2, AlertTriangle, CheckCircle2, RotateCcw, Clipboard, HelpCircle, Film, Music, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { detectPlatform, getPlatformLabel } from '../utils';
import { DownloadHistoryItem, VideoResolution, AudioFormat } from '../types';

interface LinkDownloaderProps {
  onAddHistory: (item: Omit<DownloadHistoryItem, 'id' | 'downloadedAt'>) => void;
}

export default function LinkDownloader({ onAddHistory }: LinkDownloaderProps) {
  const [url, setUrl] = useState('');
  const [platform, setPlatform] = useState<DownloadHistoryItem['platform']>('general');
  const [format, setFormat] = useState<'video' | 'audio'>('video');
  const [resolution, setResolution] = useState<VideoResolution>('720');
  const [audioFormat, setAudioFormat] = useState<AudioFormat>('mp3');
  const [audioBitrate, setAudioBitrate] = useState<'128' | '192' | '256' | '320'>('128');

  // Request & Response States
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any | null>(null);

  // Platform styling helper
  useEffect(() => {
    setPlatform(detectPlatform(url));
  }, [url]);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim().startsWith('http')) {
        setUrl(text.trim());
      }
    } catch (err) {
      // Fallback if browser blocks clipboard access
      console.warn('Clipboard permission denied.');
    }
  };

  const handleDownloadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setSuccessData(null);
    setStatusText('लाइक का डेटा चेक किया जा रहा है... (Fetching platform metadata...)');

    try {
      const payload = {
        url: url.trim(),
        videoQuality: resolution,
        isAudioOnly: format === 'audio',
        audioFormat: audioFormat,
        audioBitrate: audioBitrate,
      };

      const res = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.error || 'कोबाल्ट डाउनलोडर इस यूआरएल को डाउनलोड नहीं कर सका।');
      }

      const mediaData = result.data;
      setSuccessData(mediaData);
      setStatusText('डाउनलोड लिंक सफलतापूर्वक तैयार हो गई है! (Download links generated successfully!)');

      // If it's a pure redirect/stream url, let's open or trigger a download
      if ((mediaData.status === 'redirect' || mediaData.status === 'stream' || mediaData.status === 'success') && mediaData.url) {
        
        // Add to history
        onAddHistory({
          url: url.trim(),
          title: mediaData.filename || mediaData.text || `${getPlatformLabel(platform)} Download`,
          platform: platform,
          quality: format === 'video' ? `${resolution}p` : `${audioFormat.toUpperCase()} (${audioBitrate}kbps)`,
          format: format,
          downloadUrl: mediaData.url,
        });

        // Trigger direct browser download
        const link = document.createElement('a');
        link.href = mediaData.url;
        link.setAttribute('download', mediaData.filename || 'download');
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'डाउनलोड प्रक्रिया में त्रुटि (Error generating download link). Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to get platform brand colors/themes
  const getPlatformColors = (plat: DownloadHistoryItem['platform']) => {
    switch (plat) {
      case 'youtube': return { bg: 'bg-red-500/10 text-red-400 border-red-500/25', text: 'text-red-500', name: 'YouTube' };
      case 'instagram': return { bg: 'bg-pink-500/10 text-pink-400 border-pink-500/25', text: 'text-pink-500', name: 'Instagram' };
      case 'tiktok': return { bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/25', text: 'text-cyan-400', name: 'TikTok' };
      case 'twitter': return { bg: 'bg-neutral-800 text-neutral-200 border-neutral-700', text: 'text-white', name: 'Twitter / X' };
      case 'reddit': return { bg: 'bg-orange-600/10 text-orange-400 border-orange-500/25', text: 'text-orange-500', name: 'Reddit' };
      case 'pinterest': return { bg: 'bg-red-600/10 text-red-500 border-red-500/25', text: 'text-red-600', name: 'Pinterest' };
      case 'facebook': return { bg: 'bg-blue-600/10 text-blue-400 border-blue-500/25', text: 'text-blue-500', name: 'Facebook' };
      default: return { bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25', text: 'text-indigo-400', name: 'Universal Downloader' };
    }
  };

  const platInfo = getPlatformColors(platform);

  return (
    <div id="link-downloader" className="space-y-6">
      {/* Intro Header */}
      <div className="bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 md:p-8 border border-slate-900/60 shadow-xl">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2.5 font-display">
          <Link2 className="w-5 h-5 text-indigo-400" />
          <span>मल्टी-वेबसाइट वीडियो डाउनलोडर / Downloader</span>
        </h2>
        <p className="text-xs text-slate-450 mt-2 leading-relaxed">
          YouTube, Instagram, TikTok, Facebook, Twitter, Reddit, Pinterest और अन्य साइट्स के वीडियो लिंक को यहाँ पेस्ट करें और विभिन्न क्वालिटी तथा फ़ॉर्मेट में डाउनलोड करें।
        </p>
      </div>

      {/* Downloader Form Card */}
      <div className="bg-slate-900/55 border border-slate-800/80 rounded-3xl shadow-xl overflow-hidden">
        <form onSubmit={handleDownloadSubmit} className="p-6 md:p-8 space-y-6">
          
          {/* Link Paste Area */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-400 tracking-wider uppercase font-mono">
              पेस्ट वीडियो लिंक / Paste Video Link:
            </label>
            <div className="relative flex rounded-2xl border border-slate-800 bg-slate-950 focus-within:border-indigo-500 transition-all duration-250 ring-indigo-500/10 focus-within:ring-4">
              <span className="flex items-center pl-4 text-slate-500">
                <Link2 className="w-5 h-5" />
              </span>
              <input
                id="video-url-input"
                type="url"
                required
                placeholder="https://www.youtube.com/watch?v=... or Instagram reels, TikTok Link..."
                className="w-full bg-transparent px-4 py-4 text-xs sm:text-sm text-slate-200 placeholder-slate-500 outline-none"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <button
                id="paste-clipboard-btn"
                type="button"
                onClick={handlePaste}
                className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-350 text-xs font-semibold px-4 m-2 rounded-xl transition-all border border-slate-800 cursor-pointer"
                title="Paste from clipboard"
              >
                <Clipboard className="w-3.5 h-3.5 text-indigo-400" />
                <span>Paste</span>
              </button>
            </div>

            {/* Smart Platform Name Recognition Indicator */}
            {url.trim() && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${platInfo.bg} mt-2 font-medium`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
                <span>Detected: <strong>{platInfo.name}</strong> video link detected</span>
              </motion.div>
            )}
          </div>

          <div id="format-options-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-800/80">
            {/* Format Selection Tube (Video or Audio) */}
            <div className="space-y-3">
              <span className="block text-xs font-bold text-slate-400 tracking-wider uppercase font-mono">
                डाउनलोड फ़ॉर्मेट / Download Format:
              </span>
              <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-850">
                <button
                  id="format-video-toggle"
                  type="button"
                  onClick={() => setFormat('video')}
                  className={`flex items-center justify-center gap-2 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    format === 'video'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/15'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Film className="w-4 h-4" />
                  <span>वीडियो फ़ाइल (MP4)</span>
                </button>
                <button
                  id="format-audio-toggle"
                  type="button"
                  onClick={() => setFormat('audio')}
                  className={`flex items-center justify-center gap-2 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    format === 'audio'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/15'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Music className="w-4 h-4" />
                  <span>सिर्फ ऑडियो (MP3/WAV)</span>
                </button>
              </div>
            </div>

            {/* Quality Selectors */}
            <div className="space-y-3">
              {format === 'video' ? (
                <>
                  <label htmlFor="video-quality-select" className="block text-xs font-bold text-slate-400 tracking-wider uppercase font-mono">
                    वीडियो क्वालिटी / Video Quality:
                  </label>
                  <select
                    id="video-quality-select"
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value as VideoResolution)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-2xl px-4 py-3.5 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
                  >
                    <option value="1080">1080p - Full HD (हाई क्वालिटी)</option>
                    <option value="720">720p - HD (स्टैंडर्ड - Default)</option>
                    <option value="480">480p - Medium (कम डेटा खर्च)</option>
                    <option value="360">360p - Low (कमजोर नेटवर्क के लिए)</option>
                    <option value="240">240p - Very Low</option>
                    <option value="144">144p - Lowest</option>
                    <option value="max">Max Quality (बेस्ट क्वालिटी उपलब्ध)</option>
                  </select>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label id="audio-format-lbl" className="block text-xs font-bold text-slate-400 tracking-wider uppercase font-mono mb-2">
                      Extension:
                    </label>
                    <select
                      id="audio-format-select"
                      value={audioFormat}
                      onChange={(e) => setAudioFormat(e.target.value as AudioFormat)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-2xl px-3.5 py-3.5 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer transition-all"
                    >
                      <option value="mp3">MP3 (.mp3)</option>
                      <option value="wav">WAV (.wav)</option>
                      <option value="ogg">OGG (.ogg)</option>
                      <option value="opus">Opus (.opus)</option>
                      <option value="best">Best Quality</option>
                    </select>
                  </div>
                  <div>
                    <label id="audio-bitrate-lbl" className="block text-xs font-bold text-slate-400 tracking-wider uppercase font-mono mb-2">
                      Speed Bitrate:
                    </label>
                    <select
                      id="audio-bitrate-select"
                      value={audioBitrate}
                      onChange={(e) => setAudioBitrate(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-2xl px-3.5 py-3.5 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer transition-all"
                    >
                      <option value="320">320 kbps (High Fidelity)</option>
                      <option value="256">256 kbps (Excellent)</option>
                      <option value="192">192 kbps (Medium)</option>
                      <option value="128">128 kbps (Standard)</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Trigger Button */}
          <div className="pt-2">
            <button
              id="submit-download-btn"
              type="submit"
              disabled={loading || !url.trim()}
              className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 text-white disabled:opacity-40 disabled:cursor-not-allowed py-4 px-6 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-600/20 cursor-pointer transition-all duration-200 transform active:scale-[0.99]"
            >
              <Download className={`w-4 h-4 ${loading ? 'animate-bounce' : ''}`} />
              {loading ? (
                <span>प्रोसेस किया जा रहा है... (Resolving elements...)</span>
              ) : (
                <span>डाउनलोड लिंक हासिल करें (Fetch & Download Video / Audio)</span>
              )}
            </button>
          </div>
        </form>

        {/* Loading / Status Output Area */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-slate-950 px-6 py-5 border-t border-slate-800 flex items-center gap-4.5"
            >
              <div className="h-9 w-9 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
              <div className="space-y-1">
                <p className="text-xs text-indigo-400 font-semibold">{statusText}</p>
                <p className="text-[10px] text-slate-500 leading-none">दिए गए सोशल यूआरएल को कोबाल्ट एपीआई सर्वर पर एनालिसिस किया जा रहा है...</p>
              </div>
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-red-950/20 p-5 border-t border-red-900/30 flex items-start gap-3.5 text-red-300"
            >
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-bold font-display text-red-400">डाउनलोडर त्रुटि (Error):</p>
                <p className="text-xs font-mono bg-slate-950/60 p-2.5 rounded-xl border border-red-900/20 leading-relaxed max-w-full overflow-x-auto whitespace-pre-wrap">{error}</p>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">कोशिश करें: URL सही है? कुछ यूट्यूब या इंस्टाग्राम रील्स प्राइवेट तो नहीं हैं? या दोबारा डाउनलोड बटन दबाएं।</p>
              </div>
            </motion.div>
          )}

          {successData && (
            <motion.div
              id="success-download-card"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-indigo-950/10 p-5 md:p-6 border-t border-indigo-900/20 space-y-4"
            >
              <div className="flex items-center gap-3 text-indigo-300">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                <span className="text-xs font-bold font-display">सफलता! वीडियो सफलतापूर्वक प्रोसेस हुआ (Process Successful!)</span>
              </div>

              {/* Cobalt API Mode: Picker Rendering for Slide carousels, Multi post */}
              {successData.status === 'picker' && successData.picker && (
                <div className="space-y-3">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                    <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                      हमने इस पोस्ट में {successData.picker.length} अलग-अलग मीडिया आइटम पाए हैं। कृपया जिसे डाउनलोड करना चाहते हैं उसपर क्लिक करें:
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {successData.picker.map((item: any, idx: number) => (
                      <div key={idx} className="bg-slate-950 p-2 rounded-2xl border border-slate-800 space-y-2 flex flex-col justify-between">
                        {item.thumb ? (
                          <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                            <img referrerPolicy="no-referrer" src={item.thumb} alt={`Item ${idx + 1}`} className="object-cover w-full h-full" />
                            <span className="absolute bottom-1 right-1 bg-slate-950/80 text-[9px] px-1.5 py-0.5 rounded text-white capitalize font-mono">
                              {item.type || 'media'}
                            </span>
                          </div>
                        ) : (
                          <div className="aspect-video rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
                            <Film className="w-6 h-6 animate-pulse text-indigo-500/50" />
                          </div>
                        )}
                        <div className="space-y-1.5">
                          <p className="text-[10px] text-slate-400 font-bold truncate leading-none">आइटम #{idx + 1}</p>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="referrer"
                            onClick={() => {
                              onAddHistory({
                                url: url.trim(),
                                title: `Picker Item #${idx + 1} from ${getPlatformLabel(platform)}`,
                                platform: platform,
                                quality: format === 'video' ? `${resolution}p` : `${audioFormat.toUpperCase()}`,
                                format: format,
                                downloadUrl: item.url,
                              });
                            }}
                            className="w-full bg-indigo-600 hover:bg-indigo-550 text-white font-bold py-2 px-2.5 rounded-lg text-[10px] text-center flex items-center justify-center gap-1 transition-colors cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>Download #{idx + 1}</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Standard Direct URL Trigger Output */}
              {successData.url && (
                <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                  <div className="flex-1 w-full bg-slate-950 px-4 py-3.5 rounded-2xl border border-slate-850 flex items-center gap-2.5 overflow-hidden">
                    <CheckCircle2 className="text-indigo-400 w-4 h-4 flex-shrink-0" />
                    <span className="text-xs text-slate-350 font-mono truncate">{successData.filename || 'media_compiled_stream.mp4'}</span>
                  </div>
                  <a
                    href={successData.url}
                    target="_blank"
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 text-white hover:bg-indigo-500 font-bold text-xs px-6 py-3.5 rounded-2xl transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download File Now</span>
                  </a>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Allowed sites / instruction list */}
      <div className="bg-slate-900/40 rounded-3xl p-6 md:p-8 border border-slate-900/60 space-y-5">
        <h3 className="text-slate-200 text-xs font-bold tracking-wider uppercase flex items-center gap-2 leading-none font-mono">
          <HelpCircle className="w-4.5 h-4.5 text-indigo-400" />
          <span>सपोर्टेड वेबसाइट्स / Platforms Supported</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-400">
          <div className="bg-slate-950/60 py-3 px-3.5 rounded-2xl border border-slate-900/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span>YouTube Videos/Shorts</span>
          </div>
          <div className="bg-slate-950/60 py-3 px-3.5 rounded-2xl border border-slate-900/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-pink-500" />
            <span>Instagram Reels/Posts</span>
          </div>
          <div className="bg-slate-950/60 py-3 px-3.5 rounded-2xl border border-slate-900/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span>TikTok Videos</span>
          </div>
          <div className="bg-slate-950/60 py-3 px-3.5 rounded-2xl border border-slate-900/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-violet-400" />
            <span>Twitter / X Cards</span>
          </div>
          <div className="bg-slate-950/60 py-3 px-3.5 rounded-2xl border border-slate-900/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>Facebook Clips/Watch</span>
          </div>
          <div className="bg-slate-950/60 py-3 px-3.5 rounded-2xl border border-slate-900/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-650" />
            <span>Pinterest Media</span>
          </div>
          <div className="bg-slate-950/60 py-3 px-3.5 rounded-2xl border border-slate-900/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-orange-500" />
            <span>Reddit Posts/Audios</span>
          </div>
          <div className="bg-slate-950/60 py-3 px-3.5 rounded-2xl border border-slate-900/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            <span>And Many More!</span>
          </div>
        </div>
      </div>
    </div>
  );
}
