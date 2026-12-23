/**
 * Dynamic Custom Top-Down & 2.5D CSS/SVG Vehicle, Creature & Character Generator
 *
 * Generates custom, semantic CSS + SVG assets (facing North / 0° heading = forward)
 * for ANY vehicle, vessel, aircraft, character (e.g. witch on a broomstick, superhero,
 * wizard, Santa sleigh), animal, or custom object requested by the user.
 * ZERO bulk image data — creates lightweight, animated CSS + vector geometry on the fly.
 */

export interface CustomVehicleStyle {
  type: string;
  color?: string;
  secondaryColor?: string;
  scale?: number;
  label?: string;
}

/**
 * Shared CSS keyframe animations injected once inside custom vehicle tokens
 * so CSS-built map assets have lively internal motion (fluttering capes, magic sparks,
 * flapping wings, spinning rotors, glowing thrusters) as they travel along the path.
 */
const CUSTOM_ASSET_KEYFRAMES_CSS = `
<style>
  @keyframes animeraCssSparkle {
    0%, 100% { transform: scale(0.75); opacity: 0.45; }
    50% { transform: scale(1.25); opacity: 1; }
  }
  @keyframes animeraCssCapeFlutter {
    0%, 100% { transform: skewX(-4deg) scaleX(0.96); }
    50% { transform: skewX(4deg) scaleX(1.04); }
  }
  @keyframes animeraCssWingFlap {
    0%, 100% { transform: scaleX(1) translateY(0px); }
    50% { transform: scaleX(0.76) translateY(1.5px); }
  }
  @keyframes animeraCssRotorSpin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes animeraCssPulseGlow {
    0%, 100% { opacity: 0.6; filter: blur(1px); }
    50% { opacity: 1; filter: blur(2.5px); }
  }
  .animera-css-spark-1 { transform-origin: center; animation: animeraCssSparkle 0.9s ease-in-out infinite; }
  .animera-css-spark-2 { transform-origin: center; animation: animeraCssSparkle 1.2s ease-in-out 0.3s infinite; }
  .animera-css-spark-3 { transform-origin: center; animation: animeraCssSparkle 0.75s ease-in-out 0.55s infinite; }
  .animera-css-cape { transform-origin: 50% 35%; animation: animeraCssCapeFlutter 0.65s ease-in-out infinite; }
  .animera-css-wings { transform-origin: 50% 45%; animation: animeraCssWingFlap 0.48s ease-in-out infinite; }
  .animera-css-rotor { transform-origin: 40px 36px; animation: animeraCssRotorSpin 0.25s linear infinite; }
  .animera-css-glow { animation: animeraCssPulseGlow 1.1s ease-in-out infinite; }
</style>
`;

/**
 * Extracts vehicle color and style attributes from natural language.
 */
export const extractVehicleStyle = (vehicleText = ''): CustomVehicleStyle => {
  const v = vehicleText.toLowerCase();

  let color = '#00F0FF'; // default accent
  if (v.includes('red') || v.includes('crimson')) color = '#EF4444';
  else if (v.includes('yellow') || v.includes('gold') || v.includes('golden')) color = '#F59E0B';
  else if (v.includes('blue') || v.includes('navy') || v.includes('cobalt')) color = '#3B82F6';
  else if (v.includes('green') || v.includes('emerald') || v.includes('jade')) color = '#10B981';
  else if (v.includes('orange') || v.includes('amber')) color = '#F97316';
  else if (v.includes('purple') || v.includes('violet') || v.includes('magenta') || v.includes('witch')) color = '#A855F7';
  else if (v.includes('pink') || v.includes('rose')) color = '#EC4899';
  else if (v.includes('white') || v.includes('silver')) color = '#F8FAFC';
  else if (v.includes('black') || v.includes('dark') || v.includes('shadow')) color = '#0F172A';

  return {
    type: v,
    color,
    secondaryColor: color === '#F8FAFC' ? '#64748B' : '#FFFFFF',
  };
};

/**
 * Generates a dynamic, high-fidelity CSS + SVG asset for any requested vehicle, character, creature, or object.
 * All assets are centered and oriented facing North (0° heading is up/forward along the travel path).
 */
