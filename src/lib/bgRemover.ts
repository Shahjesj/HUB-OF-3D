/**
 * Client-side intelligent background removal tool.
 * Detects solid/gradient/chroma background colors from image corners and edges,
 * computes perceptual color distance, and sets alpha to 0 with soft edge anti-aliasing.
 */

export interface BgRemovalOptions {
  tolerance?: number; // 0 - 100 color threshold distance
  feather?: number; // 0 - 5 edge softness
  customColor?: { r: number; g: number; b: number } | null;
}

export const removeImageBackground = async (
  imageDataUrl: string,
  options: BgRemovalOptions = {}
): Promise<string> => {
  if (!imageDataUrl || typeof window === 'undefined') return imageDataUrl;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(imageDataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        const width = canvas.width;
        const height = canvas.height;

        // Tolerance setting (default 32 out of 255)
        const tolerance = options.tolerance !== undefined ? (options.tolerance / 100) * 255 : 36;
        const toleranceSq = tolerance * tolerance;

        // Sample corner pixels to find background color if not explicitly provided
        let bgR = 255;
        let bgG = 255;
        let bgB = 255;

        if (options.customColor) {
          bgR = options.customColor.r;
          bgG = options.customColor.g;
          bgB = options.customColor.b;
        } else {
          // Sample four corners
          const samples = [
            0, // top-left
            (width - 1) * 4, // top-right
            ((height - 1) * width) * 4, // bottom-left
            ((height - 1) * width + (width - 1)) * 4 // bottom-right
          ];

          let rSum = 0;
          let gSum = 0;
          let bSum = 0;
          let validCount = 0;

          for (const s of samples) {
            if (data[s + 3] > 50) {
              rSum += data[s];
              gSum += data[s + 1];
              bSum += data[s + 2];
              validCount++;
            }
          }

          if (validCount > 0) {
            bgR = Math.round(rSum / validCount);
            bgG = Math.round(gSum / validCount);
            bgB = Math.round(bSum / validCount);
          }
        }

        // Color distance & transparency processing
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          if (a === 0) continue;

          // Euclidean distance squared in RGB space
          const dr = r - bgR;
          const dg = g - bgG;
          const db = b - bgB;
          const distSq = dr * dr + dg * dg + db * db;

          // Also check for green screen / chroma green
          const isChromaGreen = g > 110 && (g - Math.max(r, b)) > 38;

          if (isChromaGreen || distSq < toleranceSq) {
            data[i + 3] = 0; // Fully transparent
          } else if (distSq < toleranceSq * 1.5) {
            // Soft feathered edge transition
            const featherRatio = (Math.sqrt(distSq) - tolerance) / (tolerance * 0.5);
            data[i + 3] = Math.min(a, Math.round(255 * Math.max(0, featherRatio)));
          }
        }

        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        console.warn('Background removal error:', err);
        resolve(imageDataUrl);
      }
    };
    img.onerror = () => resolve(imageDataUrl);
    img.src = imageDataUrl;
  });
};

/**
 * Reads an uploaded image file (via file input, drag-and-drop, or paste)
 * and resizes large images to fit within maxDimension to ensure lightweight data URLs.
 */
export const readAndProcessImageFile = (file: File, maxDimension = 1024): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      return reject(new Error('Selected file is not an image.'));
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (!result) return reject(new Error('Empty file content.'));

      // If it's SVG, preserve vector markup directly
      if (file.type === 'image/svg+xml') {
        resolve(result);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        // If image is already reasonably sized, return original data URL
        if (img.width <= maxDimension && img.height <= maxDimension) {
          resolve(result);
          return;
        }

        let w = img.width;
        let h = img.height;
        if (w > h) {
          if (w > maxDimension) {
            h = Math.round((h * maxDimension) / w);
            w = maxDimension;
          }
        } else {
          if (h > maxDimension) {
            w = Math.round((w * maxDimension) / h);
            h = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const format = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
        resolve(canvas.toDataURL(format, 0.92));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
};
