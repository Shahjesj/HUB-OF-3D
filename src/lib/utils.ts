export function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

export const fetchWithRetry = async (url: string, options: RequestInit, maxRetries = 2) => {
  for (let i = 0; i < maxRetries; i++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      if (!response.ok) {
        if (response.status === 429 && i < maxRetries - 1) {
          await new Promise((r) => setTimeout(r, Math.pow(2, i) * 1000 + 500));
          continue;
        }
        const errText = await response.text().catch(() => '');
        throw new Error(`API Error ${response.status}: ${errText || response.statusText}`);
      }
      return await response.json();
    } catch (e: any) {
      if (i === maxRetries - 1 || /API Error 5\d\d/i.test(e?.message)) throw e;
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    } finally {
      clearTimeout(timeoutId);
    }
  }
};

export const extractFirstCompleteJsonObject = (str: string): string => {
  const start = str.indexOf('{');
  if (start === -1) return str;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < str.length; i++) {
    const ch = str[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
    } else {
      if (ch === '"') {
        inString = true;
      } else if (ch === '{') {
        depth++;
      } else if (ch === '}') {
        depth--;
        if (depth === 0) {
          return str.slice(start, i + 1);
        }
      }
    }
  }

  const last = str.lastIndexOf('}');
  if (last > start) {
    return str.slice(start, last + 1);
  }
  return str.slice(start);
};

export const sanitizeJsonControlCharsInStrings = (str: string): string => {
  let out = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inString) {
      if (escaped) {
        out += ch;
        escaped = false;
      } else if (ch === '\\') {
        out += ch;
        escaped = true;
      } else if (ch === '"') {
        out += ch;
        inString = false;
      } else if (ch === '\n') {
        out += '\\n';
      } else if (ch === '\r') {
        out += '\\r';
      } else if (ch === '\t') {
        out += '\\t';
      } else {
        out += ch;
      }
    } else {
      if (ch === '"') {
        inString = true;
      }
      out += ch;
    }
  }
  return out;
};

export const cleanAndParseJson = (raw: string): any => {
  if (!raw || typeof raw !== 'string') return {};
  let cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/gi, '')
    .trim();

  // Attempt 1: Direct parse
  try {
    return JSON.parse(cleaned);
  } catch {
    // Continue to smart extraction
  }

  // Attempt 2: Extract the first balanced top-level JSON object {...}
  // This cleanly strips any trailing text, markdown, CSS, or duplicate objects after the closing '}'
  const balanced = extractFirstCompleteJsonObject(cleaned);
  try {
    return JSON.parse(balanced);
  } catch {
    // Continue to control character & trailing comma repair
  }

  // Attempt 3: Repair unescaped control characters inside strings and trailing commas
  const repaired = sanitizeJsonControlCharsInStrings(balanced).replace(/,\s*([}\]])/g, '$1');
  try {
    return JSON.parse(repaired);
  } catch (err: any) {
    // Attempt 4: If the error is "Unexpected non-whitespace character after JSON at position X",
    // slice right up to position X and parse!
    const posMatch = (err?.message || '').match(/position\s+(\d+)/i);
    if (posMatch) {
      const pos = parseInt(posMatch[1], 10);
      if (pos > 0 && pos <= repaired.length) {
        try {
          return JSON.parse(repaired.slice(0, pos));
        } catch {
          // Continue
        }
      }
    }

    // Attempt 5: Regex field extraction fallback so animation generation never fails
    const extractField = (field: string): string => {
      const regex = new RegExp(`"${field}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`, 's');
      const m = cleaned.match(regex);
      if (!m) return '';
      try {
        return JSON.parse(`"${m[1]}"`);
      } catch {
        return m[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
      }
    };

    const html = extractField('html');
    const css = extractField('css');
    const animationTitle = extractField('animationTitle') || 'Animated Scene';
    const explanation = extractField('explanation') || 'Generated animation sequence.';
    const soundEffect = extractField('soundEffect') || 'whoosh';
    const durMatch = cleaned.match(/"duration"\s*:\s*(\d+(?:\.\d+)?)/);
    const duration = durMatch ? parseFloat(durMatch[1]) : 4.5;

    if (html || css) {
      return {
        requiresImageGeneration: false,
        imageGenPrompt: '',
        animationTitle,
        html,
        css,
        duration,
        soundEffect,
        explanation,
      };
    }

    throw err;
  }
};

export const getAspectRatioProfile = (ratio = '16:9') => {
  const profiles: Record<string, { width: number; height: number; orientation: string }> = {
    '16:9': { width: 1920, height: 1080, orientation: 'landscape' },
    '9:16': { width: 1080, height: 1920, orientation: 'portrait' },
    '1:1': { width: 1080, height: 1080, orientation: 'square' },
    '4:5': { width: 1080, height: 1350, orientation: 'portrait' },
    '4:3': { width: 1440, height: 1080, orientation: 'landscape' },
  };
  return profiles[ratio] || profiles['16:9'];
};