export const generateDynamicTopDownSvg = (
  vehicleQuery = 'bike',
  customTemplateMap?: Record<string, string>
): string => {
  const raw = (vehicleQuery || 'bike').trim();
  const q = raw.toLowerCase();

  // If an AI-synthesized custom CSS/SVG template exists for this key, use it directly
  if (customTemplateMap && customTemplateMap[raw]) {
    return customTemplateMap[raw];
  }
  if (customTemplateMap && customTemplateMap[q]) {
    return customTemplateMap[q];
  }

  const style = extractVehicleStyle(q);
  const color = style.color || '#00F0FF';
  const sec = style.secondaryColor || '#FFFFFF';

  // 1. WITCH / BROOMSTICK / WIZARD / SORCERER
  if (
    q.includes('witch') ||
    q.includes('broom') ||
    q.includes('broomstick') ||
    q.includes('wizard') ||
    q.includes('sorcerer') ||
    q.includes('warlock') ||
    q.includes('mage')
  ) {
    const hatColor = q.includes('white') ? '#e2e8f0' : '#1e1b4b';
    const cloakColor = q.includes('green') ? '#065f46' : q.includes('red') ? '#7f1d1d' : '#4c1d95';
    const magicColor = q.includes('green') ? '#34d399' : '#c084fc';
    return `
      <div class="topdown-token topdown-witch" data-vehicle="${encodeURIComponent(q)}">
        ${CUSTOM_ASSET_KEYFRAMES_CSS}
        <svg viewBox="0 0 80 96" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(88,28,135,0.75));">
          <!-- Magical Aura Trail & Glowing Sparks Behind Broom -->
          <ellipse cx="40" cy="78" rx="12" ry="15" fill="${magicColor}" opacity="0.28" class="animera-css-glow"/>
          <circle cx="31" cy="84" r="2.6" fill="#fde047" class="animera-css-spark-1"/>
          <circle cx="49" cy="82" r="2.2" fill="${magicColor}" class="animera-css-spark-2"/>
          <circle cx="40" cy="91" r="3.0" fill="#34d399" class="animera-css-spark-3"/>
          <circle cx="26" cy="72" r="1.8" fill="#f472b6" class="animera-css-spark-2"/>
          <circle cx="54" cy="74" r="1.8" fill="#fde047" class="animera-css-spark-1"/>

          <!-- Enchanted Wooden Broomstick Shaft (Front Tip at Top y=4, Bristles at Bottom y=82) -->
          <path d="M40,4 L38,62 L42,62 Z" fill="#92400e" stroke="#f59e0b" stroke-width="0.9"/>
          <circle cx="40" cy="5" r="2.5" fill="#fde047" class="animera-css-glow"/>

          <!-- Broomstick Straw Bristles Fan at Rear -->
          <g class="animera-css-cape">
            <path d="M35,60 C27,68 25,79 29,85 L40,82 L51,85 C55,79 53,68 45,60 Z" fill="#d97706" stroke="#78350f" stroke-width="1"/>
            <line x1="36" y1="62" x2="32" y2="83" stroke="#fef08a" stroke-width="1" opacity="0.75"/>
            <line x1="40" y1="62" x2="40" y2="84" stroke="#78350f" stroke-width="1.1"/>
            <line x1="44" y1="62" x2="48" y2="83" stroke="#fef08a" stroke-width="1" opacity="0.75"/>
            <!-- Gold Binding Rings on Broom -->
            <rect x="34" y="58" width="12" height="3.5" rx="1.5" fill="#facc15" stroke="#78350f" stroke-width="0.7"/>
            <rect x="35" y="62.5" width="10" height="2.5" rx="1.2" fill="#f59e0b"/>
          </g>

          <!-- Flowing Witch Cape / Cloak Billowing Behind -->
          <g class="animera-css-cape">
            <path d="M40,24 C22,30 16,52 22,68 C30,63 35,65 40,70 C45,65 50,63 58,68 C64,52 58,30 40,24 Z" fill="${cloakColor}" stroke="${magicColor}" stroke-width="1.3"/>
            <path d="M40,28 C29,34 25,48 28,62 C34,58 46,58 52,62 C55,48 51,34 40,28 Z" fill="#2e1065" opacity="0.75"/>
          </g>

          <!-- Witch Arms Reaching Forward to Grip the Broomstick -->
          <path d="M29,33 Q33,20 39,16" fill="none" stroke="${cloakColor}" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M51,33 Q47,20 41,16" fill="none" stroke="${cloakColor}" stroke-width="4.5" stroke-linecap="round"/>
          <!-- Pale/Greenish Magical Hands Gripping Shaft -->
          <circle cx="39" cy="15.5" r="2.6" fill="#86efac" stroke="#14532d" stroke-width="0.7"/>
          <circle cx="41" cy="18.5" r="2.6" fill="#86efac" stroke="#14532d" stroke-width="0.7"/>

          <!-- Shoulders & Hair Streaming Back -->
          <path d="M30,36 C25,45 27,54 33,56" fill="none" stroke="#c084fc" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M50,36 C55,45 53,54 47,56" fill="none" stroke="#c084fc" stroke-width="2.5" stroke-linecap="round"/>

          <!-- Iconic Wide-Brimmed Pointed Witch Hat -->
          <ellipse cx="40" cy="34" rx="18" ry="15" fill="${hatColor}" stroke="${magicColor}" stroke-width="1.4"/>
          <!-- Hat Ribbon & Golden Buckle -->
          <ellipse cx="40" cy="34" rx="10.5" ry="9" fill="#3b0764" stroke="#facc15" stroke-width="1.3"/>
          <rect x="37" y="23.5" width="6" height="4.5" rx="1" fill="none" stroke="#facc15" stroke-width="1.4"/>
          <!-- Pointed Hat Cone Sweeping Back -->
          <path d="M30,33 C31,24 36,20 40,48 C44,20 49,24 50,33 Z" fill="${hatColor}" stroke="#a855f7" stroke-width="1"/>
          <circle cx="40" cy="48" r="2" fill="#fde047"/>
        </svg>
      </div>`;
  }

  // 2. SANTA SLEIGH / REINDEER SLEIGH
  if (q.includes('santa') || q.includes('sleigh') || q.includes('reindeer')) {
    return `
      <div class="topdown-token topdown-santa" data-vehicle="${encodeURIComponent(q)}">
        ${CUSTOM_ASSET_KEYFRAMES_CSS}
        <svg viewBox="0 0 76 96" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(220,38,38,0.65));">
          <!-- Golden Reindeer Leading at Top -->
          <ellipse cx="32" cy="18" rx="3.5" ry="9" fill="#92400e"/>
          <ellipse cx="44" cy="18" rx="3.5" ry="9" fill="#92400e"/>
          <circle cx="32" cy="8" r="1.8" fill="#ef4444" class="animera-css-glow"/>
          <circle cx="44" cy="8" r="1.5" fill="#0f172a"/>
          <!-- Golden Reins -->
          <line x1="32" y1="26" x2="30" y2="44" stroke="#facc15" stroke-width="1.2" stroke-dasharray="2 1"/>
          <line x1="44" y1="26" x2="46" y2="44" stroke="#facc15" stroke-width="1.2" stroke-dasharray="2 1"/>
          <!-- Sleigh Runners -->
          <line x1="20" y1="38" x2="20" y2="86" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="56" y1="38" x2="56" y2="86" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>
          <!-- Red & Gold Sleigh Body -->
          <rect x="23" y="42" width="30" height="40" rx="8" fill="#dc2626" stroke="#facc15" stroke-width="2"/>
          <!-- Gift Sack & Santa Hat -->
          <circle cx="38" cy="68" r="9" fill="#b45309" stroke="#fde047" stroke-width="1"/>
          <circle cx="38" cy="52" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"/>
          <circle cx="41" cy="50" r="2.5" fill="#ffffff"/>
          <!-- Magic Trail Sparks -->
          <circle cx="30" cy="90" r="2.2" fill="#fde047" class="animera-css-spark-1"/>
          <circle cx="46" cy="91" r="2.2" fill="#fde047" class="animera-css-spark-2"/>
        </svg>
      </div>`;
  }

  // 3. SUPERHERO / SUPERMAN / IRON MAN / FLYING HERO
  if (q.includes('superhero') || q.includes('superman') || q.includes('iron man') || q.includes('hero') || q.includes('fairy') || q.includes('angel')) {
    return `
      <div class="topdown-token topdown-hero" data-vehicle="${encodeURIComponent(q)}">
        ${CUSTOM_ASSET_KEYFRAMES_CSS}
        <svg viewBox="0 0 76 92" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(59,130,246,0.7));">
          <!-- Sonic Flight Aura -->
          <ellipse cx="38" cy="48" rx="22" ry="38" fill="${color}" opacity="0.18" class="animera-css-glow"/>
          <!-- Extended Flying Arms Punching Forward -->
          <rect x="27" y="6" width="6" height="22" rx="3" fill="#2563eb" stroke="#f8fafc" stroke-width="0.8"/>
          <rect x="43" y="6" width="6" height="22" rx="3" fill="#2563eb" stroke="#f8fafc" stroke-width="0.8"/>
          <circle cx="30" cy="6" r="3" fill="#fde68a"/>
          <circle cx="46" cy="6" r="3" fill="#fde68a"/>
          <!-- Heroic Cape Fluttering Behind -->
          <g class="animera-css-cape">
            <polygon points="24,28 52,28 60,82 38,74 16,82" fill="#dc2626" stroke="#facc15" stroke-width="1.2"/>
          </g>
          <!-- Shoulders & Head -->
          <ellipse cx="38" cy="28" rx="14" ry="8" fill="#1d4ed8" stroke="#facc15" stroke-width="1.2"/>
          <circle cx="38" cy="22" r="7" fill="#fde68a" stroke="#0f172a" stroke-width="1"/>
          <path d="M31,21 C32,14 44,14 45,21 Z" fill="#0f172a"/>
        </svg>
      </div>`;
  }

  // 4. MAGIC CARPET / FLYING CARPET
  if (q.includes('carpet') || q.includes('rug') || q.includes('aladdin')) {
    return `
      <div class="topdown-token topdown-carpet" data-vehicle="${encodeURIComponent(q)}">
        ${CUSTOM_ASSET_KEYFRAMES_CSS}
        <svg viewBox="0 0 72 92" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(168,85,247,0.65));">
          <g class="animera-css-cape">
            <!-- Golden Tassels on 4 Corners -->
            <circle cx="16" cy="14" r="3.5" fill="#facc15"/>
            <circle cx="56" cy="14" r="3.5" fill="#facc15"/>
            <circle cx="16" cy="78" r="3.5" fill="#facc15"/>
            <circle cx="56" cy="78" r="3.5" fill="#facc15"/>
            <!-- Ornate Persian Carpet Body -->
            <rect x="18" y="16" width="36" height="60" rx="4" fill="#7e22ce" stroke="#facc15" stroke-width="2.5"/>
            <rect x="23" y="21" width="26" height="50" rx="2" fill="none" stroke="#f43f5e" stroke-width="1.5"/>
            <polygon points="36,28 45,46 36,64 27,46" fill="#f59e0b" stroke="#fef08a" stroke-width="1"/>
            <!-- Rider on Carpet -->
            <circle cx="36" cy="46" r="6.5" fill="#f8fafc" stroke="#0f172a" stroke-width="1"/>
          </g>
        </svg>
      </div>`;
  }

  // 5. HOT AIR BALLOON / BLIMP / ZEPPELIN
  if (q.includes('balloon') || q.includes('blimp') || q.includes('airship') || q.includes('zeppelin')) {
    return `
      <div class="topdown-token topdown-balloon" data-vehicle="${encodeURIComponent(q)}">
        ${CUSTOM_ASSET_KEYFRAMES_CSS}
        <svg viewBox="0 0 80 80" class="topdown-svg" style="filter: drop-shadow(0 8px 16px rgba(0,0,0,0.65));">
          <circle cx="40" cy="40" r="30" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
          <path d="M40,10 C52,20 52,60 40,70 C28,60 28,20 40,10 Z" fill="#f59e0b"/>
          <path d="M10,40 C20,28 60,28 70,40 C60,52 20,52 10,40 Z" fill="#3b82f6" opacity="0.85"/>
          <circle cx="40" cy="40" r="8" fill="#fef08a" stroke="#0f172a" stroke-width="1.5"/>
          <polygon points="40,4 45,14 35,14" fill="#ffffff"/>
        </svg>
      </div>`;
  }

  // 6. MOTORCYCLE / BIKE / ROYAL ENFIELD / CRUISER / SCOOTER / BICYCLE / SKATEBOARD
  if (
    q.includes('royal enfield') ||
    q.includes('enfield') ||
    q.includes('bullet') ||
    q.includes('harley') ||
    q.includes('cruiser') ||
    q.includes('chopper bike')
  ) {
    const tankColor =
      q.includes('red') || q.includes('maroon') ? '#991b1b' :
      q.includes('green') || q.includes('military') ? '#3f6212' :
      q.includes('chrome') || q.includes('silver') ? '#cbd5e1' :
      q.includes('blue') ? '#1e40af' : '#18181b';
    return `
      <div class="topdown-token topdown-royalenfield" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 48 92" class="topdown-svg" style="filter: drop-shadow(0 5px 10px rgba(0,0,0,0.75));">
          <!-- Warm Vintage Headlight Cone -->
          <polygon points="24,10 12,-4 36,-4" fill="#fef08a" opacity="0.28"/>
          <!-- Front Spoked Tire & Classic Mudguard -->
          <rect x="21.5" y="2" width="5" height="22" rx="2.5" fill="#09090b" stroke="#52525b" stroke-width="0.9"/>
          <rect x="20.5" y="8" width="7" height="14" rx="3" fill="${tankColor}" stroke="#d4af37" stroke-width="0.7"/>
          <!-- Chrome Twin Front Forks & Round Vintage Headlamp -->
          <line x1="19" y1="16" x2="19" y2="28" stroke="#e4e4e7" stroke-width="2" stroke-linecap="round"/>
          <line x1="29" y1="16" x2="29" y2="28" stroke="#e4e4e7" stroke-width="2" stroke-linecap="round"/>
          <circle cx="24" cy="14" r="4.2" fill="#e4e4e7" stroke="#71717a" stroke-width="1"/>
          <circle cx="24" cy="12.5" r="3" fill="#fef08a"/>
          <!-- Wide Swept Cruiser Handlebars, Grips & Round Chrome Mirrors -->
          <path d="M5,24 Q24,17 43,24" fill="none" stroke="#e4e4e7" stroke-width="3" stroke-linecap="round"/>
          <rect x="3" y="22.5" width="5.5" height="3.2" rx="1.5" fill="#451a03"/>
          <rect x="39.5" y="22.5" width="5.5" height="3.2" rx="1.5" fill="#451a03"/>
          <circle cx="9" cy="18" r="2.6" fill="#e4e4e7" stroke="#52525b" stroke-width="0.8"/>
          <circle cx="39" cy="18" r="2.6" fill="#e4e4e7" stroke="#52525b" stroke-width="0.8"/>
          <!--Exposed Chrome Engine Cylinder Fins Protruding at Sides -->
          <rect x="14" y="34" width="20" height="9" rx="2" fill="#a1a1aa" stroke="#3f3f46" stroke-width="0.9"/>
          <line x1="14" y1="37" x2="34" y2="37" stroke="#27272a" stroke-width="1"/>
          <line x1="14" y1="40" x2="34" y2="40" stroke="#27272a" stroke-width="1"/>
          <!-- Iconic Teardrop Fuel Tank with Gold Pinstripes & Knee Pads -->
          <path d="M18,24 C15,26 15,38 18,45 L30,45 C33,38 33,26 30,24 Z" fill="${tankColor}" stroke="#facc15" stroke-width="1.2"/>
          <path d="M19.5,26 C18,28 18,36 19.5,42 L28.5,42 C30,36 30,28 28.5,26 Z" fill="none" stroke="#fde047" stroke-width="0.7" opacity="0.85"/>
          <rect x="15.5" y="31" width="2" height="8" rx="1" fill="#27272a"/>
          <rect x="30.5" y="31" width="2" height="8" rx="1" fill="#27272a"/>
          <!-- Long Chrome Thumper Peashooter Exhaust Pipe (Right Side) -->
          <path d="M30,38 L34,44 L34,82 L31.5,82 L31.5,45 Z" fill="#e4e4e7" stroke="#71717a" stroke-width="0.8"/>
          <!-- Ribbed Vintage Brown Leather Saddle & Pillion Seat -->
          <rect x="17.5" y="45" width="13" height="22" rx="5.5" fill="#78350f" stroke="#451a03" stroke-width="1.2"/>
          <line x1="19" y1="50" x2="29" y2="50" stroke="#451a03" stroke-width="1"/>
          <line x1="19" y1="55" x2="29" y2="55" stroke="#451a03" stroke-width="1"/>
          <line x1="19" y1="60" x2="29" y2="60" stroke="#451a03" stroke-width="1"/>
          <!-- Canvas / Leather Saddlebags on Rear Sides -->
          <rect x="11" y="56" width="5.5" height="15" rx="2" fill="#451a03" stroke="#d97706" stroke-width="0.8"/>
          <rect x="31.5" y="56" width="5.5" height="15" rx="2" fill="#451a03" stroke="#d97706" stroke-width="0.8"/>
          <!-- Rear Mudguard, Tire & Tail Lamp -->
          <rect x="20.5" y="67" width="7" height="15" rx="3" fill="${tankColor}" stroke="#d4af37" stroke-width="0.7"/>
          <rect x="21.5" y="72" width="5" height="17" rx="2.5" fill="#09090b" stroke="#52525b" stroke-width="0.9"/>
          <circle cx="24" cy="82" r="2.2" fill="#ef4444"/>
        </svg>
      </div>`;
  }

  if (q.includes('bike') || q.includes('cycle') || q.includes('scooter') || q.includes('vespa') || q.includes('skateboard') || q.includes('hoverboard')) {
    if (q.includes('skateboard') || q.includes('hoverboard')) {
      return `
        <div class="topdown-token topdown-skateboard" data-vehicle="${encodeURIComponent(q)}">
          <svg viewBox="0 0 48 84" class="topdown-svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.65));">
            <rect x="10" y="18" width="28" height="4" rx="2" fill="#94a3b8"/>
            <rect x="10" y="62" width="28" height="4" rx="2" fill="#94a3b8"/>
            <rect x="14" y="8" width="20" height="68" rx="10" fill="${color}" stroke="#ffffff" stroke-width="1.5"/>
            <circle cx="24" cy="42" r="8" fill="#0f172a" stroke="#facc15" stroke-width="1.5"/>
          </svg>
        </div>`;
    }
    const isScooter = q.includes('scooter') || q.includes('vespa');
    return `
      <div class="topdown-token topdown-bike" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 40 84" class="topdown-svg" style="filter: drop-shadow(0 4px 8px rgba(0,0,0,0.6));">
          <!-- Rear Wheel -->
          <rect x="18" y="54" width="4" height="24" rx="2" fill="#0f172a" stroke="#64748b" stroke-width="0.8"/>
          <!-- Rear Frame & Exhaust -->
          <line x1="20" y1="46" x2="20" y2="60" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
          <line x1="23" y1="52" x2="23" y2="70" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/>
          <!-- Seat & Rider Torso -->
          <ellipse cx="20" cy="44" rx="${isScooter ? 12 : 14}" ry="8" fill="#1e293b" stroke="${color}" stroke-width="0.8"/>
          <circle cx="20" cy="42" r="6" fill="#f59e0b" stroke="#ffffff" stroke-width="1.2"/>
          <!-- Main Chassis / Fuel Tank -->
          <path d="M16,28 C16,24 24,24 24,28 L23,38 C23,40 17,40 17,38 Z" fill="${color}"/>
          <!-- Handlebars with Grips & Mirrors -->
          <line x1="4" y1="20" x2="36" y2="20" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>
          <circle cx="5" cy="20" r="2.5" fill="#ef4444"/>
          <circle cx="35" cy="20" r="2.5" fill="#ef4444"/>
          <circle cx="8" cy="16" r="2" fill="#64748b" stroke="#ffffff" stroke-width="0.5"/>
          <circle cx="32" cy="16" r="2" fill="#64748b" stroke="#ffffff" stroke-width="0.5"/>
          <!-- Front Wheel & Headlight Beam -->
          <rect x="18" y="4" width="4" height="20" rx="2" fill="#0f172a" stroke="#64748b" stroke-width="0.8"/>
          <circle cx="20" cy="4" r="3" fill="#fef08a" opacity="0.95"/>
        </svg>
      </div>`;
  }

  // 7. AIRPLANE / JET / 1990s FIGHTER PLANE / VINTAGE BIPLANE / CONCORDE / GLIDER
  if (
    q.includes('plane') ||
    q.includes('flight') ||
    q.includes('jet') ||
    q.includes('airliner') ||
    q.includes('fighter') ||
    q.includes('glider') ||
    q.includes('f14') ||
    q.includes('f-14') ||
    q.includes('f15') ||
    q.includes('f-15') ||
    q.includes('f16') ||
    q.includes('f-16') ||
    q.includes('f18') ||
    q.includes('f-18') ||
    q.includes('f22') ||
    q.includes('f35') ||
    q.includes('mig') ||
    q.includes('sukhoi') ||
    q.includes('tomcat') ||
    q.includes('biplane') ||
    q.includes('spitfire') ||
    q.includes('bomber') ||
    q.includes('stealth')
  ) {
    const isBiplaneOrVintage = q.includes('biplane') || q.includes('spitfire') || q.includes('vintage') || q.includes('ww2') || q.includes('propeller');
    if (isBiplaneOrVintage) {
      return `
        <div class="topdown-token topdown-biplane" data-vehicle="${encodeURIComponent(q)}">
          ${CUSTOM_ASSET_KEYFRAMES_CSS}
          <svg viewBox="0 0 92 88" class="topdown-svg" style="filter: drop-shadow(0 6px 12px rgba(0,0,0,0.7));">
            <!-- Spinning Nose Propeller -->
            <ellipse cx="46" cy="5" rx="14" ry="2.2" fill="#cbd5e1" opacity="0.8" stroke="#475569" stroke-width="0.8"/>
            <circle cx="46" cy="5" r="3" fill="#dc2626"/>
            <!-- Straight Vintage Wings with Roundels -->
            <rect x="6" y="24" width="80" height="16" rx="4" fill="#3f6212" stroke="#ecfccb" stroke-width="1.2"/>
            <circle cx="18" cy="32" r="5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.5"/>
            <circle cx="18" cy="32" r="2" fill="#dc2626"/>
            <circle cx="74" cy="32" r="5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.5"/>
            <circle cx="74" cy="32" r="2" fill="#dc2626"/>
            <!-- Fuselage & Open Cockpit -->
            <path d="M40,8 L52,8 L49,78 L43,78 Z" fill="#4d7c0f" stroke="#ecfccb" stroke-width="1"/>
            <ellipse cx="46" cy="44" rx="4" ry="7" fill="#0f172a" stroke="#d97706" stroke-width="1.2"/>
            <!-- Tail Stabilizer -->
            <polygon points="30,72 62,72 56,82 36,82" fill="#3f6212" stroke="#ecfccb" stroke-width="1"/>
          </svg>
        </div>`;
    }

    const isFighter =
      q.includes('fighter') ||
      q.includes('1990') ||
      q.includes('90s') ||
      q.includes('stealth') ||
      q.includes('f14') ||
      q.includes('f-14') ||
      q.includes('f15') ||
      q.includes('f-15') ||
      q.includes('f16') ||
      q.includes('f-16') ||
      q.includes('f18') ||
      q.includes('f-18') ||
      q.includes('f22') ||
      q.includes('f35') ||
      q.includes('mig') ||
      q.includes('sukhoi') ||
      q.includes('rafale') ||
      q.includes('mirage') ||
      q.includes('tomcat') ||
      q.includes('military') ||
      q.includes('squadron');

    const isMultipleAircraft =
      /\b(multiple|many|several|squadron|squad|fleet|swarm|two|three|four|five|\d+)\b/i.test(q) ||
      /\b(fighters|jets|planes|airplanes|aircrafts)\b/i.test(q);

    if (isFighter) {
      const renderFighterUnit = () => `
        <!-- Twin Supersonic Afterburner Flame Plumes -->
        <ellipse cx="40" cy="86" rx="3.2" ry="8" fill="#f97316" class="animera-css-glow"/>
        <ellipse cx="56" cy="86" rx="3.2" ry="8" fill="#f97316" class="animera-css-glow"/>
        <ellipse cx="40" cy="84" rx="1.8" ry="5" fill="#fef08a"/>
        <ellipse cx="56" cy="84" rx="1.8" ry="5" fill="#fef08a"/>
        <!-- Wingtip Air-to-Air Sidewinder Missiles -->
        <line x1="8" y1="50" x2="8" y2="68" stroke="#f8fafc" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="8" cy="49" r="1.5" fill="#ef4444"/>
        <line x1="88" y1="50" x2="88" y2="68" stroke="#f8fafc" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="88" cy="49" r="1.5" fill="#ef4444"/>
        <!-- 1990s F-14 / F-15 Swept Delta Wing Airframe & Side Intakes -->
        <polygon points="48,2 53,18 58,28 88,56 88,65 59,62 59,78 48,74 37,78 37,62 8,65 8,56 38,28 43,18" fill="#475569" stroke="#cbd5e1" stroke-width="1.4"/>
        <!-- Tactical Gray Camo Panels & Air Intakes -->
        <polygon points="36,28 42,26 42,68 35,68" fill="#334155" stroke="#94a3b8" stroke-width="0.7"/>
        <polygon points="60,28 54,26 54,68 61,68" fill="#334155" stroke="#94a3b8" stroke-width="0.7"/>
        <polygon points="22,50 36,38 36,56 18,58" fill="#64748b" opacity="0.75"/>
        <polygon points="74,50 60,38 60,56 78,58" fill="#64748b" opacity="0.75"/>
        <!-- Twin Angled Vertical Tail Stabilizers & Horizontal Tailplanes -->
        <polygon points="37,68 22,82 24,86 41,78" fill="#334155" stroke="#94a3b8" stroke-width="1"/>
        <polygon points="59,68 74,82 72,86 55,78" fill="#334155" stroke="#94a3b8" stroke-width="1"/>
        <line x1="38" y1="64" x2="36" y2="80" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="58" y1="64" x2="60" y2="80" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Twin Jet Exhaust Nozzles -->
        <rect x="37" y="75" width="6" height="5" rx="1" fill="#0f172a" stroke="#94a3b8" stroke-width="0.8"/>
        <rect x="53" y="75" width="6" height="5" rx="1" fill="#0f172a" stroke="#94a3b8" stroke-width="0.8"/>
        <!-- Nose Cone Radome & Pitot Tube -->
        <polygon points="48,2 44,15 52,15" fill="#1e293b"/>
        <!-- Gold-Tinted Bubble Fighter Canopy -->
        <ellipse cx="48" cy="27" rx="3.8" ry="11" fill="#38bdf8" opacity="0.9" stroke="#fde047" stroke-width="1"/>
        <line x1="44.5" y1="25" x2="51.5" y2="25" stroke="#1e293b" stroke-width="1"/>
      `;

      if (isMultipleAircraft) {
        return `
          <div class="topdown-token topdown-fighter-squadron" data-vehicle="${encodeURIComponent(q)}">
            ${CUSTOM_ASSET_KEYFRAMES_CSS}
            <svg viewBox="0 0 136 136" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(0,0,0,0.85));">
              <!-- Lead Fighter Jet (Front Center of V-Formation) -->
              <g transform="translate(41, 4) scale(0.56)">
                ${renderFighterUnit()}
              </g>
              <!-- Left Wingman Fighter Jet (Rear Left of V-Formation) -->
              <g transform="translate(4, 62) scale(0.52)">
                ${renderFighterUnit()}
              </g>
              <!-- Right Wingman Fighter Jet (Rear Right of V-Formation) -->
              <g transform="translate(78, 62) scale(0.52)">
                ${renderFighterUnit()}
              </g>
            </svg>
          </div>`;
      }

      return `
        <div class="topdown-token topdown-fighter" data-vehicle="${encodeURIComponent(q)}">
          ${CUSTOM_ASSET_KEYFRAMES_CSS}
          <svg viewBox="0 0 96 96" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(0,0,0,0.8));">
            ${renderFighterUnit()}
          </svg>
        </div>`;
    }

    const renderAirlinerUnit = () => `
      <!-- Main Swept Wings -->
      <polygon points="48,34 2,56 4,50 48,26" fill="${sec}" stroke="#94a3b8" stroke-width="0.8"/>
      <polygon points="48,34 94,56 92,50 48,26" fill="${sec}" stroke="#94a3b8" stroke-width="0.8"/>
      <!-- Wing Accents -->
      <polygon points="12,54 2,56 4,50 14,48" fill="${color}"/>
      <polygon points="84,54 94,56 92,50 82,48" fill="${color}"/>
      <!-- Wing Turbines -->
      <rect x="26" y="42" width="6" height="15" rx="3" fill="#334155" stroke="#64748b" stroke-width="0.5"/>
      <rect x="64" y="42" width="6" height="15" rx="3" fill="#334155" stroke="#64748b" stroke-width="0.5"/>
      <!-- Horizontal Stabilizers -->
      <polygon points="48,78 30,88 32,85 48,74" fill="${sec}"/>
      <polygon points="48,78 66,88 64,85 48,74" fill="${sec}"/>
      <!-- Main Fuselage -->
      <ellipse cx="48" cy="48" rx="5.5" ry="42" fill="${sec}" stroke="#64748b" stroke-width="0.8"/>
      <!-- Cockpit Windshield -->
      <ellipse cx="48" cy="18" rx="3" ry="4" fill="#0284c7" stroke="#ffffff" stroke-width="0.5"/>
    `;

    if (isMultipleAircraft) {
      return `
        <div class="topdown-token topdown-plane-squadron" data-vehicle="${encodeURIComponent(q)}">
          <svg viewBox="0 0 136 136" class="topdown-svg" style="filter: drop-shadow(0 8px 16px rgba(0,0,0,0.75));">
            <g transform="translate(41, 4) scale(0.56)">${renderAirlinerUnit()}</g>
            <g transform="translate(4, 62) scale(0.52)">${renderAirlinerUnit()}</g>
            <g transform="translate(78, 62) scale(0.52)">${renderAirlinerUnit()}</g>
          </svg>
        </div>`;
    }

    return `
      <div class="topdown-token topdown-plane" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 96 96" class="topdown-svg" style="filter: drop-shadow(0 8px 16px rgba(0,0,0,0.65));">
          ${renderAirlinerUnit()}
        </svg>
      </div>`;
  }

  // 8. HELICOPTER / COPTER / DRONE
  if (q.includes('helicopter') || q.includes('chopper') || q.includes('drone')) {
    const isMultipleHeli =
      /\b(multiple|many|several|squadron|squad|fleet|swarm|two|three|four|five|\d+)\b/i.test(q) ||
      /\b(helicopters|choppers|drones)\b/i.test(q);
    const renderHeliUnit = () => `
      <!-- Tail Boom & Rotor -->
      <line x1="40" y1="45" x2="40" y2="76" stroke="#475569" stroke-width="3" stroke-linecap="round"/>
      <line x1="33" y1="76" x2="47" y2="76" stroke="#94a3b8" stroke-width="2"/>
      <!-- Cabin Body -->
      <ellipse cx="40" cy="38" rx="9" ry="18" fill="${color}" stroke="#1e293b" stroke-width="1.2"/>
      <!-- Bubble Windshield -->
      <ellipse cx="40" cy="26" rx="7" ry="8" fill="#38bdf8" opacity="0.85"/>
      <!-- Spinning Main Rotor Blades -->
      <circle cx="40" cy="36" r="32" fill="none" stroke="${sec}" stroke-width="0.8" stroke-dasharray="4 6" opacity="0.6"/>
      <g class="animera-css-rotor">
        <line x1="8" y1="36" x2="72" y2="36" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
        <line x1="40" y1="4" x2="40" y2="68" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
      </g>
      <circle cx="40" cy="36" r="4" fill="#0f172a" stroke="#f59e0b" stroke-width="1.5"/>
    `;
    if (isMultipleHeli) {
      return `
        <div class="topdown-token topdown-heli-squadron" data-vehicle="${encodeURIComponent(q)}">
          ${CUSTOM_ASSET_KEYFRAMES_CSS}
          <svg viewBox="0 0 130 130" class="topdown-svg" style="filter: drop-shadow(0 6px 12px rgba(0,0,0,0.75));">
            <g transform="translate(42, 4) scale(0.58)">${renderHeliUnit()}</g>
            <g transform="translate(6, 58) scale(0.54)">${renderHeliUnit()}</g>
            <g transform="translate(78, 58) scale(0.54)">${renderHeliUnit()}</g>
          </svg>
        </div>`;
    }
    return `
      <div class="topdown-token topdown-heli" data-vehicle="${encodeURIComponent(q)}">
        ${CUSTOM_ASSET_KEYFRAMES_CSS}
        <svg viewBox="0 0 80 80" class="topdown-svg" style="filter: drop-shadow(0 6px 12px rgba(0,0,0,0.6));">
          ${renderHeliUnit()}
        </svg>
      </div>`;
  }

  // 9. SHIP / BOAT / YACHT / CRUISE / SUBMARINE / FERRY / PIRATE SHIP / SAILBOAT / KAYAK / SURFBOARD
  if (
    q.includes('ship') ||
    q.includes('boat') ||
    q.includes('yacht') ||
    q.includes('vessel') ||
    q.includes('ferry') ||
    q.includes('submarine') ||
    q.includes('cruise') ||
    q.includes('sail') ||
    q.includes('pirate') ||
    q.includes('kayak') ||
    q.includes('canoe') ||
    q.includes('surfboard') ||
    q.includes('surfer')
  ) {
    if (q.includes('submarine')) {
      return `
        <div class="topdown-token topdown-sub" data-vehicle="${encodeURIComponent(q)}">
          <svg viewBox="0 0 40 96" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(0,0,0,0.8));">
            <ellipse cx="20" cy="48" rx="8" ry="44" fill="#0f172a" stroke="${color}" stroke-width="1.5"/>
            <rect x="17" y="38" width="6" height="20" rx="3" fill="#334155"/>
            <circle cx="20" cy="44" r="2.5" fill="#38bdf8"/>
            <line x1="8" y1="84" x2="32" y2="84" stroke="#475569" stroke-width="2.5"/>
            <circle cx="20" cy="92" r="3" fill="#f59e0b"/>
          </svg>
        </div>`;
    }
    if (q.includes('pirate') || q.includes('sailboat') || q.includes('galleon')) {
      return `
        <div class="topdown-token topdown-pirateship" data-vehicle="${encodeURIComponent(q)}">
          ${CUSTOM_ASSET_KEYFRAMES_CSS}
          <svg viewBox="0 0 60 100" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(0,0,0,0.7));">
            <!-- Wooden Galleon Hull -->
            <path d="M30,4 C16,20 14,48 16,88 C18,94 42,94 44,88 C46,48 44,20 30,4 Z" fill="#78350f" stroke="#f59e0b" stroke-width="1.5"/>
            <rect x="20" y="24" width="20" height="54" rx="3" fill="#92400e"/>
            <!-- Billowing Sails -->
            <g class="animera-css-cape">
              <path d="M10,32 Q30,22 50,32 Q30,28 10,32 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
              <path d="M8,54 Q30,42 52,54 Q30,48 8,54 Z" fill="${q.includes('pirate') ? '#1e293b' : '#f8fafc'}" stroke="#f59e0b" stroke-width="1.5"/>
              <path d="M12,74 Q30,64 48,74 Q30,70 12,74 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
            </g>
            <circle cx="30" cy="52" r="3.5" fill="#f8fafc"/>
          </svg>
        </div>`;
    }

    return `
      <div class="topdown-token topdown-ship" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 46 100" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(0,0,0,0.6));">
          <!-- Sleek Nautical Hull -->
          <path d="M23,3 C12,18 8,44 8,88 C8,94 38,94 38,88 C38,44 34,18 23,3 Z" fill="#1e293b" stroke="${color}" stroke-width="1.5"/>
          <!-- Teak Wood Bow Deck -->
          <polygon points="23,9 14,28 32,28" fill="#d97706" opacity="0.9"/>
          <!-- Superstructure / Wheelhouse Cabins -->
          <rect x="13" y="32" width="20" height="40" rx="4" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.8"/>
          <rect x="16" y="38" width="14" height="12" rx="3" fill="#0284c7"/>
          <ellipse cx="23" cy="58" rx="3" ry="5" fill="#ef4444"/>
          <!-- Helipad on Stern -->
          <circle cx="23" cy="82" r="5" fill="#334155" stroke="#f8fafc" stroke-width="1"/>
          <text x="23" y="84" font-size="4.5" font-weight="900" text-anchor="middle" fill="#f8fafc">H</text>
        </svg>
      </div>`;
  }

  // 10. JEEP / 4x4 / SUV / SPORTS CAR / F1 / CAR / TAXI / BUS / TRUCK / AMBULANCE / POLICE / TANK
  if (
    q.includes('jeep') ||
    q.includes('wrangler') ||
    q.includes('thar') ||
    q.includes('4x4') ||
    q.includes('offroad') ||
    q.includes('off-road') ||
    q.includes('hummer') ||
    q.includes('defender') ||
    q.includes('land rover') ||
    q.includes('landrover') ||
    q.includes('g-wagon') ||
    q.includes('gwagon') ||
    q.includes('bronco') ||
    q.includes('safari')
  ) {
    const jeepBodyColor =
      q.includes('red') ? '#b91c1c' :
      q.includes('yellow') || q.includes('sand') || q.includes('desert') ? '#d97706' :
      q.includes('black') ? '#1e293b' :
      q.includes('blue') ? '#1d4ed8' :
      q.includes('white') ? '#f1f5f9' : '#3f6212'; // Classic Olive Drab / Trail Green
    const fenderColor = '#0f172a';
    return `
      <div class="topdown-token topdown-jeep" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 56 92" class="topdown-svg" style="filter: drop-shadow(0 5px 12px rgba(0,0,0,0.75));">
          <!-- Dual Off-Road Headlight Beams -->
          <polygon points="17,8 9,-4 23,-4" fill="#fef08a" opacity="0.26"/>
          <polygon points="39,8 33,-4 47,-4" fill="#fef08a" opacity="0.26"/>
          <!-- Heavy-Duty Front Steel Bull Bar & Winch Bumper -->
          <rect x="11" y="5" width="34" height="5" rx="2" fill="#1e293b" stroke="#64748b" stroke-width="1"/>
          <rect x="23" y="3.5" width="10" height="4" rx="1" fill="#334155" stroke="#ef4444" stroke-width="0.7"/>
          <!-- Chunky Protruding 4x4 Mud-Terrain Tires & Flared Fenders -->
          <rect x="4" y="14" width="7" height="19" rx="2.5" fill="#09090b" stroke="#475569" stroke-width="1"/>
          <rect x="45" y="14" width="7" height="19" rx="2.5" fill="#09090b" stroke="#475569" stroke-width="1"/>
          <rect x="4" y="55" width="7" height="19" rx="2.5" fill="#09090b" stroke="#475569" stroke-width="1"/>
          <rect x="45" y="55" width="7" height="19" rx="2.5" fill="#09090b" stroke="#475569" stroke-width="1"/>
          <!-- Flared Black Wheel Arches -->
          <rect x="8" y="13" width="5" height="21" rx="2" fill="${fenderColor}"/>
          <rect x="43" y="13" width="5" height="21" rx="2" fill="${fenderColor}"/>
          <rect x="8" y="54" width="5" height="21" rx="2" fill="${fenderColor}"/>
          <rect x="43" y="54" width="5" height="21" rx="2" fill="${fenderColor}"/>
          <!-- Boxy Rugged Jeep Body Shell -->
          <rect x="11" y="9" width="34" height="69" rx="4" fill="${jeepBodyColor}" stroke="#0f172a" stroke-width="1.6"/>
          <!-- Iconic Jeep Hood with Power Dome, Latches & Louvers -->
          <path d="M15,11 L41,11 L42,29 L14,29 Z" fill="${jeepBodyColor}" stroke="#1e293b" stroke-width="1"/>
          <rect x="20" y="14" width="16" height="12" rx="2" fill="#0f172a" opacity="0.22"/>
          <line x1="23" y1="17" x2="33" y2="17" stroke="#0f172a" stroke-width="1.2"/>
          <line x1="23" y1="20" x2="33" y2="20" stroke="#0f172a" stroke-width="1.2"/>
          <!-- Round Front Headlamps at Grille Edge -->
          <circle cx="16" cy="10" r="2.8" fill="#fef08a" stroke="#0f172a" stroke-width="0.8"/>
          <circle cx="40" cy="10" r="2.8" fill="#fef08a" stroke="#0f172a" stroke-width="0.8"/>
          <!-- Flat Fold-Down Windshield Frame -->
          <polygon points="13,29 43,29 41,36 15,36" fill="#38bdf8" opacity="0.88" stroke="#0f172a" stroke-width="1.2"/>
          <!-- Open-Top Roll Cage & Expedition Roof Rack Bars -->
          <rect x="14" y="36" width="28" height="36" rx="2" fill="#0f172a" opacity="0.78"/>
          <!-- Seats Inside Cabin -->
          <rect x="16" y="39" width="10" height="9" rx="2" fill="#78350f"/>
          <rect x="30" y="39" width="10" height="9" rx="2" fill="#78350f"/>
          <rect x="16" y="52" width="24" height="8" rx="2" fill="#78350f"/>
          <!-- Tubular Roll Cage Bars Overhead -->
          <line x1="15" y1="36" x2="15" y2="72" stroke="#cbd5e1" stroke-width="2.2"/>
          <line x1="41" y1="36" x2="41" y2="72" stroke="#cbd5e1" stroke-width="2.2"/>
          <line x1="14" y1="48" x2="42" y2="48" stroke="#cbd5e1" stroke-width="2.2"/>
          <line x1="14" y1="63" x2="42" y2="63" stroke="#cbd5e1" stroke-width="2.2"/>
          <!-- Side Mirrors -->
          <rect x="6" y="29" width="5" height="3.5" rx="1" fill="#0f172a"/>
          <rect x="45" y="29" width="5" height="3.5" rx="1" fill="#0f172a"/>
          <!-- Iconic Rear Tailgate-Mounted Full-Size Spare Tire -->
          <rect x="19" y="76" width="18" height="8" rx="3" fill="#09090b" stroke="#64748b" stroke-width="1.2"/>
          <line x1="23" y1="76" x2="23" y2="84" stroke="#334155" stroke-width="1"/>
          <line x1="28" y1="76" x2="28" y2="84" stroke="#334155" stroke-width="1"/>
          <line x1="33" y1="76" x2="33" y2="84" stroke="#334155" stroke-width="1"/>
          <!-- Rear Brake Lights -->
          <rect x="12" y="76" width="4.5" height="2.5" rx="1" fill="#ef4444"/>
          <rect x="39.5" y="76" width="4.5" height="2.5" rx="1" fill="#ef4444"/>
        </svg>
      </div>`;
  }

  if (
    q.includes('tuk tuk') ||
    q.includes('tuktuk') ||
    q.includes('rickshaw') ||
    q.includes('auto rickshaw') ||
    q.includes('autorickshaw')
  ) {
    return `
      <div class="topdown-token topdown-rickshaw" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 48 84" class="topdown-svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.65));">
          <!-- Single Front Wheel & Mudguard -->
          <rect x="21" y="4" width="6" height="14" rx="3" fill="#0f172a" stroke="#64748b" stroke-width="0.8"/>
          <!-- Rear Wheels -->
          <rect x="6" y="54" width="5" height="16" rx="2" fill="#0f172a"/>
          <rect x="37" y="54" width="5" height="16" rx="2" fill="#0f172a"/>
          <!-- Tapered Green & Yellow Tuk-Tuk Body -->
          <path d="M24,10 L38,28 L40,72 C40,76 8,76 8,72 L10,28 Z" fill="#16a34a" stroke="#0f172a" stroke-width="1.5"/>
          <path d="M24,10 L36,28 L12,28 Z" fill="#facc15" stroke="#0f172a" stroke-width="1.2"/>
          <!-- Curved Windshield -->
          <path d="M13,26 Q24,20 35,26" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>
          <!-- Yellow Canvas Roof Canopy -->
          <rect x="11" y="29" width="26" height="40" rx="6" fill="#facc15" stroke="#ca8a04" stroke-width="1.2"/>
          <circle cx="24" cy="10" r="2.5" fill="#fef08a"/>
        </svg>
      </div>`;
  }

  if (
    q.includes('f1') ||
    q.includes('formula 1') ||
    q.includes('formula one') ||
    q.includes('race car') ||
    q.includes('racecar') ||
    q.includes('ferrari') ||
    q.includes('lamborghini') ||
    q.includes('porsche') ||
    q.includes('bugatti') ||
    q.includes('mclaren') ||
    q.includes('supercar') ||
    q.includes('sports car') ||
    q.includes('sportscar') ||
    q.includes('mustang')
  ) {
    const isOpenWheelF1 = q.includes('f1') || q.includes('formula');
    const raceColor =
      q.includes('blue') ? '#2563eb' :
      q.includes('yellow') || q.includes('lamborghini') ? '#eab308' :
      q.includes('orange') || q.includes('mclaren') ? '#f97316' :
      q.includes('green') ? '#10b981' : '#dc2626';
    if (isOpenWheelF1) {
      return `
        <div class="topdown-token topdown-f1" data-vehicle="${encodeURIComponent(q)}">
          <svg viewBox="0 0 56 96" class="topdown-svg" style="filter: drop-shadow(0 5px 12px rgba(0,0,0,0.75));">
            <!-- Front Wing Assembly -->
            <polygon points="8,10 48,10 44,16 12,16" fill="#0f172a" stroke="${raceColor}" stroke-width="1.2"/>
            <!-- Exposed Wide Slick Tires -->
            <rect x="4" y="18" width="9" height="18" rx="3" fill="#09090b" stroke="#475569" stroke-width="1"/>
            <rect x="43" y="18" width="9" height="18" rx="3" fill="#09090b" stroke="#475569" stroke-width="1"/>
            <rect x="3" y="64" width="10" height="20" rx="3" fill="#09090b" stroke="#475569" stroke-width="1"/>
            <rect x="43" y="64" width="10" height="20" rx="3" fill="#09090b" stroke="#475569" stroke-width="1"/>
            <!-- Suspension Wishbones -->
            <line x1="13" y1="27" x2="24" y2="27" stroke="#94a3b8" stroke-width="2"/>
            <line x1="43" y1="27" x2="32" y2="27" stroke="#94a3b8" stroke-width="2"/>
            <!-- F1 Nose Cone & Sidepods -->
            <path d="M28,4 L33,34 L42,42 L39,74 L32,84 L24,84 L17,74 L14,42 L23,34 Z" fill="${raceColor}" stroke="#ffffff" stroke-width="1"/>
            <!-- Halo & Driver Helmet -->
            <ellipse cx="28" cy="48" rx="4.5" ry="9" fill="#0f172a"/>
            <circle cx="28" cy="49" r="3.5" fill="#fde047" stroke="#ffffff" stroke-width="0.8"/>
            <!-- Rear Wing Spoiler -->
            <rect x="12" y="82" width="32" height="7" rx="2" fill="#0f172a" stroke="${raceColor}" stroke-width="1.2"/>
          </svg>
        </div>`;
    }
    return `
      <div class="topdown-token topdown-supercar" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 48 88" class="topdown-svg" style="filter: drop-shadow(0 5px 12px rgba(0,0,0,0.75));">
          <!-- Aerodynamic Wide Supercar Body -->
          <path d="M24,4 C13,6 8,16 8,28 L7,72 C7,80 14,84 24,84 C34,84 41,80 41,72 L40,28 C40,16 35,6 24,4 Z" fill="${raceColor}" stroke="#0f172a" stroke-width="1.5"/>
          <!-- Center Racing Stripes -->
          <line x1="22" y1="5" x2="22" y2="83" stroke="#ffffff" stroke-width="1.6" opacity="0.85"/>
          <line x1="26" y1="5" x2="26" y2="83" stroke="#ffffff" stroke-width="1.6" opacity="0.85"/>
          <!-- Wrap-Around Cockpit Glass & Rear Engine Louvers -->
          <path d="M12,28 Q24,21 36,28 L33,52 L15,52 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="0.8"/>
          <line x1="17" y1="58" x2="31" y2="58" stroke="#0f172a" stroke-width="1.5"/>
          <line x1="17" y1="63" x2="31" y2="63" stroke="#0f172a" stroke-width="1.5"/>
          <line x1="17" y1="68" x2="31" y2="68" stroke="#0f172a" stroke-width="1.5"/>
          <!-- Carbon Rear Wing Spoiler -->
          <rect x="9" y="76" width="30" height="4.5" rx="1.5" fill="#0f172a" stroke="#cbd5e1" stroke-width="0.7"/>
          <!-- LED Headlights -->
          <polygon points="10,14 16,10 15,17" fill="#fef08a"/>
          <polygon points="38,14 32,10 33,17" fill="#fef08a"/>
        </svg>
      </div>`;
  }

  if (
    q.includes('car') ||
    q.includes('taxi') ||
    q.includes('cab') ||
    q.includes('suv') ||
    q.includes('sedan') ||
    q.includes('pickup') ||
    q.includes('cybertruck') ||
    q.includes('bus') ||
    q.includes('truck') ||
    q.includes('lorry') ||
    q.includes('van') ||
    q.includes('convertible') ||
    q.includes('coupe') ||
    q.includes('ambulance') ||
    q.includes('police') ||
    q.includes('tank') ||
    q.includes('tractor') ||
    q.includes('chariot') ||
    q.includes('carriage')
  ) {
    if (q.includes('tank')) {
      return `
        <div class="topdown-token topdown-tank" data-vehicle="${encodeURIComponent(q)}">
          <svg viewBox="0 0 56 96" class="topdown-svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.7));">
            <rect x="6" y="18" width="10" height="68" rx="3" fill="#1e293b" stroke="#475569" stroke-width="1"/>
            <rect x="40" y="18" width="10" height="68" rx="3" fill="#1e293b" stroke="#475569" stroke-width="1"/>
            <rect x="12" y="22" width="32" height="60" rx="4" fill="#3f6212" stroke="#65a30d" stroke-width="1.5"/>
            <rect x="25" y="2" width="6" height="44" rx="2" fill="#365314" stroke="#84cc16" stroke-width="1"/>
            <circle cx="28" cy="50" r="12" fill="#4d7c0f" stroke="#84cc16" stroke-width="1.5"/>
          </svg>
        </div>`;
    }
    if (q.includes('pickup') || q.includes('cybertruck')) {
      const truckCol = q.includes('cybertruck') ? '#94a3b8' : color;
      return `
        <div class="topdown-token topdown-pickup" data-vehicle="${encodeURIComponent(q)}">
          <svg viewBox="0 0 48 90" class="topdown-svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.7));">
            <rect x="8" y="6" width="32" height="78" rx="5" fill="${truckCol}" stroke="#0f172a" stroke-width="1.5"/>
            <polygon points="11,22 37,22 35,14 13,14" fill="#38bdf8" opacity="0.88"/>
            <rect x="11" y="22" width="26" height="22" rx="2" fill="#1e293b"/>
            <!-- Open Pickup Cargo Bed with Ribbed Floor -->
            <rect x="11" y="46" width="26" height="34" rx="2" fill="#0f172a" stroke="#475569" stroke-width="1"/>
            <line x1="16" y1="48" x2="16" y2="78" stroke="#334155" stroke-width="1.2"/>
            <line x1="24" y1="48" x2="24" y2="78" stroke="#334155" stroke-width="1.2"/>
            <line x1="32" y1="48" x2="32" y2="78" stroke="#334155" stroke-width="1.2"/>
          </svg>
        </div>`;
    }
    const isBus = q.includes('bus') || q.includes('truck') || q.includes('lorry') || q.includes('ambulance');
    if (isBus) {
      return `
        <div class="topdown-token topdown-bus" data-vehicle="${encodeURIComponent(q)}">
          <svg viewBox="0 0 44 96" class="topdown-svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.6));">
            <rect x="6" y="6" width="32" height="84" rx="6" fill="${q.includes('ambulance') ? '#f8fafc' : color}" stroke="#0f172a" stroke-width="1.5"/>
            <rect x="9" y="10" width="26" height="10" rx="3" fill="#38bdf8"/>
            <rect x="9" y="24" width="26" height="54" rx="2" fill="#334155" opacity="0.6"/>
            <rect x="4" y="20" width="3" height="12" fill="#0f172a"/>
            <rect x="37" y="20" width="3" height="12" fill="#0f172a"/>
            <rect x="4" y="68" width="3" height="12" fill="#0f172a"/>
            <rect x="37" y="68" width="3" height="12" fill="#0f172a"/>
          </svg>
        </div>`;
    }

    return `
      <div class="topdown-token topdown-car" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 42 80" class="topdown-svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.6));">
          <rect x="7" y="8" width="28" height="64" rx="9" fill="${color}" stroke="#0f172a" stroke-width="1.5"/>
          <rect x="11" y="22" width="20" height="32" rx="4" fill="#0f172a"/>
          <polygon points="12,22 30,22 27,15 15,15" fill="#38bdf8" opacity="0.85"/>
          <polygon points="12,54 30,54 27,60 15,60" fill="#ef4444" opacity="0.85"/>
          <circle cx="11" cy="10" r="3.5" fill="#fef08a"/>
          <circle cx="31" cy="10" r="3.5" fill="#fef08a"/>
          <circle cx="11" cy="70" r="3" fill="#ef4444"/>
          <circle cx="31" cy="70" r="3" fill="#ef4444"/>
          <rect x="4" y="20" width="3" height="6" rx="1.5" fill="${color}"/>
          <rect x="35" y="20" width="3" height="6" rx="1.5" fill="${color}"/>
        </svg>
      </div>`;
  }

  // 11. BIRD / EAGLE / HAWK / DRAGON / OWL / BUTTERFLY / BEE / BAT / PEGASUS
  if (
    q.includes('bird') ||
    q.includes('eagle') ||
    q.includes('hawk') ||
    q.includes('falcon') ||
    q.includes('dragon') ||
    q.includes('owl') ||
    q.includes('butterfly') ||
    q.includes('bee') ||
    q.includes('bat') ||
    q.includes('pegasus')
  ) {
    const isDragon = q.includes('dragon');
    return `
      <div class="topdown-token topdown-bird" data-vehicle="${encodeURIComponent(q)}">
        ${CUSTOM_ASSET_KEYFRAMES_CSS}
        <svg viewBox="0 0 100 84" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(0,0,0,0.65));">
          <ellipse cx="50" cy="44" rx="${isDragon ? 9 : 7}" ry="20" fill="${isDragon ? '#047857' : '#3b2314'}"/>
          <polygon points="44,60 50,82 56,60" fill="${sec}" stroke="#94a3b8" stroke-width="0.6"/>
          <g class="animera-css-wings">
            <path d="M46,38 C28,28 10,18 2,4 C4,24 16,42 32,48 C40,51 45,44 46,38 Z" fill="${isDragon ? '#10b981' : '#5c381c'}" stroke="${color}" stroke-width="1"/>
            <path d="M54,38 C72,28 90,18 98,4 C96,24 84,42 68,48 C60,51 55,44 54,38 Z" fill="${isDragon ? '#10b981' : '#5c381c'}" stroke="${color}" stroke-width="1"/>
          </g>
          <circle cx="50" cy="22" r="6.5" fill="${sec}" stroke="#cbd5e1" stroke-width="0.8"/>
          <polygon points="48,16 50,6 52,16" fill="#f59e0b"/>
          <circle cx="48" cy="20" r="1.5" fill="#0f172a"/>
          <circle cx="52" cy="20" r="1.5" fill="#0f172a"/>
        </svg>
      </div>`;
  }

  // 12. TRAIN / RAIL / METRO
  if (q.includes('train') || q.includes('rail') || q.includes('metro') || q.includes('locomotive')) {
    return `
      <div class="topdown-token topdown-train" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 36 96" class="topdown-svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.6));">
          <rect x="6" y="4" width="24" height="88" rx="8" fill="#1e293b" stroke="${color}" stroke-width="1.5"/>
          <rect x="8" y="8" width="20" height="12" rx="3" fill="#38bdf8"/>
          <line x1="6" y1="28" x2="30" y2="28" stroke="#475569" stroke-width="2"/>
          <line x1="6" y1="56" x2="30" y2="56" stroke="#475569" stroke-width="2"/>
          <line x1="18" y1="28" x2="18" y2="80" stroke="#f59e0b" stroke-width="2"/>
          <circle cx="18" cy="7" r="3" fill="#fef08a"/>
        </svg>
      </div>`;
  }

  // 13. PERSON / WALKER / RUNNER / HIKER / SWIMMER / TOURIST / NINJA / KNIGHT / ROBOT / GHOST / ARMY SOLDIERS
  if (
    q.includes('person') ||
    q.includes('people') ||
    q.includes('human') ||
    q.includes('man') ||
    q.includes('men') ||
    q.includes('woman') ||
    q.includes('walker') ||
    q.includes('walking') ||
    q.includes('runner') ||
    q.includes('running') ||
    q.includes('hiker') ||
    q.includes('hiking') ||
    q.includes('traveler') ||
    q.includes('tourist') ||
    q.includes('boy') ||
    q.includes('girl') ||
    q.includes('soldier') ||
    q.includes('soilder') ||
    q.includes('army') ||
    q.includes('troop') ||
    q.includes('battalion') ||
    q.includes('infantry') ||
    q.includes('commando') ||
    q.includes('squad') ||
    q.includes('swimmer') ||
    q.includes('ninja') ||
    q.includes('knight') ||
    q.includes('robot') ||
    q.includes('ghost')
  ) {
    if (q.includes('ghost')) {
      return `
        <div class="topdown-token topdown-ghost" data-vehicle="${encodeURIComponent(q)}">
          ${CUSTOM_ASSET_KEYFRAMES_CSS}
          <svg viewBox="0 0 64 80" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(255,255,255,0.65));">
            <path d="M32,10 C16,10 14,28 14,66 L22,58 L32,68 L42,58 L50,66 C50,28 48,10 32,10 Z" fill="#f8fafc" opacity="0.92" stroke="#38bdf8" stroke-width="1.5" class="animera-css-cape"/>
            <circle cx="26" cy="24" r="3" fill="#0f172a"/>
            <circle cx="38" cy="24" r="3" fill="#0f172a"/>
          </svg>
        </div>`;
    }

    const isArmyOrSoldier =
      q.includes('soldier') ||
      q.includes('soilder') ||
      q.includes('army') ||
      q.includes('troop') ||
      q.includes('battalion') ||
      q.includes('infantry') ||
      q.includes('commando') ||
      q.includes('military') ||
      q.includes('squad');

    const isMultipleGroup =
      q.includes('multiple') ||
      q.includes('soldiers') ||
      q.includes('soilders') ||
      q.includes('troops') ||
      q.includes('people') ||
      q.includes('men') ||
      q.includes('walkers') ||
      q.includes('runners') ||
      q.includes('squad') ||
      q.includes('battalion') ||
      q.includes('platoon') ||
      q.includes('group') ||
      q.includes('crowd') ||
      q.includes('army') ||
      /\b(two|three|four|five|six|many|several|\d+)\b/i.test(q);

    if (isArmyOrSoldier) {
      const renderSoldierUnit = (cx: number, cy: number, delay = '0s', scale = 1) => `
        <g transform="translate(${cx}, ${cy}) scale(${scale})" class="animera-soldier-unit" style="animation: animeraSoldierMarch 0.55s ease-in-out ${delay} infinite alternate;">
          <!-- Marching Combat Boots (Alternating Stride) -->
          <ellipse cx="-6" cy="-12" rx="3.2" ry="5.5" fill="#1c1917" stroke="#57534e" stroke-width="0.7"/>
          <ellipse cx="6" cy="11" rx="3.2" ry="5.5" fill="#1c1917" stroke="#57534e" stroke-width="0.7"/>
          <!-- Tactical Assault Rifle Barrel Pointing Forward (North / 0°) -->
          <line x1="7" y1="-22" x2="7" y2="2" stroke="#09090b" stroke-width="2.6" stroke-linecap="round"/>
          <rect x="5.2" y="-14" width="3.6" height="9" rx="1" fill="#27272a" stroke="#71717a" stroke-width="0.5"/>
          <circle cx="7" cy="-22.5" r="1.1" fill="#ef4444"/>
          <!-- Camo Rucksack / Tactical Backpack at Rear -->
          <rect x="-8.5" y="4" width="17" height="10" rx="3" fill="#365314" stroke="#1a2e05" stroke-width="1"/>
          <line x1="-5" y1="4" x2="-5" y2="14" stroke="#a3e635" stroke-width="0.8" opacity="0.6"/>
          <line x1="5" y1="4" x2="5" y2="14" stroke="#a3e635" stroke-width="0.8" opacity="0.6"/>
          <!-- Olive Drab / Camo Broad Shoulders & Arms Holding Rifle -->
          <path d="M-12,-2 C-12,-7 12,-7 12,-2 L10,6 C10,9 -10,9 -10,6 Z" fill="#4d7c0f" stroke="#ecfccb" stroke-width="0.9"/>
          <path d="M-11,-1 Q-9,-11 5,-11" fill="none" stroke="#3f6212" stroke-width="4" stroke-linecap="round"/>
          <path d="M11,-1 Q11,-10 7,-13" fill="none" stroke="#3f6212" stroke-width="4" stroke-linecap="round"/>
          <!-- ballistic Kevlar Camo Helmet (Overhead Dome + Camo Netting Band) -->
          <circle cx="0" cy="-1" r="8.2" fill="#3f6212" stroke="#1a2e05" stroke-width="1.2"/>
          <path d="M-6,-4 C-2,-7 3,-7 6,-4" fill="none" stroke="#84cc16" stroke-width="1.3" opacity="0.85"/>
          <ellipse cx="0" cy="-2" rx="6.5" ry="5" fill="none" stroke="#1a2e05" stroke-width="0.9" stroke-dasharray="2 2"/>
          <rect x="-4.5" y="-8.5" width="9" height="2.4" rx="1" fill="#1e293b" stroke="#94a3b8" stroke-width="0.5"/>
        </g>`;

      if (isMultipleGroup) {
        return `
          <div class="topdown-token topdown-army-squad" data-vehicle="${encodeURIComponent(q)}">
            ${CUSTOM_ASSET_KEYFRAMES_CSS}
            <style>
              @keyframes animeraSoldierMarch {
                0% { transform: translateY(-1.5px) rotate(-3deg); }
                100% { transform: translateY(1.5px) rotate(3deg); }
              }
            </style>
            <svg viewBox="0 0 110 110" class="topdown-svg" style="filter: drop-shadow(0 5px 12px rgba(0,0,0,0.8));">
              <!-- Point Man (Squad Leader at Front Center) -->
              <g transform="translate(55, 26) scale(0.82)">
                ${renderSoldierUnit(0, 0, '0s', 1)}
              </g>
              <!-- Left & Right Wing Riflemen (V-Formation) -->
              <g transform="translate(26, 54) scale(0.8)">
                ${renderSoldierUnit(0, 0, '0.18s', 1)}
              </g>
              <g transform="translate(84, 54) scale(0.8)">
                ${renderSoldierUnit(0, 0, '0.32s', 1)}
              </g>
              <!-- Rear Guard Pair -->
              <g transform="translate(38, 84) scale(0.78)">
                ${renderSoldierUnit(0, 0, '0.25s', 1)}
              </g>
              <g transform="translate(72, 84) scale(0.78)">
                ${renderSoldierUnit(0, 0, '0.09s', 1)}
              </g>
            </svg>
          </div>`;
      }

      return `
        <div class="topdown-token topdown-soldier" data-vehicle="${encodeURIComponent(q)}">
          ${CUSTOM_ASSET_KEYFRAMES_CSS}
          <svg viewBox="0 0 64 76" class="topdown-svg" style="filter: drop-shadow(0 5px 12px rgba(0,0,0,0.8));">
            ${renderSoldierUnit(32, 40, '0s', 1.25)}
          </svg>
        </div>`;
    }

    if (isMultipleGroup) {
      return `
        <div class="topdown-token topdown-people-group" data-vehicle="${encodeURIComponent(q)}">
          <svg viewBox="0 0 96 96" class="topdown-svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.65));">
            ${[
              { x: 48, y: 24, c: color },
              { x: 24, y: 54, c: '#38bdf8' },
              { x: 72, y: 54, c: '#f59e0b' },
              { x: 48, y: 76, c: '#10b981' },
            ]
              .map(
                p => `
              <g transform="translate(${p.x - 28}, ${p.y - 32}) scale(0.72)">
                <ellipse cx="21" cy="14" rx="4" ry="7" fill="#0f172a" stroke="#94a3b8" stroke-width="0.8"/>
                <ellipse cx="35" cy="48" rx="4" ry="7" fill="#0f172a" stroke="#94a3b8" stroke-width="0.8"/>
                <ellipse cx="28" cy="30" rx="15" ry="9" fill="${p.c}" stroke="#ffffff" stroke-width="1.2"/>
                <circle cx="28" cy="28" r="7.5" fill="#fde68a" stroke="#0f172a" stroke-width="1.2"/>
              </g>`
              )
              .join('')}
          </svg>
        </div>`;
    }

    return `
      <div class="topdown-token topdown-person" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 56 64" class="topdown-svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.65));">
          <ellipse cx="21" cy="14" rx="4" ry="7" fill="#0f172a" stroke="#94a3b8" stroke-width="0.8"/>
          <ellipse cx="35" cy="48" rx="4" ry="7" fill="#0f172a" stroke="#94a3b8" stroke-width="0.8"/>
          <rect x="8" y="24" width="7" height="18" rx="3.5" transform="rotate(-18 11 32)" fill="${color}" stroke="#0f172a" stroke-width="1"/>
          <rect x="41" y="20" width="7" height="18" rx="3.5" transform="rotate(18 44 29)" fill="${color}" stroke="#0f172a" stroke-width="1"/>
          <rect x="19" y="34" width="18" height="12" rx="4" fill="#334155" stroke="${sec}" stroke-width="1"/>
          <ellipse cx="28" cy="30" rx="15" ry="9" fill="${color}" stroke="#ffffff" stroke-width="1.2"/>
          <path d="M21,25 C21,15 35,15 35,25 Z" fill="#f59e0b"/>
          <circle cx="28" cy="28" r="7.5" fill="#fde68a" stroke="#0f172a" stroke-width="1.2"/>
          <path d="M21,27 C23,22 33,22 35,27 C35,32 21,32 21,27 Z" fill="#1e293b"/>
        </svg>
      </div>`;
  }

  // 14. WHALE / DOLPHIN / SHARK / FISH / TURTLE / OCTOPUS / MERMAID
  if (q.includes('whale') || q.includes('dolphin') || q.includes('shark') || q.includes('fish') || q.includes('orca') || q.includes('turtle') || q.includes('octopus') || q.includes('mermaid')) {
    return `
      <div class="topdown-token topdown-marine" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 64 96" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(0,0,0,0.65));">
          <polygon points="22,36 4,50 10,54 24,46" fill="#0284c7" stroke="${color}" stroke-width="1"/>
          <polygon points="42,36 60,50 54,54 40,46" fill="#0284c7" stroke="${color}" stroke-width="1"/>
          <polygon points="32,82 14,94 32,89 50,94" fill="#0369a1" stroke="${color}" stroke-width="1"/>
          <path d="M32,6 C20,18 18,44 27,84 L37,84 C46,44 44,18 32,6 Z" fill="#0284c7" stroke="#e0f2fe" stroke-width="1.2"/>
          <ellipse cx="32" cy="48" rx="2.5" ry="9" fill="#0f172a"/>
        </svg>
      </div>`;
  }

  // 15. HORSE / CAMEL / ELEPHANT / LION / TIGER / DOG / CAT / BEAR / WOLF / DINOSAUR / ANIMAL
  if (
    q.includes('horse') ||
    q.includes('camel') ||
    q.includes('elephant') ||
    q.includes('animal') ||
    q.includes('lion') ||
    q.includes('tiger') ||
    q.includes('leopard') ||
    q.includes('cheetah') ||
    q.includes('dog') ||
    q.includes('wolf') ||
    q.includes('cat') ||
    q.includes('bear') ||
    q.includes('deer') ||
    q.includes('bull') ||
    q.includes('cow') ||
    q.includes('dinosaur') ||
    q.includes('trex')
  ) {
    const isElephant = q.includes('elephant');
    const bodyFill = isElephant ? '#64748b' : q.includes('dinosaur') ? '#15803d' : (q.includes('tiger') || q.includes('lion') ? '#d97706' : '#78350f');
    const headFill = isElephant ? '#475569' : q.includes('dinosaur') ? '#16a34a' : (q.includes('tiger') || q.includes('lion') ? '#f59e0b' : '#92400e');
    return `
      <div class="topdown-token topdown-animal" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 52 84" class="topdown-svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.65));">
          <ellipse cx="14" cy="24" rx="3.5" ry="8" fill="${bodyFill}"/>
          <ellipse cx="38" cy="28" rx="3.5" ry="8" fill="${bodyFill}"/>
          <ellipse cx="14" cy="60" rx="3.5" ry="8" fill="${bodyFill}"/>
          <ellipse cx="38" cy="56" rx="3.5" ry="8" fill="${bodyFill}"/>
          <path d="M26,64 Q26,76 30,80" stroke="${headFill}" stroke-width="3" fill="none" stroke-linecap="round"/>
          <ellipse cx="26" cy="44" rx="${isElephant ? 14 : 10}" ry="22" fill="${bodyFill}" stroke="${color}" stroke-width="1.2"/>
          ${isElephant ? `
            <ellipse cx="13" cy="18" rx="6" ry="9" fill="${headFill}" stroke="#cbd5e1" stroke-width="0.6"/>
            <ellipse cx="39" cy="18" rx="6" ry="9" fill="${headFill}" stroke="#cbd5e1" stroke-width="0.6"/>
            <path d="M26,14 Q26,2 30,4" stroke="${headFill}" stroke-width="4" fill="none" stroke-linecap="round"/>
          ` : `
            <polygon points="19,16 15,8 22,12" fill="${bodyFill}"/>
            <polygon points="33,16 37,8 30,12" fill="${bodyFill}"/>
          `}
          <circle cx="26" cy="18" r="${isElephant ? 9 : 7.5}" fill="${headFill}" stroke="#ffffff" stroke-width="0.8"/>
          <circle cx="23.5" cy="14" r="1.3" fill="#0f172a"/>
          <circle cx="28.5" cy="14" r="1.3" fill="#0f172a"/>
        </svg>
      </div>`;
  }

  // 16. ROCKET / MISSILE / SPACESHIP / UFO / ALIEN
  if (q.includes('rocket') || q.includes('missile') || q.includes('spaceship') || q.includes('spacecraft') || q.includes('ufo') || q.includes('alien')) {
    if (q.includes('ufo') || q.includes('alien') || q.includes('saucer')) {
      return `
        <div class="topdown-token topdown-ufo" data-vehicle="${encodeURIComponent(q)}">
          ${CUSTOM_ASSET_KEYFRAMES_CSS}
          <svg viewBox="0 0 80 80" class="topdown-svg" style="filter: drop-shadow(0 6px 16px rgba(52,211,153,0.75));">
            <circle cx="40" cy="40" r="30" fill="#1e293b" stroke="#34d399" stroke-width="2.5"/>
            <circle cx="40" cy="40" r="22" fill="#334155" stroke="#38bdf8" stroke-width="1" stroke-dasharray="5 4" class="animera-css-rotor"/>
            <circle cx="40" cy="40" r="12" fill="#34d399" opacity="0.85" stroke="#ffffff" stroke-width="1.5"/>
            <polygon points="40,4 45,14 35,14" fill="#34d399"/>
          </svg>
        </div>`;
    }
    return `
      <div class="topdown-token topdown-rocket" data-vehicle="${encodeURIComponent(q)}">
        <svg viewBox="0 0 64 96" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(0,0,0,0.7));">
          <polygon points="26,74 32,94 38,74" fill="#f97316"/>
          <polygon points="28,74 32,88 36,74" fill="#fef08a"/>
          <polygon points="24,54 10,74 24,70" fill="#ef4444"/>
          <polygon points="40,54 54,74 40,70" fill="#ef4444"/>
          <path d="M32,6 C22,22 22,50 24,74 L40,74 C42,50 42,22 32,6 Z" fill="#f8fafc" stroke="${color}" stroke-width="1.5"/>
          <circle cx="32" cy="34" r="5" fill="#38bdf8" stroke="#0f172a" stroke-width="1.5"/>
        </svg>
      </div>`;
  }

  // 17. PROCEDURAL CSS + SVG COMPOSITIONAL BUILDER FOR ANY CUSTOM ENTITY
  // Synthesizes a bespoke animated CSS/SVG traveler token with wings/cape/thruster/wheels based on semantic traits
  const cleanLabel = raw.replace(/[^a-zA-Z0-9\s-]/g, '').trim().slice(0, 14) || 'Traveler';
  const hasWings = /\b(fly|flying|wing|winged|angel|fairy|griffin|phoenix|pterodactyl)\b/i.test(q);
  const isMagical = /\b(magic|magical|spell|wand|star|crystal|orb|spirit|potion|enchanted)\b/i.test(q);

  return `
    <div class="topdown-token topdown-custom" data-vehicle="${encodeURIComponent(q)}">
      ${CUSTOM_ASSET_KEYFRAMES_CSS}
      <svg viewBox="0 0 80 88" class="topdown-svg" style="filter: drop-shadow(0 6px 14px ${color}99);">
        <!-- Magical / Motion Trail Sparks -->
        <circle cx="32" cy="78" r="2.5" fill="${color}" class="animera-css-spark-1"/>
        <circle cx="48" cy="76" r="2.2" fill="#fde047" class="animera-css-spark-2"/>
        <circle cx="40" cy="84" r="3" fill="${sec}" class="animera-css-spark-3"/>

        ${hasWings || isMagical ? `
          <g class="animera-css-wings">
            <path d="M34,38 C18,26 8,18 4,8 C6,28 16,44 32,48 Z" fill="${color}" opacity="0.85" stroke="#ffffff" stroke-width="1"/>
            <path d="M46,38 C62,26 72,18 76,8 C74,28 64,44 48,48 Z" fill="${color}" opacity="0.85" stroke="#ffffff" stroke-width="1"/>
          </g>
        ` : ''}

        <!-- Forward Heading Pointer & Custom Animated Core -->
        <polygon points="40,6 52,26 40,21 28,26" fill="#fde047" stroke="#0f172a" stroke-width="1.2"/>
        <g class="animera-css-cape">
          <path d="M40,16 C25,24 22,48 26,68 L40,62 L54,68 C58,48 55,24 40,16 Z" fill="${color}" stroke="#ffffff" stroke-width="1.6"/>
          <circle cx="40" cy="38" r="10" fill="#0f172a" stroke="#fde047" stroke-width="1.5"/>
          <text x="40" y="41" font-size="6.5" font-weight="800" text-anchor="middle" fill="#ffffff" font-family="sans-serif">${cleanLabel.slice(0, 5).toUpperCase()}</text>
        </g>
      </svg>
    </div>`;
};

