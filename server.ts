import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser limit increased to support large payloads if any
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // API endpoints must come FIRST
  app.post('/api/download', async (req, res) => {
    try {
      const { url, videoQuality, isAudioOnly, audioFormat, audioBitrate } = req.body;

      if (!url) {
        return res.status(400).json({ success: false, error: 'URL is required.' });
      }

      console.log(`Processing download for URL: ${url}`);
      console.log(`Quality: ${videoQuality}, AudioOnly: ${isAudioOnly}, AudioFormat: ${audioFormat}`);

      // We will call the official Cobalt API or backup instances
      const cobaltEndpoint = 'https://api.cobalt.tools/';
      
      const payload = {
        url,
        videoQuality: videoQuality || '720',
        isAudioOnly: isAudioOnly || false,
        audioFormat: audioFormat || 'mp3',
        audioBitrate: audioBitrate || '128',
        filenamePattern: 'classic',
      };

      const response = await fetch(cobaltEndpoint, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        console.warn('Official Cobalt failed. Trying backup instances...');
        const backupEndpoints = [
          'https://cobalt.api.ryb.red/',
          'https://api.cobalt.tools/' // retry
        ];

        let backupSuccess = false;
        let backupData = null;

        for (const endpoint of backupEndpoints) {
          try {
            const resBackup = await fetch(endpoint, {
              method: 'POST',
              headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(payload),
            });
            if (resBackup.ok) {
              backupData = await resBackup.json();
              backupSuccess = true;
              break;
            }
          } catch (e) {
            console.error(`Backup ${endpoint} failed:`, e);
          }
        }

        if (backupSuccess && backupData) {
          return res.json({ success: true, data: backupData });
        }

        let errMsg = 'Failed to fetch the media. The platform might be blocked, rate limited, or under high traffic.';
        try {
          const errData = await response.json();
          if (errData && errData.error && errData.error.code) {
            errMsg = `Cobalt Error: ${errData.error.code}. ${errData.error.context || ''}`;
          }
        } catch (_) {}

        return res.status(400).json({ success: false, error: errMsg });
      }

      const data = await response.json();
      return res.json({ success: true, data });
    } catch (error: any) {
      console.error('Server error processing download:', error);
      return res.status(500).json({ success: false, error: error.message || 'An internal server error occurred.' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
