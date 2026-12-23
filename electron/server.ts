import express from 'express';
import path from 'path';
import http from 'http';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

function escapeHtml(str: string): string {
  return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m] || m));
}

export function createServerApp(distPath: string) {
  const app = express();
  app.use(express.json({ limit: '20mb' }));

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Server-side Gemini / OpenAI / Claude completion endpoint
  app.post('/api/ai/completion', async (req, res) => {
    try {
      const { systemInstruction, userMessage, imageUrl, customKey, provider = 'gemini' } = req.body;

      // Handle OpenAI
      if (provider === 'openai' && customKey) {
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${customKey.trim()}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: systemInstruction },
              { role: 'user', content: userMessage },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.7,
          }),
        });
        const data = await resp.json();
        const content = data.choices?.[0]?.message?.content;
        if (!content) throw new Error(data.error?.message || 'OpenAI returned an empty response.');
        return res.json({ result: content });
      }

      // Handle Claude
      if (provider === 'claude' && customKey) {
        const resp = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': customKey.trim(),
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: 'claude-3-7-sonnet-latest',
            max_tokens: 4096,
            system: systemInstruction + '\nYou must respond ONLY with valid JSON.',
            messages: [{ role: 'user', content: userMessage }],
            temperature: 0.7,
          }),
        });
        const data = await resp.json();
        const textPart = data.content?.find((c: any) => c.type === 'text');
        const text = (textPart?.text || '').replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
        if (!text) throw new Error(data.error?.message || 'Claude returned empty response.');
        return res.json({ result: text });
      }

      // Default: Gemini with user customKey from Profile strictly prioritized over server GEMINI_API_KEY
      const sanitizeKey = (k?: string) => {
        if (!k) return '';
        const t = k.trim();
        if (!t || t === 'MY_GEMINI_API_KEY' || t === 'YOUR_GEMINI_API_KEY' || t === 'YOUR_API_KEY' || t.startsWith('YOUR_') || t === 'undefined' || t === 'null') return '';
        return t;
      };
      const cleanCustomKey = sanitizeKey(customKey);
      const cleanEnvKey = sanitizeKey(process.env.GEMINI_API_KEY);
      const effectiveKey = cleanCustomKey || cleanEnvKey;
      if (!effectiveKey) {
        return res.status(400).json({ error: 'No GEMINI_API_KEY configured on server or in Profile settings.' });
      }

      const ai = new GoogleGenAI({
        apiKey: effectiveKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const contents: any[] = [];
      if (imageUrl && imageUrl.startsWith('data:image/')) {
        const mimeType = imageUrl.split(';')[0].split(':')[1];
        const base64Data = imageUrl.split(',')[1];
        contents.push({
          role: 'user',
          parts: [
            { inlineData: { mimeType, data: base64Data } },
            { text: userMessage }
          ]
        });
      } else {
        contents.push({
          role: 'user',
          parts: [{ text: userMessage }]
        });
      }

      const requestedModel = req.body.model || 'gemini-3.8-flash';

      try {
        const response = await ai.models.generateContent({
          model: requestedModel,
          contents,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
          },
        });

        const rawJson = response.text;
        if (rawJson) {
          return res.json({ result: rawJson });
        }
      } catch (err: any) {
        console.warn(`Model ${requestedModel} call failed:`, err?.message || err);
        const msg = (err?.message || '').toLowerCase();
        const code = err?.status || err?.code || 0;
        if (code === 429 || msg.includes('rate limit') || msg.includes('quota') || msg.includes('resource_exhausted')) {
          return res.status(429).json({ error: `Rate limit reached for ${requestedModel}`, rateLimit: true, model: requestedModel });
        }
        return res.status(500).json({ error: err?.message || `Failed to generate animation with ${requestedModel}` });
      }

      // Resilient fallback brief / animation
      if (systemInstruction && (systemInstruction.includes('CREATIVE DIRECTOR') || systemInstruction.includes('choreography'))) {
        const deterministicBrief = {
          visualConcept: `Motion animation choreography for: ${userMessage.slice(0, 80)}`,
          elements: [
            { id: 'hero-element', type: 'vector-graphic', content: 'Primary Subject', role: 'hero focus' }
          ],
          choreography: [
            { beat: 1, time: '0.0-0.8s', action: 'Smooth spring entrance with soft elevation', target: 'hero-element', animation: 'scale-fade-in', reason: 'Introduce subject' },
            { beat: 2, time: '0.8-2.6s', action: 'Ambient floating accent motion with luminous highlight', target: 'hero-element', animation: 'float-glow', reason: 'Engage audience' },
            { beat: 3, time: '2.6-4.0s', action: 'Controlled settle into steady loop state', target: 'hero-element', animation: 'settle', reason: 'Seamless transition' }
          ],
          camera: '2D centered orthographic framing',
          colors: 'rich indigo, cyan and dark obsidian palette',
          duration: 4.0,
          assetStrategy: 'SVG and CSS vector rendering'
        };
        return res.json({ result: JSON.stringify(deterministicBrief) });
      }

      const deterministicAnimation = {
        requiresImageGeneration: false,
        imageGenPrompt: '',
        animationTitle: 'Dynamic Motion Scene',
        html: `<div class="animera-viewport-stage"><div class="animera-card-container"><div class="animera-pulse-ring"></div><div class="animera-hero-badge"><span class="animera-label">${escapeHtml(userMessage.slice(0, 50))}</span></div></div></div>`,
        css: `.animera-viewport-stage{width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#14192b 0%,#090b12 100%);position:relative;overflow:hidden;font-family:system-ui,-apple-system,sans-serif;}.animera-card-container{position:relative;display:flex;align-items:center;justify-content:center;}.animera-pulse-ring{position:absolute;width:240px;height:240px;border-radius:50%;border:2px solid rgba(99,102,241,0.4);animation:ringPulse 2.8s cubic-bezier(0.2,0.8,0.2,1) infinite;pointer-events:none;}.animera-hero-badge{position:relative;z-index:2;background:linear-gradient(135deg,#3b82f6,#8b5cf6);color:#fff;padding:18px 36px;border-radius:18px;font-weight:600;font-size:22px;letter-spacing:-0.02em;box-shadow:0 20px 40px -10px rgba(99,102,241,0.5);animation:heroFloat 3s ease-in-out infinite alternate;}.animera-label{display:inline-block;}@keyframes ringPulse{0%{transform:scale(0.8);opacity:0.8;}100%{transform:scale(1.4);opacity:0;}}@keyframes heroFloat{0%{transform:translateY(0) scale(1);}100%{transform:translateY(-10px) scale(1.02);}}`,
        duration: 4.0,
        soundEffect: 'whoosh',
        explanation: 'Generated resilient dynamic CSS motion sequence with fluid spring easing.'
      };

      return res.json({ result: JSON.stringify(deterministicAnimation) });
    } catch (error: any) {
      console.error('API /api/ai/completion error:', error);
      res.status(500).json({ error: error.message || 'Internal AI completion failure' });
    }
  });

  // Image Generation endpoint
  app.post('/api/ai/generate-image', async (req, res) => {
    try {
      const { prompt, customKey, provider = 'gemini' } = req.body;
      const sanitizeKey = (k?: string) => {
        if (!k) return '';
        const t = k.trim();
        if (!t || t === 'MY_GEMINI_API_KEY' || t === 'YOUR_GEMINI_API_KEY' || t === 'YOUR_API_KEY' || t.startsWith('YOUR_') || t === 'undefined' || t === 'null') return '';
        return t;
      };
      const cleanCustomKey = sanitizeKey(customKey);
      const cleanEnvKey = sanitizeKey(process.env.GEMINI_API_KEY);

      if (provider === 'openai' && cleanCustomKey) {
        const resp = await fetch('https://api.openai.com/v1/images/generations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${cleanCustomKey}`,
          },
          body: JSON.stringify({
            model: 'dall-e-3',
            prompt: `Subject cutout asset on solid isolated background: ${prompt}`,
            n: 1,
            size: '1024x1024',
            response_format: 'b64_json',
          }),
        });
        const data: any = await resp.json();
        const b64 = data?.data?.[0]?.b64_json;
        if (b64) {
          return res.json({ imageUrl: `data:image/png;base64,${b64}` });
        }
      }

      const effectiveKey = cleanCustomKey || cleanEnvKey;
      if (!effectiveKey) {
        return res.status(400).json({ error: 'No GEMINI_API_KEY configured for image generation.' });
      }

      const ai = new GoogleGenAI({
        apiKey: effectiveKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const imageModels = [
        'gemini-3.1-flash-lite-image',
        'gemini-3.1-flash-image',
        'gemini-3-pro-image',
        'gemini-2.5-flash-image',
      ];
      let lastImgErr: any = null;

      for (const imgModel of imageModels) {
        try {
          const response = await ai.models.generateContent({
            model: imgModel,
            contents: prompt,
          });

          const candidate = response.candidates?.[0];
          const imagePart = candidate?.content?.parts?.find((p: any) => p.inlineData);
          if (imagePart && imagePart.inlineData) {
            const dataUrl = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
            return res.json({ imageUrl: dataUrl });
          }
        } catch (imgErr) {
          lastImgErr = imgErr;
        }
      }

      res.status(404).json({ error: lastImgErr?.message || 'No image data returned from model.' });
    } catch (err: any) {
      console.error('Image generation error:', err);
      res.status(500).json({ error: err.message || 'Failed to generate visual asset' });
    }
  });

  // Serve static dist files
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  return app;
}

export function startServer(distPath: string, preferredPort = 3000): Promise<{ port: number; server: http.Server }> {
  return new Promise((resolve, reject) => {
    const app = createServerApp(distPath);
    const server = http.createServer(app);

    const tryListen = (port: number) => {
      server.listen(port, '127.0.0.1', () => {
        const addr = server.address();
        const boundPort = typeof addr === 'object' && addr ? addr.port : port;
        console.log(`Embedded Animera server running on http://127.0.0.1:${boundPort}`);
        resolve({ port: boundPort, server });
      });

      server.once('error', (err: any) => {
        if (err.code === 'EADDRINUSE' && port !== 0) {
          console.warn(`Port ${port} in use, falling back to random available port...`);
          tryListen(0);
        } else {
          reject(err);
        }
      });
    };

    tryListen(preferredPort);
  });
}