/**
 * Checks whether a vehicle string matches one of our built-in generic categories
 * versus a specific make/model/era or custom entity that benefits from AI research & SVG synthesis.
 */
export const hasBuiltInGenericVehicleTemplate = (vehicleQuery = ''): boolean => {
  const q = (vehicleQuery || '').toLowerCase().trim();
  if (!q) return true;
  // Standard generic single-word vehicles that already have canonical built-in templates
  const genericSet = new Set([
    'bike', 'cycle', 'bicycle', 'motorcycle', 'motorbike', 'scooter', 'vespa',
    'royal enfield', 'enfield', 'bullet', 'harley', 'cruiser',
    'plane', 'flight', 'airplane', 'airliner', 'jet', 'glider', 'multiple planes', 'planes', 'jets',
    'fighter', 'fighter plane', 'fighter jet', 'fighter jets', 'fighter planes', 'multiple fighter jets', 'multiple fighter planes', '1990 fighter plane', '1990s fighter plane', 'biplane',
    'helicopter', 'chopper', 'drone', 'multiple helicopters', 'multiple drones', 'helicopters', 'drones',
    'ship', 'boat', 'yacht', 'cruise', 'ferry', 'submarine', 'pirate ship', 'sailboat', 'kayak', 'canoe',
    'jeep', 'wrangler', 'thar', '4x4', 'offroad', 'off-road', 'suv', 'defender', 'hummer',
    'car', 'taxi', 'cab', 'bus', 'truck', 'van', 'pickup', 'cybertruck', 'ambulance', 'police', 'tank',
    'f1', 'formula 1', 'race car', 'racecar', 'sports car', 'supercar', 'ferrari', 'lamborghini',
    'tuk tuk', 'rickshaw', 'auto rickshaw',
    'train', 'rail', 'metro', 'locomotive',
    'witch', 'broomstick', 'wizard', 'santa', 'sleigh', 'superhero', 'superman', 'magic carpet', 'balloon', 'ufo',
    'person', 'walker', 'runner', 'hiker', 'ghost', 'robot', 'ninja',
    'soldier', 'soilder', 'army', 'army soldier', 'army soldiers', 'army soilders', 'multiple army soldiers', 'multiple army soilders', 'soldiers', 'soilders', 'troops', 'army squad',
    'bird', 'eagle', 'dragon', 'whale', 'dolphin', 'shark', 'elephant', 'lion', 'tiger', 'horse', 'camel', 'dinosaur', 'rocket'
  ]);
  return genericSet.has(q);
};

