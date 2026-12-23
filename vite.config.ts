import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

const sanitizeEnvKey = (rawKey?: string): string => {
  if (!rawKey) return '';
  const trimmed = rawKey.trim();
  if (
    !trimmed ||
    trimmed === 'MY_GEMINI_API_KEY' ||
    trimmed === 'YOUR_GEMINI_API_KEY' ||
    trimmed === 'YOUR_API_KEY' ||
    trimmed.startsWith('YOUR_') ||
    trimmed.startsWith('REPLACE_') ||
    trimmed === 'undefined' ||
    trimmed === 'null'
  ) {
    return '';
  }
  return trimmed;
};

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const cleanEnvKey = sanitizeEnvKey(env.GEMINI_API_KEY || env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY);

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'animera-local-api-middleware',
        configureServer(server) {
          server.middlewares.use('/api/health', (_req, res) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ status: 'ok', time: new Date().toISOString() }));
          });

          server.middlewares.use('/api/ai/completion', (req, res, next) => {
            if (req.method !== 'POST') return next();
            let body = '';
            req.on('data', chunk => {
              body += chunk.toString();
            });
            req.on('end', async () => {
              try {
                const parsed = JSON.parse(body || '{}');
                const { systemInstruction, userMessage, imageUrl, customKey, provider = 'gemini' } = parsed;
                const cleanCustomKey = sanitizeEnvKey(customKey);

                if (provider === 'openai' && cleanCustomKey) {
                  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${cleanCustomKey}`,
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
                  const data: any = await resp.json();
                  const content = data?.choices?.[0]?.message?.content;
                  if (!content) throw new Error(data?.error?.message || 'OpenAI returned an empty response.');
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ result: content, keySource: 'profile-openai' }));
                  return;
                }

                if (provider === 'claude' && cleanCustomKey) {
                  const resp = await fetch('https://api.anthropic.com/v1/messages', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'x-api-key': cleanCustomKey,
                      'anthropic-version': '2023-06-01',
                    },
                    body: JSON.stringify({
                      model: 'claude-3-5-sonnet-20241022',
                      max_tokens: 4096,
                      system: (systemInstruction || '') + '\nYou must respond ONLY with valid JSON.',
                      messages: [{ role: 'user', content: userMessage }],
                      temperature: 0.7,
                    }),
                  });
                  const data: any = await resp.json();
                  const textPart = data?.content?.find((c: any) => c.type === 'text');
                  const text = (textPart?.text || '').replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
                  if (!text) throw new Error(data?.error?.message || 'Claude returned empty response.');
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ result: text, keySource: 'profile-claude' }));
                  return;
                }

                // Strictly prioritize the user's Profile API key (cleanCustomKey) over environment fallback
                const effectiveKey = cleanCustomKey || cleanEnvKey;
                if (!effectiveKey) {
                  res.statusCode = 400;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: 'No API key configured. Please enter your API Key in the Profile menu.' }));
                  return;
                }

                const parts: any[] = [{ text: userMessage }];
                if (imageUrl && imageUrl.startsWith('data:image/')) {
                  const mimeType = imageUrl.split(';')[0].split(':')[1];
                  const base64Data = imageUrl.split(',')[1];
                  parts.unshift({ inlineData: { mimeType, data: base64Data } });
                }

                const modelsToTry = [
                  'gemini-2.5-flash',
                  'gemini-2.0-flash',
                  'gemini-3-flash-preview',
                  'gemini-3.8-flash',
                  'gemini-1.5-flash',
                ];

                let lastErrMsg = 'Gemini request failed';
                for (const modelName of modelsToTry) {
                  try {
                    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${effectiveKey}`;
                    const gResp = await fetch(url, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        contents: [{ role: 'user', parts }],
                        systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
                        generationConfig: {
                          responseMimeType: 'application/json',
                          temperature: 0.65,
                        },
                      }),
                    });

                    if (gResp.ok) {
                      const gData: any = await gResp.json();
                      const rawJson = gData?.candidates?.[0]?.content?.parts?.[0]?.text;
                      if (rawJson) {
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ result: rawJson, modelUsed: modelName, keySource: cleanCustomKey ? 'profile' : 'env' }));
                        return;
                      }
                    } else {
                      const errBody: any = await gResp.json().catch(() => ({}));
                      lastErrMsg = errBody?.error?.message || `HTTP ${gResp.status}`;
                      if (gResp.status === 400 && /api[\s_-]?key/i.test(lastErrMsg)) {
                        break;
                      }
                    }
                  } catch (e: any) {
                    lastErrMsg = e?.message || String(e);
                  }
                }

                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: lastErrMsg }));
              } catch (err: any) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: err?.message || 'Internal AI middleware error' }));
              }
            });
          });
        },
      },
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(cleanEnvKey),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    build: {
      sourcemap: true,
    },
  };
});
