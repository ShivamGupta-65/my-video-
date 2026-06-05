import React, { useState, useRef } from 'react';
import { Upload, FileVideo, Music, Play, Pause, Download, AlertTriangle, CheckCircle2, RefreshCw, Volume2, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { bufferToWav, formatBytes, formatDuration } from '../utils';
import { ConverterState } from '../types';

export default function VideoAudioConverter() {
  const [state, setState] = useState<ConverterState>({
    file: null,
    status: 'idle',
    progress: 0,
    errorMsg: null,
    convertedBlobUrl: null,
    convertedSize: null,
    convertedDuration: null,
    fileName: null
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (selectedFile: File) => {
    // Check if it's a video file
    if (!selectedFile.type.startsWith('video/')) {
      setState(prev => ({
        ...prev,
        errorMsg: 'कृपया केवल वैलिड वीडियो फ़ाइल ही अपलोड करें (जैसे MP4, MKV, WebM, AVI).'
      }));
      return;
    }

    // Reset convert state
    setState({
      file: selectedFile,
      status: 'idle',
      progress: 0,
      errorMsg: null,
      convertedBlobUrl: null,
      convertedSize: null,
      convertedDuration: null,
      fileName: selectedFile.name.substring(0, selectedFile.name.lastIndexOf('.')) + '.wav'
    });

    if (audioRef.current) {
      audioRef.current.src = '';
      setIsPlaying(false);
    }
  };

  const convertVideoToAudio = async () => {
    if (!state.file) return;

    // Phase 1: Set state to reading
    setState(prev => ({ ...prev, status: 'reading', progress: 10 }));

    try {
      const fileReader = new FileReader();
      
      fileReader.onload = async (e) => {
        if (!e.target || !e.target.result) {
          throw new Error('फ़ाइल लोड करने में असमर्थ (Cannot read file bytes).');
        }

        const arrayBuffer = e.target.result as ArrayBuffer;

        // Phase 2: Set status to decoding
        setState(prev => ({ ...prev, status: 'decoding', progress: 30 }));

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioContextClass();

        try {
          // Decode the audio track from video array buffer
          const decodedBuffer = await audioCtx.decodeAudioData(arrayBuffer);

          // Phase 3: Set status to encoding
          setState(prev => ({ ...prev, status: 'encoding', progress: 60 }));

          // Encode of the decoded audio buffer into wav format
          // Pass progress callback for luxurious responsive feedback
          const wavBlob = bufferToWav(decodedBuffer, (progress) => {
            setState(prev => ({ ...prev, progress: 60 + Math.floor(progress * 0.4) }));
          });

          const wavUrl = URL.createObjectURL(wavBlob);

          // Phase 4: Comply completed
          setState(prev => ({
            ...prev,
            status: 'completed',
            progress: 100,
            convertedBlobUrl: wavUrl,
            convertedSize: formatBytes(wavBlob.size),
            convertedDuration: decodedBuffer.duration
          }));

          audioCtx.close();
        } catch (decodeErr: any) {
          console.error(decodeErr);
          setState(prev => ({
            ...prev,
            status: 'error',
            errorMsg: 'वीडियो में ऑडियो ट्रैक नहीं मिला या आपका ब्राउज़र इस वीडियो डिकोडिंग को सपोर्ट नहीं करता। (No audio track found or file format unsupported).'
          }));
        }
      };

      fileReader.onerror = () => {
        setState(prev => ({
          ...prev,
          status: 'error',
          errorMsg: 'रीडर एरर: फ़ाइल लोड नहीं हो सकी (FileReader error).'
        }));
      };

      fileReader.readAsArrayBuffer(state.file);

    } catch (err: any) {
      console.error(err);
      setState(prev => ({
        ...prev,
        status: 'error',
        errorMsg: err.message || 'कनवर्ट करने में विफलता।'
      }));
    }
  };

  const handleAudioPlayback = () => {
    if (!audioRef.current || !state.convertedBlobUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const triggerReset = () => {
    setState({
      file: null,
      status: 'idle',
      progress: 0,
      errorMsg: null,
      convertedBlobUrl: null,
      convertedSize: null,
      convertedDuration: null,
      fileName: null
    });
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.src = '';
    }
  };

  return (
    <div id="video-to-audio-panel" className="space-y-6">
      {/* Upper description card */}
      <div className="bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-slate-900/60 shadow-xl">
        <h2 className="text-xl font-bold tracking-tight text-slate-100 flex items-center gap-2.5 font-display">
          <Music className="w-5 h-5 text-indigo-400 animate-pulse" />
          गैलरी/फ़ोन वीडियो से ऑडियो कन्वर्टर / Local Video to Audio Converter
        </h2>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          आपके फ़ोन या कंप्यूटर स्टोरेज में रखे हुए किसी भी वीडियो को बिना इंटरनेट खर्च किये, 100% प्राइवेसी के साथ सीधे आपके ब्राउज़र में उच्च गुणवत्ता वाली <b>WAV ऑडियो फ़ाइल</b> में बदलें।
        </p>
      </div>

      {/* Main Drag-Drop / Active converter area */}
      <div className="bg-slate-900/55 border border-slate-800/80 rounded-3xl shadow-xl overflow-hidden p-6 md:p-8">
        <AnimatePresence mode="wait">
          
          {/* Default Upload View */}
          {state.status === 'idle' && !state.file && (
            <motion.div
              id="upload-zone"
              key="drag-drop"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              onDragOver={handleDragOver}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 bg-slate-950/40 hover:bg-slate-950/80 rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center space-y-4 group"
            >
              <input
                id="file-input-selector"
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="video/*"
                onChange={handleFileSelect}
              />
              <div className="bg-indigo-500/10 p-4 rounded-full text-indigo-400 group-hover:scale-110 transition-transform duration-250">
                <Upload className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-200">वीडियो फ़ाइल चुनें या यहाँ खींच कर छोड़ें (Choose Video File)</p>
                <p className="text-xs text-slate-455 font-medium">MP4, WebM, AVI, FLV, MKV etc. are supported</p>
              </div>
              {state.errorMsg && (
                <div className="text-red-400 text-xs py-1.5 px-3 bg-red-950/20 border border-red-900/30 rounded-xl flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{state.errorMsg}</span>
                </div>
              )}
              {/* Memory Advice warning for mobile users */}
              <div className="inline-flex items-center gap-1.5 py-1.5 px-3.5 bg-slate-900/80 rounded-xl border border-slate-850 text-[10px] text-slate-400 max-w-sm mt-3">
                <ShieldAlert className="w-3.5 h-3.5 text-indigo-455 flex-shrink-0" />
                <span className="leading-tight text-left">सिफ़ारिश: मोबाइल फ़ोन में तेज़ प्रोसेसिंग के लिए 120MB से छोटी फ़ाइल चुनें।</span>
              </div>
            </motion.div>
          )}

          {/* Video Selected, Ready to Convert View */}
          {state.status === 'idle' && state.file && (
            <motion.div
              id="file-selected-view"
              key="file-selected"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6"
            >
              <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-855 flex items-center gap-4">
                <div className="bg-indigo-500/10 p-3 rounded-xl text-indigo-450 border border-indigo-500/20">
                  <FileVideo className="w-8 h-8" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-100 truncate">{state.file.name}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400 mt-1 select-none font-semibold">
                    <span>साइज: {formatBytes(state.file.size)}</span>
                    <span className="w-1.5 h-1.5 bg-slate-700 rounded-full" />
                    <span>टाइप: {state.file.type || 'Unknown Video'}</span>
                  </div>
                </div>
                <button
                  id="change-video-btn"
                  onClick={triggerReset}
                  className="bg-slate-900 hover:bg-slate-855 border border-slate-800 text-slate-330 text-[10px] px-3.5 py-2.5 rounded-xl font-bold transition-colors shrink-0 cursor-pointer"
                >
                  बदलें / Change
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-855 space-y-1">
                  <span className="block text-[10px] text-slate-405 uppercase font-bold tracking-wider font-mono">Audio Format Out:</span>
                  <span className="block text-xs font-bold text-slate-200">WAV PCM Audio</span>
                </div>
                <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-855 space-y-1">
                  <span className="block text-[10px] text-slate-405 uppercase font-bold tracking-wider font-mono">Sound Track Channels:</span>
                  <span className="block text-xs font-bold text-slate-200">Interleaved Stereo (CD Quality)</span>
                </div>
              </div>

              <button
                id="convert-trigger-btn"
                onClick={convertVideoToAudio}
                className="w-full bg-gradient-to-r from-indigo-650 via-purple-650 to-pink-650 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white font-bold text-xs uppercase tracking-wider py-4 rounded-2xl shadow-lg shadow-indigo-500/10 flex items-center justify-center gap-2 cursor-pointer transform active:scale-[0.99] transition-all"
              >
                <Music className="w-4 h-4" />
                <span>अभी ऑडियो में कनवर्ट करें (Convert Video to Audio)</span>
              </button>
            </motion.div>
          )}

          {/* Active Conversion progress view (decoding/encoding) */}
          {(state.status === 'reading' || state.status === 'decoding' || state.status === 'encoding') && (
            <motion.div
              id="convert-progress-view"
              key="converting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-6 flex flex-col items-center justify-center text-center space-y-5"
            >
              {/* Spinner & Progress Ring */}
              <div className="relative flex items-center justify-center">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="42"
                    stroke="#0f172a"
                    strokeWidth="4"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="42"
                    stroke="#6366f1"
                    strokeWidth="4"
                    fill="transparent"
                    strokeDasharray={263.89}
                    strokeDashoffset={263.89 - (263.89 * state.progress) / 100}
                    className="transition-all duration-305 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col font-mono">
                  <span className="text-xl font-extrabold text-indigo-400 leading-none">{state.progress}%</span>
                </div>
              </div>

              <div className="space-y-1.5 px-4">
                <p className="text-xs sm:text-sm font-bold text-slate-205">
                  {state.status === 'reading' && 'फ़ाइल लोड की जा रही है... (Loading video bytes...)'}
                  {state.status === 'decoding' && 'वीडियो से ऑडियो डीकोड किया जा रहा है... (Extracting audio sample frames...)'}
                  {state.status === 'encoding' && 'ऑडियो फाइल पैक की जा रही है... (Writing WAV file headers...)'}
                </p>
                <p className="text-xs text-slate-400 capitalize max-w-sm mx-auto leading-relaxed">
                  यह पूरी प्रक्रिया आपके फ़ोन की RAM में सुरक्षित रूप से हो रही है। इंटरनेट डेटा खर्च नहीं हो रहा है। (Local browser processing - 0MB internet used)
                </p>
              </div>
            </motion.div>
          )}

          {/* Success / Completed state */}
          {state.status === 'completed' && state.convertedBlobUrl && (
            <motion.div
              id="convert-completed-view"
              key="completed"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="bg-indigo-950/20 border border-indigo-900/20 p-5 rounded-2xl flex items-center gap-3.5 text-indigo-350">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                <span className="text-xs font-bold leading-normal">बधाई हो! आपका वीडियो सफलतापूर्वक ऑडियो (.WAV) में कनवर्ट हो चुका है! (Conversion Successful!)</span>
              </div>

              {/* Live Audio player preview */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-855 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/10">
                    <Volume2 className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0 leading-none space-y-1">
                    <p className="text-xs font-bold text-slate-200 truncate">{state.fileName}</p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                      <span>साइज: {state.convertedSize}</span>
                      <span>•</span>
                      <span>अवधि: {state.convertedDuration ? formatDuration(state.convertedDuration) : '0:00'}</span>
                    </div>
                  </div>
                </div>

                {/* Simulated Audio Visualizer / progress control button */}
                <div className="flex items-center justify-between gap-4 bg-slate-900 p-2.5 rounded-2xl border border-slate-855">
                  <button
                    id="playback-toggle-btn"
                    onClick={handleAudioPlayback}
                    className="h-10 w-10 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow transition-colors shrink-0 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4 text-white font-bold" /> : <Play className="w-4 h-4 text-white fill-current" />}
                  </button>
                  <div className="flex-1 flex gap-1 h-6 items-end justify-center select-none overflow-hidden max-w-full">
                    {/* Tiny responsive waveform bars */}
                    {Array.from({ length: 28 }).map((_, i) => (
                      <span
                        key={i}
                        className={`w-1 rounded-t bg-indigo-500/20 ${isPlaying ? 'animate-bounce' : ''}`}
                        style={{
                          height: `${Math.max(15, Math.floor(Math.random() * 100))}%`,
                          animationDelay: `${i * 0.05}s`,
                          animationDuration: '0.8s'
                        }}
                      />
                    ))}
                  </div>
                </div>

                <audio
                  ref={audioRef}
                  src={state.convertedBlobUrl}
                  onEnded={handleAudioEnded}
                  className="hidden"
                />
              </div>

              {/* Action grid (download, convert another) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <a
                  id="download-converted-link"
                  href={state.convertedBlobUrl}
                  download={state.fileName || 'converted_songs.wav'}
                  className="bg-indigo-600 hover:bg-indigo-550 text-white font-bold text-xs py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-650/15 uppercase tracking-wide transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>ऑडियो फाइल डाउनलोड करें (Save Audio)</span>
                </a>
                <button
                  id="reset-convert-btn"
                  onClick={triggerReset}
                  className="bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 font-bold text-xs py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition-colors uppercase tracking-wide cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>दूसरा कनवर्ट करें (Convert Another)</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* Error handling state */}
          {state.status === 'error' && (
            <motion.div
              id="convert-error-view"
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-4 space-y-4 text-center"
            >
              <div className="inline-flex p-3 bg-red-950/20 border border-red-900/30 text-red-500 rounded-full">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <div className="space-y-1.5 px-2">
                <p className="text-sm font-bold text-red-400">कनवर्ट करने में विफलता (Error Converting):</p>
                <p className="text-xs text-slate-350 max-w-sm mx-auto leading-relaxed">{state.errorMsg}</p>
              </div>
              <button
                id="retry-convert-btn"
                onClick={triggerReset}
                className="bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-205 text-xs px-5 py-3 rounded-2xl font-bold transition-colors cursor-pointer"
              >
                दोबारा कोशिश करें (Try Again)
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
