import { DownloadHistoryItem } from './types';

export function detectPlatform(url: string): DownloadHistoryItem['platform'] {
  const lowercaseUrl = url.toLowerCase();
  if (lowercaseUrl.includes('youtube.com') || lowercaseUrl.includes('youtu.be')) {
    return 'youtube';
  } else if (lowercaseUrl.includes('instagram.com')) {
    return 'instagram';
  } else if (lowercaseUrl.includes('tiktok.com')) {
    return 'tiktok';
  } else if (lowercaseUrl.includes('twitter.com') || lowercaseUrl.includes('x.com')) {
    return 'twitter';
  } else if (lowercaseUrl.includes('reddit.com') || lowercaseUrl.includes('u.reddit.com')) {
    return 'reddit';
  } else if (lowercaseUrl.includes('pinterest.com') || lowercaseUrl.includes('pin.it')) {
    return 'pinterest';
  } else if (lowercaseUrl.includes('facebook.com') || lowercaseUrl.includes('fb.watch')) {
    return 'facebook';
  }
  return 'general';
}

export function getPlatformLabel(platform: string): string {
  switch (platform) {
    case 'youtube': return 'YouTube';
    case 'instagram': return 'Instagram';
    case 'tiktok': return 'TikTok';
    case 'twitter': return 'Twitter / X';
    case 'reddit': return 'Reddit';
    case 'pinterest': return 'Pinterest';
    case 'facebook': return 'Facebook';
    default: return 'Any Website / Platform';
  }
}

export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function formatDuration(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

export function bufferToWav(buffer: AudioBuffer, onProgress?: (progress: number) => void): Blob {
  const numOfChan = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // 1 = Raw PCM (16-bit Integer)
  const bitDepth = 16;
  
  const resultLength = buffer.length * numOfChan * 2 + 44;
  const arrayBuffer = new ArrayBuffer(resultLength);
  const view = new DataView(arrayBuffer);
  
  let pos = 0;
  
  /* RIFF identifier */
  setUint32(0x46464952); // "RIFF"
  /* file length */
  setUint32(resultLength - 8);
  /* RIFF type */
  setUint32(0x45564157); // "WAVE"
  
  /* format chunk identifier */
  setUint32(0x20746d66); // "fmt "
  /* format chunk length */
  setUint32(16);
  /* sample format (raw) */
  setUint16(format);
  /* channel count */
  setUint16(numOfChan);
  /* sample rate */
  setUint32(sampleRate);
  /* byte rate (sample rate * block align) */
  setUint32(sampleRate * numOfChan * (bitDepth / 8));
  /* block align (channel count * bytes per sample) */
  setUint16(numOfChan * (bitDepth / 8));
  /* bits per sample */
  setUint16(bitDepth);
  
  /* data chunk identifier */
  setUint32(0x61746164); // "data"
  /* chunk length */
  setUint32(resultLength - pos - 4);
  
  // Interleave and write audio data
  const channels = [];
  for (let i = 0; i < numOfChan; i++) {
    channels.push(buffer.getChannelData(i));
  }
  
  const bufferLen = buffer.length;
  let offset = 0;
  
  // We can report progress every 50000 frames to keep UI interactive and speedy
  const progressInterval = Math.max(10000, Math.floor(bufferLen / 20));
  
  while (offset < bufferLen) {
    for (let c = 0; c < numOfChan; c++) {
      let sample = channels[c][offset];
      // Clamp values between -1.0 and 1.0
      sample = Math.max(-1, Math.min(1, sample));
      // Scale to 16-bit integer PCM
      const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
      view.setInt16(pos, intSample, true);
      pos += 2;
    }
    
    offset++;
    
    if (onProgress && offset % progressInterval === 0) {
      onProgress(Math.floor((offset / bufferLen) * 100));
    }
  }
  
  if (onProgress) {
    onProgress(100);
  }
  
  return new Blob([arrayBuffer], { type: 'audio/wav' });
  
  function setUint16(data: number) {
    view.setUint16(pos, data, true);
    pos += 2;
  }
  
  function setUint32(data: number) {
    view.setUint32(pos, data, true);
    pos += 4;
  }
}
