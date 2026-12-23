/**
 * Dynamic Map Style & Marker Synthesizer
 *
 * Generates custom CSS rules, keyframe animations, typography, and DOM structures
 * dynamically for map markers and text bubbles (like the motion graphic engine does).
 * NO hardcoded static text bubbles!
 */

export interface DynamicMarkerStyle {
  bubbleHtml: (name: string, index: number) => string;
  css: string;
  className: string;
}

/**
 * Analyzes the user's prompt or scene configuration to synthesize bespoke CSS for marker text bubbles.
 */
export const synthesizeMarkerStyle = (
  promptText = '',
  theme = 'dark',
  explicitStyle?: 'standard' | 'comic' | 'neon' | 'badge' | 'minimal'
): DynamicMarkerStyle => {
  const p = promptText.toLowerCase();

  const useComic =
    explicitStyle === 'comic' ||
    (!explicitStyle && /\b(comic|cartoon|speech\s*box|bubble|pop|comic\s*text\s*box|manga|superhero)\b/i.test(p));

  const useNeon =
    explicitStyle === 'neon' ||
    (!explicitStyle && /\b(neon|cyber|cyberpunk|hud|glowing|tech|futuristic|matrix)\b/i.test(p));

  const useMinimal =
    explicitStyle === 'minimal' ||
    (!explicitStyle && /\b(minimal|clean|editorial|apple|simple)\b/i.test(p));

  // 1. COMIC / POP TEXT BOX
  if (useComic) {
    const bubbleBg = p.includes('white') ? '#ffffff' : (p.includes('pink') ? '#f472b6' : '#fef08a');
    const bubbleTextColor = '#000000';
    const borderColor = '#000000';

    return {
      className: 'style-comic-pop',
      bubbleHtml: (name: string) => `
        <div class="animera-comic-bubble">
          <span class="comic-label-text">${name}</span>
          <div class="comic-tail"></div>
        </div>
        <div class="animera-comic-pin">
          <div class="comic-pin-star"></div>
        </div>
      `,
      css: `
        /* Dynamic Comic Pop Marker Styles */
        .animera-stop-marker.style-comic-pop {
          position: absolute;
          top: 0;
          left: 0;
          width: 0;
          height: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
          transform-origin: center center;
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease-out;
        }

        .animera-comic-bubble {
          position: absolute;
          bottom: 14px;
          left: 50%;
          transform: translateX(-50%);
          background: ${bubbleBg};
          color: ${bubbleTextColor};
          border: 3px solid ${borderColor};
          border-radius: 12px;
          padding: 4px 10px;
          font-family: 'Bangers', 'Impact', 'Comic Sans MS', cursive, sans-serif;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          white-space: nowrap;
          box-shadow: 3px 3px 0px ${borderColor}, 0 8px 18px rgba(0, 0, 0, 0.5);
          animation: animeraComicPopIn 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
        }

        .animera-comic-bubble .comic-tail {
          position: absolute;
          bottom: -9px;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 0;
          border-left: 7px solid transparent;
          border-right: 7px solid transparent;
          border-top: 9px solid ${borderColor};
        }

        .animera-comic-bubble .comic-tail::after {
          content: '';
          position: absolute;
          top: -11px;
          left: -5px;
          width: 0;
          height: 0;
          border-left: 5px solid transparent;
          border-right: 5px solid transparent;
          border-top: 7px solid ${bubbleBg};
        }

        .animera-comic-pin {
          position: absolute;
          top: -7px;
          left: -7px;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #ef4444;
          border: 2px solid ${borderColor};
          box-shadow: 2px 2px 0px ${borderColor};
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .comic-pin-star {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: #ffffff;
        }

        @keyframes animeraComicPopIn {
          0% { opacity: 0; transform: translateX(-50%) scale(0.2) rotate(-8deg); }
          75% { opacity: 1; transform: translateX(-50%) scale(1.15) rotate(2deg); }
          100% { opacity: 1; transform: translateX(-50%) scale(1) rotate(0deg); }
        }
      `,
    };
  }

  // 2. CYBERPUNK / NEON HUD
  if (useNeon) {
    const neonColor = p.includes('green') ? '#10b981' : (p.includes('pink') ? '#ec4899' : '#00f0ff');
    return {
      className: 'style-cyber-hud',
      bubbleHtml: (name: string) => `
        <div class="animera-neon-hud">
          <div class="hud-corner-tl"></div>
          <div class="hud-corner-br"></div>
          <span class="hud-label-text">${name}</span>
        </div>
        <div class="animera-neon-beacon"></div>
      `,
      css: `
        .animera-stop-marker.style-cyber-hud {
          position: absolute;
          top: 0;
          left: 0;
          width: 0;
          height: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s ease-out;
        }

        .animera-neon-hud {
          position: absolute;
          bottom: 14px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(8, 14, 26, 0.88);
          backdrop-filter: blur(8px);
          color: ${neonColor};
          border: 1px solid ${neonColor};
          box-shadow: 0 0 16px ${neonColor}66, inset 0 0 10px ${neonColor}33;
          padding: 3px 9px;
          font-family: 'JetBrains Mono', 'Fira Code', monospace;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          white-space: nowrap;
          animation: animeraNeonGlow 2s ease-in-out infinite alternate;
        }

        .hud-corner-tl { position: absolute; top: -2px; left: -2px; width: 5px; height: 5px; border-top: 2px solid ${neonColor}; border-left: 2px solid ${neonColor}; }
        .hud-corner-br { position: absolute; bottom: -2px; right: -2px; width: 5px; height: 5px; border-bottom: 2px solid ${neonColor}; border-right: 2px solid ${neonColor}; }

        .animera-neon-beacon {
          position: absolute;
          top: -5px;
          left: -5px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: ${neonColor};
          box-shadow: 0 0 14px ${neonColor};
        }

        @keyframes animeraNeonGlow {
          from { box-shadow: 0 0 12px ${neonColor}55; }
          to { box-shadow: 0 0 22px ${neonColor}aa; }
        }
      `,
    };
  }

  // 3. MINIMAL MODERN / EDITORIAL
  if (useMinimal) {
    return {
      className: 'style-minimal-tag',
      bubbleHtml: (name: string) => `
        <div class="animera-minimal-tag">
          <span class="tag-title">${name}</span>
        </div>
        <div class="animera-minimal-pin"></div>
      `,
      css: `
        .animera-stop-marker.style-minimal-tag {
          position: absolute;
          top: 0;
          left: 0;
          width: 0;
          height: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
          transition: transform 0.3s cubic-bezier(0.2, 0.9, 0.4, 1), opacity 0.2s ease-out;
        }

        .animera-minimal-tag {
          position: absolute;
          bottom: 12px;
          left: 50%;
          transform: translateX(-50%);
          background: #ffffff;
          color: #0f172a;
          border-radius: 9999px;
          padding: 3px 10px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: -0.2px;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }

        .animera-minimal-pin {
          position: absolute;
          top: -4px;
          left: -4px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 0 0 2px #0f172a;
        }
      `,
    };
  }

  // 4. DEFAULT MODERN MAP BADGE (Universal, Sleek Glassmorphism)
  return {
    className: 'style-modern-badge',
    bubbleHtml: (name: string) => `
      <div class="animera-badge-bubble">
        <span class="badge-text">${name}</span>
      </div>
      <div class="animera-badge-dot"></div>
    `,
    css: `
      .animera-stop-marker.style-modern-badge {
        position: absolute;
        top: 0;
        left: 0;
        width: 0;
        height: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        pointer-events: none;
        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease-out;
      }

      .animera-badge-bubble {
        position: absolute;
        bottom: 10px;
        left: 50%;
        transform: translateX(-50%);
        white-space: nowrap;
        font-size: 11px;
        font-weight: 700;
        color: #ffffff;
        background: rgba(15, 23, 42, 0.88);
        backdrop-filter: blur(8px);
        border: 1px solid rgba(255, 255, 255, 0.25);
        border-radius: 6px;
        padding: 3px 8px;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.6);
      }

      .animera-badge-dot {
        position: absolute;
        top: -6px;
        left: -6px;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: #00f0ff;
        border: 2px solid #ffffff;
        box-shadow: 0 0 12px #00f0ff;
      }
    `,
  };
};
