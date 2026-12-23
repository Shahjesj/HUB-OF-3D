/**
 * National Flag SVG and Vector Pattern Engine
 * Provides authentic, crisp SVG flag representations for country polygon fills.
 */

export interface FlagDefinition {
  name: string;
  countryCode: string;
  svg: string;
  dataUrl: string;
}

export const COUNTRY_FLAG_SVGS: Record<string, string> = {
  // Japan: White field with crimson red sun disk (120x80)
  japan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
    <rect width="900" height="600" fill="#ffffff"/>
    <circle cx="450" cy="300" r="180" fill="#bc002d"/>
  </svg>`,

  // India: Saffron, White, Green horizontal tricolor with Navy Ashoka Chakra
  india: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
    <rect width="900" height="200" fill="#FF9933"/>
    <rect y="200" width="900" height="200" fill="#FFFFFF"/>
    <rect y="400" width="900" height="200" fill="#128807"/>
    <circle cx="450" cy="300" r="80" fill="none" stroke="#000080" stroke-width="8"/>
    <circle cx="450" cy="300" r="14" fill="#000080"/>
    <g stroke="#000080" stroke-width="3">
      <line x1="450" y1="220" x2="450" y2="380"/>
      <line x1="370" y1="300" x2="530" y2="300"/>
      <line x1="393" y1="243" x2="507" y2="357"/>
      <line x1="393" y1="357" x2="507" y2="243"/>
      <line x1="422" y1="225" x2="478" y2="375"/>
      <line x1="478" y1="225" x2="422" y2="375"/>
      <line x1="375" y1="272" x2="525" y2="328"/>
      <line x1="375" y1="328" x2="525" y2="272"/>
    </g>
  </svg>`,

  // USA: Stars and Stripes
  usa: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 950 500" width="950" height="500">
    <rect width="950" height="500" fill="#b22234"/>
    <rect y="38.46" width="950" height="38.46" fill="#ffffff"/>
    <rect y="115.38" width="950" height="38.46" fill="#ffffff"/>
    <rect y="192.3" width="950" height="38.46" fill="#ffffff"/>
    <rect y="269.22" width="950" height="38.46" fill="#ffffff"/>
    <rect y="346.14" width="950" height="38.46" fill="#ffffff"/>
    <rect y="423.06" width="950" height="38.46" fill="#ffffff"/>
    <rect width="380" height="269.23" fill="#3c3b6e"/>
    <circle cx="190" cy="135" r="70" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="14,14"/>
    <circle cx="190" cy="135" r="35" fill="#ffffff"/>
  </svg>`,

  // France: Blue, White, Red vertical tricolor
  france: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
    <rect width="300" height="600" fill="#0055A4"/>
    <rect x="300" width="300" height="600" fill="#FFFFFF"/>
    <rect x="600" width="300" height="600" fill="#EF4135"/>
  </svg>`,

  // Germany: Black, Red, Gold
  germany: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
    <rect width="900" height="200" fill="#000000"/>
    <rect y="200" width="900" height="200" fill="#DD0000"/>
    <rect y="400" width="900" height="200" fill="#FFCE00"/>
  </svg>`,

  // Italy: Green, White, Red
  italy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
    <rect width="300" height="600" fill="#009246"/>
    <rect x="300" width="300" height="600" fill="#FFFFFF"/>
    <rect x="600" width="300" height="600" fill="#CE2B37"/>
  </svg>`,

  // Brazil: Green, Yellow Rhombus, Blue Disk with constellation arc
  brazil: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" width="1000" height="700">
    <rect width="1000" height="700" fill="#009c3b"/>
    <polygon points="500,85 915,350 500,615 85,350" fill="#ffdf00"/>
    <circle cx="500" cy="350" r="175" fill="#002776"/>
    <path d="M 330,360 Q 500,310 670,360" fill="none" stroke="#ffffff" stroke-width="18"/>
  </svg>`,

  // Canada: Red, White, Red with stylized Maple Leaf
  canada: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" width="1000" height="500">
    <rect width="250" height="500" fill="#FF0000"/>
    <rect x="250" width="500" height="500" fill="#FFFFFF"/>
    <rect x="750" width="250" height="500" fill="#FF0000"/>
    <polygon points="500,100 535,210 610,210 550,260 575,340 500,290 425,340 450,260 390,210 465,210" fill="#FF0000"/>
  </svg>`,

  // United Kingdom: Union Jack
  uk: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" width="1000" height="600">
    <rect width="1000" height="600" fill="#012169"/>
    <polygon points="0,0 1000,600 1000,530 0,70" fill="#ffffff"/>
    <polygon points="0,600 1000,0 1000,70 0,530" fill="#ffffff"/>
    <polygon points="0,0 1000,600 1000,560 0,40" fill="#C8102E"/>
    <polygon points="0,600 1000,0 1000,40 0,560" fill="#C8102E"/>
    <rect x="400" width="200" height="600" fill="#ffffff"/>
    <rect y="200" width="1000" height="200" fill="#ffffff"/>
    <rect x="440" width="120" height="600" fill="#C8102E"/>
    <rect y="240" width="1000" height="120" fill="#C8102E"/>
  </svg>`,

  // Spain: Red and Yellow with crown emblem
  spain: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
    <rect width="900" height="150" fill="#AA151B"/>
    <rect y="150" width="900" height="300" fill="#F1BF00"/>
    <rect y="450" width="900" height="150" fill="#AA151B"/>
    <circle cx="280" cy="300" r="60" fill="#AA151B"/>
  </svg>`,

  // Australia: Blue ensign with Southern Cross
  australia: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" width="1000" height="500">
    <rect width="1000" height="500" fill="#00008b"/>
    <rect width="400" height="250" fill="#012169"/>
    <rect x="160" width="80" height="250" fill="#ffffff"/>
    <rect y="85" width="400" height="80" fill="#ffffff"/>
    <rect x="175" width="50" height="250" fill="#C8102E"/>
    <rect y="100" width="400" height="50" fill="#C8102E"/>
    <circle cx="200" cy="375" r="45" fill="#ffffff"/>
    <circle cx="750" cy="150" r="18" fill="#ffffff"/>
    <circle cx="850" cy="220" r="18" fill="#ffffff"/>
    <circle cx="750" cy="380" r="18" fill="#ffffff"/>
    <circle cx="650" cy="260" r="18" fill="#ffffff"/>
  </svg>`,

  // China: Red with 5 Gold Stars
  china: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
    <rect width="900" height="600" fill="#ee1c25"/>
    <polygon points="150,90 165,140 215,140 175,170 190,220 150,190 110,220 125,170 85,140 135,140" fill="#ffff00"/>
    <polygon points="300,70 305,85 320,85 308,95 312,110 300,100 288,110 292,95 280,85 295,85" fill="#ffff00"/>
    <polygon points="360,130 365,145 380,145 368,155 372,170 360,160 348,170 352,155 340,145 355,145" fill="#ffff00"/>
    <polygon points="360,210 365,225 380,225 368,235 372,250 360,240 348,250 352,235 340,225 355,225" fill="#ffff00"/>
    <polygon points="300,270 305,285 320,285 308,295 312,310 300,300 288,310 292,295 280,285 295,285" fill="#ffff00"/>
  </svg>`,

  // Sri Lanka: Maroon with Lion & Sword, Gold Border, Green & Orange stripes
  srilanka: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" width="1000" height="500">
    <rect width="1000" height="500" fill="#FFBE29"/>
    <rect x="25" y="25" width="950" height="450" fill="#000000" opacity="0.05"/>
    <rect x="50" y="50" width="110" height="400" fill="#005A36"/>
    <rect x="180" y="50" width="110" height="400" fill="#EB7400"/>
    <rect x="310" y="50" width="640" height="400" fill="#8D153A"/>
    <circle cx="630" cy="250" r="100" fill="#FFBE29" opacity="0.9"/>
  </svg>`,

  // South Korea: Taegeukgi
  southkorea: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
    <rect width="900" height="600" fill="#ffffff"/>
    <circle cx="450" cy="300" r="120" fill="#c60c30"/>
    <path d="M 450,180 A 60,60 0 0,0 450,300 A 60,60 0 0,1 450,420 A 120,120 0 0,1 450,180 Z" fill="#003478"/>
  </svg>`,

  // Switzerland: Red with White Cross
  switzerland: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
    <rect width="600" height="600" fill="#FF0000"/>
    <rect x="250" y="120" width="100" height="360" fill="#FFFFFF"/>
    <rect x="120" y="250" width="360" height="100" fill="#FFFFFF"/>
  </svg>`
};

/**
 * Returns clean SVG markup for a country's national flag
 */
export const getCountryFlagSvg = (countryNameOrCode: string): string => {
  if (!countryNameOrCode) return COUNTRY_FLAG_SVGS.japan;
  const q = countryNameOrCode.toLowerCase().replace(/[^a-z0-9]/g, '');

  // Solid color flags (e.g. "black flag", "white flag", "red flag", "green flag", "blue flag", "yellow flag", "pirate flag")
  if (q === 'black' || q === 'blackflag') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
      <rect width="900" height="600" fill="#0a0a0c"/>
      <path d="M 0,0 L 900,600 M 0,600 L 900,0" stroke="#27272a" stroke-width="4" opacity="0.35"/>
      <rect x="20" y="20" width="860" height="560" fill="none" stroke="#3f3f46" stroke-width="6" opacity="0.5"/>
    </svg>`;
  }
  if (q === 'white' || q === 'whiteflag') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
      <rect width="900" height="600" fill="#f8fafc"/>
      <rect x="20" y="20" width="860" height="560" fill="none" stroke="#cbd5e1" stroke-width="6"/>
    </svg>`;
  }
  if (q === 'red' || q === 'redflag') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600"><rect width="900" height="600" fill="#dc2626"/></svg>`;
  }
  if (q === 'green' || q === 'greenflag') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600"><rect width="900" height="600" fill="#16a34a"/></svg>`;
  }
  if (q === 'blue' || q === 'blueflag') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600"><rect width="900" height="600" fill="#2563eb"/></svg>`;
  }
  if (q === 'yellow' || q === 'yellowflag' || q === 'gold' || q === 'goldflag') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600"><rect width="900" height="600" fill="#eab308"/></svg>`;
  }
  if (q === 'orange' || q === 'orangeflag' || q === 'saffron' || q === 'saffronflag') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600"><rect width="900" height="600" fill="#f97316"/></svg>`;
  }
  if (q === 'purple' || q === 'purpleflag') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600"><rect width="900" height="600" fill="#9333ea"/></svg>`;
  }
  if (q === 'pink' || q === 'pinkflag') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600"><rect width="900" height="600" fill="#ec4899"/></svg>`;
  }

  if (q.includes('japan') || q === 'jp' || q === 'jpn' || q.includes('nippon')) return COUNTRY_FLAG_SVGS.japan;
  if (q.includes('india') || q === 'in' || q === 'ind' || q.includes('bharat')) return COUNTRY_FLAG_SVGS.india;
  if (q.includes('srilanka') || q.includes('ceylon') || q === 'lk' || q === 'lka') return COUNTRY_FLAG_SVGS.srilanka;
  if (q.includes('korea') || q === 'kr' || q === 'kor') return COUNTRY_FLAG_SVGS.southkorea;
  if (q.includes('swiss') || q.includes('switzerland') || q === 'ch' || q === 'che') return COUNTRY_FLAG_SVGS.switzerland;
  if (q.includes('usa') || q.includes('america') || q.includes('unitedstates') || q === 'us') return COUNTRY_FLAG_SVGS.usa;
  if (q.includes('france') || q === 'fr' || q === 'fra') return COUNTRY_FLAG_SVGS.france;
  if (q.includes('germany') || q === 'de' || q === 'deu' || q.includes('deutschland')) return COUNTRY_FLAG_SVGS.germany;
  if (q.includes('italy') || q === 'it' || q === 'ita') return COUNTRY_FLAG_SVGS.italy;
  if (q.includes('brazil') || q === 'br' || q === 'bra') return COUNTRY_FLAG_SVGS.brazil;
  if (q.includes('canada') || q === 'ca' || q === 'can') return COUNTRY_FLAG_SVGS.canada;
  if (q.includes('uk') || q.includes('britain') || q.includes('unitedkingdom') || q.includes('england')) return COUNTRY_FLAG_SVGS.uk;
  if (q.includes('spain') || q === 'es' || q === 'esp') return COUNTRY_FLAG_SVGS.spain;
  if (q.includes('australia') || q === 'au' || q === 'aus') return COUNTRY_FLAG_SVGS.australia;
  if (q.includes('china') || q === 'cn' || q === 'chn') return COUNTRY_FLAG_SVGS.china;

  // Fallback: Dynamic clean tricolor
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
    <rect width="300" height="600" fill="#38BDF8"/>
    <rect x="300" width="300" height="600" fill="#FFFFFF"/>
    <rect x="600" width="300" height="600" fill="#00F0FF"/>
  </svg>`;
};

/**
 * Returns a data:image/svg+xml URI for use as an Image source in Canvas or MapLibre
 */
export const getCountryFlagDataUrl = (countryNameOrCode: string): string => {
  const svg = getCountryFlagSvg(countryNameOrCode);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};
