export interface DownloadHistoryItem {
  id: string;
  url: string;
  title: string;
  platform: 'youtube' | 'instagram' | 'tiktok' | 'twitter' | 'reddit' | 'pinterest' | 'facebook' | 'general';
  quality: string;
  format: 'video' | 'audio';
  downloadUrl: string;
  downloadedAt: string;
}

export type VideoResolution = '144' | '240' | '360' | '480' | '720' | '1080' | 'max';

export type AudioFormat = 'mp3' | 'wav' | 'ogg' | 'opus' | 'best';

export interface ConverterState {
  file: File | null;
  status: 'idle' | 'reading' | 'decoding' | 'encoding' | 'completed' | 'error';
  progress: number;
  errorMsg: string | null;
  convertedBlobUrl: string | null;
  convertedSize: string | null;
  convertedDuration: number | null; // in seconds
  fileName: string | null;
}