/**
 * Researches any requested vehicle, aircraft, vessel, make/model, historical era, or custom entity using AI
 * and synthesizes an authentic, detailed TOP-DOWN (orthographic bird's-eye view facing North / 0° = up) SVG token.
 */
export const researchAndSynthesizeTopDownVehicleWithAI = async (
  vehicleQuery: string,
  fullPrompt: string,
  geminiKey?: string
): Promise<{
  vehicleName: string;
  travelDomain: 'air' | 'water' | 'road';
  svgHtml: string;
} | null> => {
  const cleanQuery = (vehicleQuery || '').trim();
  if (!cleanQuery || !geminiKey) return null;

  const systemPrompt = `You are an expert Vehicle Historian, Industrial Designer, and Top-Down Vector SVG Artist for a map animation engine.
The user wants a moving TOP-DOWN (orthographic overhead bird's-eye view) map token for: "${cleanQuery}" (from prompt: "${fullPrompt}").

STEP 1 — RESEARCH & IDENTIFY THE EXACT VEHICLE / MODEL / ERA:
- Recall the exact real-world visual characteristics of "${cleanQuery}" when viewed from directly above (90° top-down orthographic view):
  * What is its silhouette, length-to-width ratio, and distinctive shape from above?
  * If it is a motorcycle/cruiser (like a Royal Enfield, Harley, cafe racer): teardrop fuel tank with pinstripes, wide swept chrome handlebars with mirrors, round headlamp beam at top, exposed engine cooling fins, ribbed leather saddle, side exhaust pipe, front & rear tires.
  * If it is an off-roader/SUV (like a Jeep Wrangler, Thar, Defender, Hummer): boxy rugged body, front steel bull-bar bumper, hood latches/vents, 4 protruding knobby mud-terrain tires with black fender flares, flat windshield, tubular roll cage/roof rack, and rear tailgate-mounted spare tire at the bottom.
  * If it is a specific era aircraft (like a 1990s fighter plane F-14/F-15/F-16/MiG-29, WWII spitfire, B-2 stealth bomber, Concorde): exact wing sweep/delta geometry, twin or single vertical tail stabilizers, jet intakes, gold/tinted bubble cockpit canopy near the nose, wingtip missiles or roundels, and glowing afterburner exhaust plumes at the rear.
  * If it is any other specific car, train, ship, historical carriage, sci-fi craft, or creature: include its most recognizable overhead details and authentic color scheme.

STEP 2 — BUILD THE TOP-DOWN SVG:
- Orientation MUST BE FACING NORTH / UP:
  * Top of the SVG (y near 4..15) is the FRONT / NOSE / HEADLIGHTS.
  * Bottom of the SVG (y near 75..92) is the REAR / TAIL / EXHAUST / SPARE TIRE.
- Use \`<svg viewBox="0 0 80 96" class="topdown-svg" style="filter: drop-shadow(0 6px 14px rgba(0,0,0,0.75));">\` wrapped inside \`<div class="topdown-token topdown-custom">\`.
- Use at least 10-18 detailed SVG geometric elements (\`<path>\`, \`<polygon>\`, \`<rect>\`, \`<circle>\`, \`<ellipse>\`, \`<line>\`) with realistic colors, strokes, highlights, and depth.
- NEVER draw a side-profile view! It MUST be a true top-down overhead view so it rotates naturally along any 360° map heading.

Return ONLY valid JSON with this exact schema:
{
  "vehicleName": string,
  "visualResearchSummary": string,
  "travelDomain": "air" | "water" | "road",
  "svgHtml": "<div class=\\"topdown-token topdown-custom\\"><svg viewBox=\\"0 0 80 96\\" class=\\"topdown-svg\\" style=\\"filter: drop-shadow(0 6px 14px rgba(0,0,0,0.75));\\">...</svg></div>"
}`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Research and create a detailed top-down overhead SVG asset (facing UP / North) for vehicle/entity: "${cleanQuery}" (Context: "${fullPrompt}")`,
          },
        ],
      },
    ],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: { responseMimeType: 'application/json' },
  };

  const models = [
    'gemini-3.8-flash',
    'gemini-3.1-pro-preview',
    'gemini-3.1-flash-lite',
    'gemini-flash-latest',
    'gemini-2.5-flash',
  ];
  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;
      const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
      const parsed = JSON.parse(cleaned);
      if (parsed?.svgHtml && typeof parsed.svgHtml === 'string' && parsed.svgHtml.includes('<svg')) {
        const domain: 'air' | 'water' | 'road' =
          parsed.travelDomain === 'air' || parsed.travelDomain === 'water' || parsed.travelDomain === 'road'
            ? parsed.travelDomain
            : 'road';
        const wrapped = parsed.svgHtml.includes('topdown-token')
          ? parsed.svgHtml
          : `<div class="topdown-token topdown-custom" data-vehicle="${encodeURIComponent(cleanQuery)}">${parsed.svgHtml}</div>`;
        return {
          vehicleName: parsed.vehicleName || cleanQuery,
          travelDomain: domain,
          svgHtml: wrapped,
        };
      }
    } catch {
      // Try next model or fallback to built-in template
    }
  }
  return null;
};

