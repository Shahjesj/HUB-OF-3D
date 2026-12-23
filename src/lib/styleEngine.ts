/**
 * Animera Studio & Lemo-Opuscar 56+ Film Styles Registry
 * Contains 67+ meticulously documented styles with master directing prompts,
 * aesthetic grammar, color logic, and interactive user controls.
 */

export interface StyleOption {
  value: string;
  label: string;
}

export interface StyleParameter {
  id: string;
  label: string;
  type: 'range' | 'select' | 'color' | 'toggle';
  default: any;
  options?: StyleOption[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

export interface AnimationStyleDefinition {
  id: string;
  name: string;
  nameCn?: string;
  num?: string;
  category: string;
  engine: '2d-css' | '2d-canvas' | '3d-threejs' | 'map';
  description: string;
  recommendedUses: string[];
  filmExample?: string;
  directingPrompt: string;
  iconEmoji: string;
  parameters: StyleParameter[];
  defaultValues: Record<string, any>;
}

export const ANIMATION_STYLES: AnimationStyleDefinition[] = [
  {
    "id": "zack-d-3d",
    "name": "Zack D Films 3D Explainer",
    "nameCn": "Zack D 3D 神话破除/科普风",
    "category": "Materials & 3D",
    "engine": "3d-threejs",
    "description": "Glossy stylized-realistic 3D CGI with curiosity-loop script, in-world neon green reveals, red danger/physics trajectories, and punch zooms.",
    "recommendedUses": ["Viral Myth-Busting", "Documentary Shorts", "How It Works 3D", "Science & History Explainer"],
    "filmExample": "Zack D. Films (YouTube Shorts / TikTok)",
    "directingPrompt": "STYLE: premium 3D animated short film still, glossy stylized-realistic CGI — smooth appealing character proportions with realistic PBR materials (weathered wood grain, hemp rope fibers, burnished bronze, wool fabric, dry sand), warm golden sunlight, soft ambient occlusion, crisp specular highlights, clear deep cobalt-blue sky, shallow cinematic depth of field, physically plausible lighting, subtle film response. NOT photoreal, NOT flat 2D, no outlines, no text, no watermark, no UI.\nCHARACTERS: stylized-realistic 3D humans — Pixar-adjacent proportions but adult, grounded faces; visible skin subsurface glow, groomed brows, glossy expressive eyes.\nANNOTATION GRAMMAR: Neon green (#00FF66) for reveals/mechanisms ('look here / how it works / x-ray'); Neon red (#FF1744) for danger/physics ('dashed trajectory arc, ground cracks, starburst impact flashes'). Shapes only, never words or labels.\nCAMERA & EDIT: Macro eye shot reset, poof-vanish gags, whip-in openers, x-ray cutaways, dynamic punch zoom-ins (0.08 scale), and impact screen shakes.",
    "iconEmoji": "🎬",
    "parameters": [
      {
        "id": "storyFormat",
        "label": "Story Structure",
        "type": "select",
        "default": "curiosity_loop",
        "options": [
          { "value": "curiosity_loop", "label": "Curiosity Loop (Myth → Twist → Mechanism → Kicker)" },
          { "value": "medical_body", "label": "Human Body / Medical What Happens" },
          { "value": "history_fact", "label": "History Mystery & Bizarre Reality" },
          { "value": "physics_danger", "label": "Physics & Engineering Disasters" }
        ]
      },
      {
        "id": "annotationMode",
        "label": "In-World Annotation Color",
        "type": "select",
        "default": "dual_contrast",
        "options": [
          { "value": "dual_contrast", "label": "Neon Green (Reveal) + Red (Danger)" },
          { "value": "green_only", "label": "Neon Green X-Ray & Reveal Only" },
          { "value": "red_only", "label": "Red Danger Trajectory & Fracture Only" }
        ]
      },
      {
        "id": "cameraDynamics",
        "label": "Camera Motion",
        "type": "select",
        "default": "punchy",
        "options": [
          { "value": "punchy", "label": "Punch Zoom-Ins & Impact Shakes (Iconic Zack D)" },
          { "value": "whip_cinematic", "label": "Whip-In Opener & Smooth Dolly" },
          { "value": "dramatic_orbit", "label": "Dramatic Low-Angle Orbit" }
        ]
      }
    ],
    "defaultValues": {
      "storyFormat": "curiosity_loop",
      "annotationMode": "dual_contrast",
      "cameraDynamics": "punchy"
    }
  },
  {
    "id": "3d-cartoon",
    "name": "3D Cartoon Shorts (Rick's Clips)",
    "nameCn": "3D 动画短剧",
    "category": "Materials & 3D",
    "engine": "3d-threejs",
    "description": "Egg/oval cartoon characters, large circular disc eyes, thin tube limbs, rich lighting environments (Rick's Clips & Ifology style).",
    "recommendedUses": ["Viral Comedy", "Storytelling Shorts", "Character Skits"],
    "filmExample": "Rick's Clips Shorts",
    "directingPrompt": "STYLE: 3D Cartoon Shorts (mromidev/claude-animated-shorts & Rick's Clips style).\nESSENCE: 2D toon characters inside a colorful 3D cel-shaded world. Bean-head characters (~3.5 head-heights tall) with deep plum ink outlines (#241726), large expressive disc eyes with natural blinking (every 1.5-2.5s), subtle walk bobbing, and tight contact shadows under feet. Costumes automatically fit the narrative era and scene context.\nCAMERA & MOTION: MANDATORY continuous camera glide (smooth-step push-in, subtle 4° roll, zero static holds). Characters must have active gestures, walk cycles, or speech bobbing. Zero on-screen captions or text clutter.\nCOLOR LOGIC: Vibrant saturated cartoon tones, warm cozy interior/exterior lighting, rich cel-shading via MeshToonMaterial.",
    "iconEmoji": "🧊",
    "parameters": [
      {
        "id": "bodyType",
        "label": "Character Body Type",
        "type": "select",
        "default": "egg",
        "options": [
          { "value": "egg", "label": "Egg / Oval (Rick's Clips Iconic)" },
          { "value": "chibi", "label": "Chibi / Compact" },
          { "value": "tall", "label": "Tall / Slender" },
          { "value": "stocky", "label": "Stocky / Brawler" }
        ]
      },
      {
        "id": "lightingMood",
        "label": "Lighting Mood",
        "type": "select",
        "default": "cozy_interior",
        "options": [
          { "value": "cozy_interior", "label": "Warm Cozy Interior" },
          { "value": "daylight", "label": "Crisp Bright Daylight" },
          { "value": "dramatic_night", "label": "Dramatic Night Spotlight" },
          { "value": "neon_club", "label": "Cyber Neon Club" }
        ]
      },
      {
        "id": "cameraBeats",
        "label": "Camera Motion",
        "type": "select",
        "default": "cinematic",
        "options": [
          { "value": "cinematic", "label": "Cinematic Dolly & Orbit" },
          { "value": "punchy", "label": "Punchy Reaction Zoom" },
          { "value": "handheld", "label": "Dynamic Handheld Shake" }
        ]
      }
    ],
    "defaultValues": {
      "bodyType": "egg",
      "lightingMood": "cozy_interior",
      "cameraBeats": "cinematic"
    }
  },
  {
    "id": "motion-graphic",
    "name": "Dynamic Motion Graphic",
    "nameCn": "动态排版与几何",
    "category": "Graphic & Type",
    "engine": "2d-css",
    "description": "High-impact kinetic typography, geometric morphing, fluid bezier easing curves, and clean brand transitions.",
    "recommendedUses": ["Product Launch", "Tech Explainer", "Social Promo"],
    "filmExample": "Apple Event Kinetic Typo",
    "directingPrompt": "STYLE: Kinetic Motion Graphics & Dynamic Geometry.\nESSENCE: Crisp layout, fluid cubic-bezier easing, bold typography contrasts, layered vector cards with drop shadows, smooth scale and slide transitions.\nCOLOR LOGIC: High contrast dark canvas (#09090b), bright vibrant accent pops (electric blue, neon amber, pure white).",
    "iconEmoji": "⚡",
    "parameters": [
      {
        "id": "pacing",
        "label": "Motion Rhythm",
        "type": "select",
        "default": "punchy",
        "options": [
          { "value": "punchy", "label": "Punchy & Fast Snaps" },
          { "value": "smooth", "label": "Fluid Eased Transitions" },
          { "value": "minimal", "label": "Minimal & Measured" }
        ]
      },
      {
        "id": "contrast",
        "label": "Color Contrast",
        "type": "select",
        "default": "high",
        "options": [
          { "value": "high", "label": "High Contrast Dark & Electric" },
          { "value": "editorial", "label": "Editorial Monochrome & Amber" },
          { "value": "cyber", "label": "Cyber Neon & Violet" }
        ]
      }
    ],
    "defaultValues": {
      "pacing": "punchy",
      "contrast": "high"
    }
  },
  {
    "id": "animation-2d",
    "name": "2D Character Animation",
    "nameCn": "2D 角色动画",
    "category": "Cartoon & Anime",
    "engine": "2d-css",
    "description": "Connected SVG character anatomy with rigged joints (head, torso, organic curved limbs), ground horizon plane, walk cycles.",
    "recommendedUses": ["Story Shorts", "Narrative Cartoon", "Character Comedy"],
    "filmExample": "Classic 2D Web Series",
    "directingPrompt": "STYLE: 2D Rigged Character Animation.\nESSENCE: Connected SVG anatomy (never floating disconnected limbs). Head, neck, torso, and limbs grouped cleanly. Organic curved paths for limbs. Horizon line ground plane at 65% canvas height. Walking, breathing, and gesture keyframe cycles.\nCOLOR LOGIC: Natural character skin tones, contrasting outfit palettes, visible 2px outlines.",
    "iconEmoji": "🎬",
    "parameters": [
      {
        "id": "rigDetail",
        "label": "Character Rig Detail",
        "type": "select",
        "default": "standard",
        "options": [
          { "value": "standard", "label": "Standard Connected Rig" },
          { "value": "expressive", "label": "Expressive Joints & Gestures" }
        ]
      }
    ],
    "defaultValues": {
      "rigDetail": "standard"
    }
  },
  {
    "id": "stickman",
    "name": "Stickman & Silhouette",
    "nameCn": "火柴人剪影",
    "category": "Hand-drawn & Painting",
    "engine": "2d-css",
    "description": "Minimalist expressive stick figures, exaggerated fluid joint rotation, martial arts fights, and high-energy slapstick comedy.",
    "recommendedUses": ["Fight Choreography", "Comedy Skit", "Fast Explainers"],
    "filmExample": "Alan Becker Animator vs Animation",
    "directingPrompt": "STYLE: Stickman & Silhouette Martial Arts / Comedy.\nESSENCE: Pure minimalist stick figures: SVG circle head, line torso, line limbs rotating at shoulder and hip origins. Exaggerated joint arcs, dynamic smear frames, punchy impacts, and seamless loops.\nCOLOR LOGIC: Pitch black silhouette (#000000) against stark white or vibrant gradient background.",
    "iconEmoji": "🚶",
    "parameters": [
      {
        "id": "actionIntensity",
        "label": "Action Intensity",
        "type": "select",
        "default": "martial_arts",
        "options": [
          { "value": "martial_arts", "label": "Martial Arts & Combat" },
          { "value": "comedy", "label": "Slapstick Comedy & Physics" },
          { "value": "calm", "label": "Calm Explainer" }
        ]
      }
    ],
    "defaultValues": {
      "actionIntensity": "martial_arts"
    }
  },
  {
    "id": "flat-vector",
    "name": "Chibi Flat Vector",
    "nameCn": "扁平萌系矢量",
    "category": "Cartoon & Anime",
    "engine": "2d-css",
    "description": "Chibi proportions (large head 50% height), zero gradients, thick rounded outlines, bouncy spring easing, edutainment style.",
    "recommendedUses": ["Edutainment", "Kids Learning", "Cute Explainer"],
    "filmExample": "Kurzgesagt / Chibi Edutainment",
    "directingPrompt": "STYLE: Chibi Flat Vector Cartoon Edutainment.\nESSENCE: Head is 40-50% total height, compact torso, stubby limbs with rounded mitten-hands. Flat fills with zero gradients, thick 3px outlines, bouncy cubic-bezier(0.34, 1.56, 0.64, 1) spring easing, expressive facial blinks.\nCOLOR LOGIC: Bright cheerful palette, warm pastel backgrounds, cheerful contrasting elements.",
    "iconEmoji": "😊",
    "parameters": [
      {
        "id": "bounce",
        "label": "Spring Bounce Level",
        "type": "range",
        "min": 10,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 75
      }
    ],
    "defaultValues": {
      "bounce": 75
    }
  },
  {
    "id": "pixel-art",
    "name": "Retro 8-bit & 16-bit Pixel Art",
    "nameCn": "复古像素风格",
    "category": "Games",
    "engine": "2d-css",
    "description": "Authentic pixel grids, NES/SNES color palette, monospace typography, integer-pixel steps, and CRT scanline overlay.",
    "recommendedUses": ["Gaming Shorts", "Retro Lore", "Nostalgia Comedy"],
    "filmExample": "Chrono Trigger / Pokemon GBA",
    "directingPrompt": "STYLE: Retro 8-bit / 16-bit Pixel Art Animation.\nESSENCE: Integer pixel steps only (no subpixel interpolation). Inline SVG pixel grids or box-shadow sprites. Limited 16-color palette. Repeating CRT scanlines. Monospace typewriter font.\nCOLOR LOGIC: Saturated retro arcade palette: bright greens, cyans, magentas, deep dark backgrounds.",
    "iconEmoji": "🕹️",
    "parameters": [
      {
        "id": "scanlines",
        "label": "CRT Scanlines",
        "type": "toggle",
        "default": true
      },
      {
        "id": "palette",
        "label": "Color Palette",
        "type": "select",
        "default": "snes",
        "options": [
          { "value": "snes", "label": "SNES 16-bit Rich Palette" },
          { "value": "nes", "label": "NES 8-bit Saturated" },
          { "value": "gameboy", "label": "Game Boy 4-Shade Monochrome" }
        ]
      }
    ],
    "defaultValues": {
      "scanlines": true,
      "palette": "snes"
    }
  },
  {
    "id": "vox-collage",
    "name": "Vox Kinetic Collage",
    "nameCn": "Vox 剪贴新闻风",
    "category": "Information & Keynote",
    "engine": "2d-css",
    "description": "Bold mixed-case typography, magazine cutout collage, dataviz bar charts, high contrast yellow/red accents, fast news cuts.",
    "recommendedUses": ["Journalism Explainer", "Historical Documentary", "Data Analysis"],
    "filmExample": "Vox Borders & Earworm",
    "directingPrompt": "STYLE: Vox Kinetic Typography & Collage Explainer.\nESSENCE: Giant stacked text headlines, newspaper clipping cutouts, highlighter markers, zooming timeline charts, yellow callout circles, rapid kinetic slide transitions.\nCOLOR LOGIC: Dark charcoal (#121216), Vox canary yellow (#facc15), emergency red (#ef4444), pure white text.",
    "iconEmoji": "📰",
    "parameters": [
      {
        "id": "tempo",
        "label": "Cutting Tempo",
        "type": "select",
        "default": "rapid",
        "options": [
          { "value": "rapid", "label": "Rapid Punch Cuts" },
          { "value": "measured", "label": "Measured Investigative Pacing" }
        ]
      }
    ],
    "defaultValues": {
      "tempo": "rapid"
    }
  },
  {
    "id": "ms-paint",
    "name": "MS Paint Explainer",
    "nameCn": "画图板涂鸦解说",
    "category": "Hand-drawn & Painting",
    "engine": "2d-css",
    "description": "Whimsical imprecise doodle aesthetic, rough outlines, pure primary flood-fill colors, thick black arrows, and Comic font.",
    "recommendedUses": ["Humorous Explainers", "Whiteboard Rants", "Casual Tutorials"],
    "filmExample": "Internet MS Paint Viral Explainers",
    "directingPrompt": "STYLE: MS Paint Whimsical Doodle Explainer.\nESSENCE: Hand-drawn rough outlines with 3-4px black stroke. MS Paint default pure colors (red, blue, green, yellow). Wobble SVG paths, stamp scale entries, thick black arrows pointing to key details.\nCOLOR LOGIC: Stark digital whiteboard canvas (#ffffff), basic saturated primary fills, rough black outlines.",
    "iconEmoji": "🖌️",
    "parameters": [
      {
        "id": "doodleWobble",
        "label": "Doodle Roughness",
        "type": "range",
        "min": 10,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      }
    ],
    "defaultValues": {
      "doodleWobble": 70
    }
  },
  {
    "id": "3d-informational",
    "name": "3D Informational (Zack D Films)",
    "nameCn": "3D 解说风格",
    "category": "3D Informational & Maps",
    "engine": "3d-threejs",
    "description": "Hero object center stage, perspective grid floor, clean studio lighting, floating 3D labels & orbit.",
    "recommendedUses": [
      "Science Explainer",
      "Medical Curiosity",
      "Viral Factoids"
    ],
    "filmExample": "Zack D Films Factoid",
    "directingPrompt": "STYLE: 3D Informational (Zagd / Zack D Films style).\nESSENCE: Clean infinite perspective floor (#0a1628 dark blue grid). Single hero object or stylized 3D character center stage. Three-point lighting (key + fill + rim spotlight). Camera slowly orbits 15° around hero. Text callouts extrude from object in 3D. Smooth transitions with grid ripple.\nCOLOR LOGIC: Deep navy, electric blue accent, clean white callout text.",
    "iconEmoji": "🔬",
    "parameters": [
      {
        "id": "gridColor",
        "label": "Perspective Grid Color",
        "type": "select",
        "default": "blue",
        "options": [
          {
            "value": "blue",
            "label": "Dark Navy & Electric Blue"
          },
          {
            "value": "carbon",
            "label": "Carbon & Neon Cyan"
          },
          {
            "value": "amber",
            "label": "Dark Slate & Amber"
          }
        ]
      },
      {
        "id": "cameraOrbit",
        "label": "Camera Orbit Speed",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 50
      },
      {
        "id": "calloutExtrusion",
        "label": "3D Text Callouts",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "gridColor": "blue",
      "cameraOrbit": 50,
      "calloutExtrusion": true
    }
  },
  {
    "id": "map",
    "name": "Realistic Map Journey",
    "nameCn": "写实地图航线",
    "category": "3D Informational & Maps",
    "engine": "map",
    "description": "Realistic MapLibre GL 3D globe and terrain with camera flight paths, custom vehicles, waypoints and pulsing route lines.",
    "recommendedUses": [
      "Travel Documentary",
      "Logistics",
      "Historical Expeditions"
    ],
    "filmExample": "The Silk Road Journey",
    "directingPrompt": "STYLE: Realistic Map Journey with MapLibre GL 3D camera transitions.\nESSENCE: High-resolution satellite / dark topo tiles with extruded 3D terrain. Smooth bezier camera pitch & bearing flyovers along routes. Animated pulse lines, glowing city pins, and vehicle markers.\nCOLOR LOGIC: Dark topo (#0b0f19), vibrant amber / cyan route paths (#f59e0b, #06b6d4).",
    "iconEmoji": "🌍",
    "parameters": [
      {
        "id": "mapTheme",
        "label": "Map Terrain Theme",
        "type": "select",
        "default": "dark",
        "options": [
          {
            "value": "dark",
            "label": "Midnight Dark Topo"
          },
          {
            "value": "satellite",
            "label": "Photorealistic Satellite"
          },
          {
            "value": "vintage",
            "label": "Vintage Antique Parchment"
          }
        ]
      },
      {
        "id": "cameraPitch",
        "label": "Camera 3D Pitch Angle",
        "type": "range",
        "min": 0,
        "max": 60,
        "step": 5,
        "unit": "°",
        "default": 45
      }
    ],
    "defaultValues": {
      "mapTheme": "dark",
      "cameraPitch": 45
    }
  },
  {
    "id": "rubber-hose",
    "name": "1930s Rubber Hose Cartoon",
    "nameCn": "1930s 橡皮管卡通",
    "num": "26",
    "category": "Cartoon & Anime",
    "engine": "2d-css",
    "description": "A coffee cup chases a runaway sugar cube around the kitchen, 1930s-cartoon style.",
    "recommendedUses": [
      "Food & drink",
      "Retro ads",
      "Kids"
    ],
    "filmExample": "Coffee Cup Chase",
    "directingPrompt": "STYLE: 1930s Rubber Hose Cartoon (1930s 橡皮管卡通) - Cartoon & Anime.\nESSENCE: Black-and-white hand-inked cartoons where every object is alive and swings to a hot jazz band.\r References (grammar only): early Fleischer Studios shorts (c. 1930–33) for \"the whole world dances\", surreal transformation, the bouncing-ball singalong and ink-and-pen framing devices; *Cuphead* for how a modern team finishes the look and scores it with a big band. Never use an existing cartoon character, name or silhouette, and never copy designs, melodies or logos. **Avoid the \"cup-head on a human body with a straw\" design**: if your hero is an object, the *whole object is the body*.\nDIRECTOR VISION: \"A coffee cup chases a runaway sugar cube around the kitchen, 1930s-cartoon style.\"\nCOLOR LOGIC: - Strictly greyscale: about 6 grey steps plus a separate character white. No hue anywhere, not even in the film damage. - Characters own the extremes: character whites and ink blacks are brighter and darker than anything in the background. Backgrounds live in the middle greys (walls around mid grey, furniture one or two steps darker). Add a mild contrast boost (≈ 1.1–1.15) in the final composite: 1930s prints are rich black and bright white, never flat grey. - Form shadow is one light-grey band, never a gradient.",
    "iconEmoji": "🎬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "cel-anime-80s",
    "name": "80s Cel Anime",
    "nameCn": "80 年代赛璐璐动画",
    "num": "27",
    "category": "Cartoon & Anime",
    "engine": "2d-css",
    "description": "A courier girl rides through a rain-soaked neon city to deliver a tape before the dawn launch.",
    "recommendedUses": [
      "Music videos",
      "Game trailers",
      "Nostalgia"
    ],
    "filmExample": "City Lights, 1987",
    "directingPrompt": "STYLE: 80s Cel Anime (80 年代赛璐璐动画) - Cartoon & Anime.\nESSENCE: Hand-painted cel animation from the golden age of Japanese OVAs, re-created in code: flat two-tone cels over airbrushed backgrounds, backlit neon, limited-animation timing, played back as a late-80s videotape on a CRT television.\r References (grammar only): 1980s Japanese OVA and TV cel animation in general (painted-background vs flat-cel contrast, backlit light, held drawings, speed grammar, city-pop openings). Borrow the era's craft, never a specific work's characters, mecha, logos, place names or signature shots.\nDIRECTOR VISION: \"A courier girl rides through a rain-soaked neon city to deliver a tape before the dawn launch.\"\nRULES & GRAMMAR: Background painting: soft airbrushed gradients, glowing windows, wet reflections; painted once at load (colour + emissive pair), then only slid.; Cel** (characters, vehicles, props): flat fills, **hard-edged** shadow and highlight shapes, **coloured** outlines, never pure black; stepped at 12 or 8 fps.; Light: backlit cel (透過光): signs, lamps, title letters glowing *through* the frame; flares, halation.; Playback: videotape on a CRT: chroma bleed, scanlines, grille, phosphor glow, darkened corners, faint noise.\nCOLOR LOGIC: - Painted plates carry gradients and atmosphere; cels are flat, few-colour, saturated. Each time of day gets its own colour model, never a filter over the frame. - The protagonist has one accent colour that pops in every lighting set. Line colours are dark versions of their fill. - Skin gets its own colour in every set; multiplying daylight skin by a tint turns faces pink under neon.",
    "iconEmoji": "🎬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "midcentury-toon",
    "name": "Mid-century Cartoon",
    "nameCn": "50s 扁平卡通",
    "num": "48",
    "category": "Cartoon & Anime",
    "engine": "2d-css",
    "description": "A robot vacuum set up in three steps, told like a 1950s classroom film.",
    "recommendedUses": [
      "Set-up guides",
      "Help centres",
      "How-to"
    ],
    "filmExample": "Meet Pip",
    "directingPrompt": "STYLE: Mid-century Cartoon (50s 扁平卡通) - Cartoon & Anime.\nESSENCE: 1950s flat colour and limited animation for \"follow along\" films: colour printed a few pixels off its broken ink line, bodies that hold still while hands do the work, abstract colour-block rooms, a calm classroom narrator, and a cool-jazz combo.\r References (grammar only): UPA's early-1950s shorts (*Gerald McBoing-Boing*, *Rooty Toot Toot*): colour and line on separate cels, geometric people, colour-plane backgrounds, limited animation. 1950s classroom films (Coronet, Encyclopaedia Britannica): direct address, one sentence per picture, numbered cards. Charley Harper and Mary Blair: soft atomic-age complements, geometric figures. 1950s appliance manuals: numbered medallions, curved arrows, round call-outs, sunbursts. Copy none of their characters, drawings, lettering or music, and never name them in a film.\nDIRECTOR VISION: \"A robot vacuum set up in three steps, told like a 1950s classroom film.\"\nCOLOR LOGIC: - A warm paper ground, a warm near-black ink, soft atomic-age complements. Nothing pure or neon. - One ground colour per scene: a lighter tint for walls, a darker shade for floors. Never place the product on its own colour, never the presenter on their own accent. - The product keeps one colour through the whole film; the accent (a presenter's garment, stars, bullets) is a different hue. Step grounds rotate through the rest.",
    "iconEmoji": "🎬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "scifi-toon",
    "name": "Sci-Fi Sitcom Toon",
    "nameCn": "科幻情景喜剧卡通",
    "num": "28",
    "category": "Cartoon & Anime",
    "engine": "2d-css",
    "description": "A jaded genius opens a portal just to buy coffee and tumbles through ever-stranger universes.",
    "recommendedUses": [
      "Comedy",
      "Tech brands",
      "Social shorts"
    ],
    "filmExample": "Coffee Run",
    "directingPrompt": "STYLE: Sci-Fi Sitcom Toon (科幻情景喜剧卡通) - Cartoon & Anime.\nESSENCE: Adult-animation sci-fi sitcom: thick boiling outlines, flat colour, a duo whose reactions don't match, a glowing portal, and one palette per world.\r References (grammar only): adult-swim-era sci-fi sitcom cartoons (dialogue-driven comedy, reaction close-ups, boiling line, sci-fi hardware as household junk). Borrow the *grammar*, never the characters.\nDIRECTOR VISION: \"A jaded genius opens a portal just to buy coffee and tumbles through ever-stranger universes.\"\nRULES & GRAMMAR: Never reproduce any existing show's characters, silhouettes or colour combos (e.g. a spiky-blue-haired old man in a lab coat + a kid in a yellow shirt), names, catchphrases, burp gags, logos, or the look of any existing portal gun.; Invent your own cast, props and portal device. Never write the source show's name in the film or docs; one line \"inspired by adult-swim-era sci-fi sitcom cartoons\" is enough.\nCOLOR LOGIC: - One palette per world, 3–5 colours, maximally different from the previous world in hue and value, so the audience reads \"we jumped\" from colour alone. - Line colour and eye white never change between worlds; everything else may. - Glow colour belongs to the travel device only: nothing else in any world may use it.",
    "iconEmoji": "🎬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "silent-film",
    "name": "1920s Silent Film",
    "nameCn": "1920s 默片",
    "num": "34",
    "category": "Cinema & Eras",
    "engine": "2d-css",
    "description": "A baker's boy chases a runaway loaf downhill, then breaks it in half for a hungry girl.",
    "recommendedUses": [
      "Comedy",
      "Retro brands",
      "Silent storytelling"
    ],
    "filmExample": "The Runaway Loaf",
    "directingPrompt": "STYLE: 1920s Silent Film (1920s 默片) - Cinema & Eras.\nESSENCE: An engraved-illustration silent film projected in a picture house: ink line and silver wash, a 4:3 print that flickers and weaves between velvet curtains, intertitles instead of voices, and a cinema pianist who plays every beat.\r References (grammar only): **Buster Keaton**, *The General* (1926) and *Sherlock Jr.* (1924) — the whole gag in one locked-off wide shot, a deadpan face, a body that does the acting; **Harold Lloyd**, *Safety Last!* (1923) — the near-miss; **Georges Méliès** — the iris and the trick shot; **The Artist** (2011) — how few intertitles a modern audience needs; **1920s photoplay piano cue sheets** — music by mood section, the piano doing the sound effects. Never use the Tramp look (bowler, toothbrush moustache, cane), any real film's gags, or any published melody.\nDIRECTOR VISION: \"A baker's boy chases a runaway loaf downhill, then breaks it in half for a hungry girl.\"\nRULES & GRAMMAR: A 4:3 print in a gate between theatre curtains**; the sides of the 16:9 frame are the picture house.; An ink drawing with washed greys and hatching**, printed on silver stock that flickers, weaves, scratches and burns at the edges.; Nobody speaks.** Beats are told by **action in wide shots** and by **intertitle cards**.; The only sound is a cinema instrument** (piano, organ) and the projector in the booth.\nCOLOR LOGIC: - Monochrome silver, tinted only by the print: colder and harsher (more damage, less sepia) when things go wrong, warmer and cleaner when the film turns tender. Tint and damage are mood controls, set per section. - Values carry everything: dark clothes against pale walls, pale faces against dark interiors; check every shot as a thumbnail. - One colour, at most: an element drawn into a separate colour mask keeps its hue through the print (still getting grain, flicker, vignette). Use it for the single thing the film is about, or not at all.",
    "iconEmoji": "🎞️",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "backrooms",
    "name": "Liminal Found Footage",
    "nameCn": "后室 / 新怪谈",
    "num": "36",
    "category": "Cinema & Eras",
    "engine": "2d-css",
    "description": "A new night-shift hire films their first night in an endless yellow office, following the rules on the wall.",
    "recommendedUses": [
      "Horror",
      "Mystery & ARG",
      "Game teasers"
    ],
    "filmExample": "Night Shift Orientation",
    "directingPrompt": "STYLE: Liminal Found Footage (后室 / 新怪谈) - Cinema & Eras.\nESSENCE: Camcorder tapes recovered from empty, endless, fluorescent-lit spaces. Rules instead of monsters.\r Genre reference (grammar only): \"the Backrooms\" internet folklore and new-weird / rule-horror; 1990s consumer camcorder footage. **Never** use the word \"Backrooms\", wiki \"Level\" numbers, community entity names, or any existing organisation or logo inside the film. Everything on screen (rules, forms, company voice, any presence) is original.\nDIRECTOR VISION: \"A new night-shift hire films their first night in an endless yellow office, following the rules on the wall.\"\nRULES & GRAMMAR: One first-person camcorder recording** (1990s VHS, 4:3), handheld, continuous.; An empty, familiar-but-wrong interior** that repeats: an office, a hotel floor, a school, a mall, a parking level, a hospital wing. Humming fluorescent light, no people.; Dread from emptiness, repetition, bureaucratic rules, and the camera's own machinery failing at the wrong moment.** Nothing chases anyone. A chill on the back of the neck, not a jump.; The medium is the storyteller: focus, exposure, tape damage and the on-screen display carry the plot.\nCOLOR LOGIC: - One dominant sickly hue from the location's materials (mustard wallpaper, institutional green, hospital blue, beige laminate), with a darker trim and a mottled floor of the same family; ceiling and light panels near-white and slightly warm. - Exactly one saturated colour: a signal such as a red alarm lamp, a green emergency sign, an amber warning light. It is the only thing that blooms (drive its emissive high enough to cross the bloom threshold). - White balance drifts; colour is never graded clean.",
    "iconEmoji": "🎞️",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "paper-lantern",
    "name": "Paper-cut Lightbox",
    "nameCn": "纸雕灯影",
    "num": "10",
    "category": "East Asian Traditions",
    "engine": "2d-css",
    "description": "A single mooncake tells the Mid-Autumn story of reunion and longing inside a glowing paper-cut lightbox.",
    "recommendedUses": [
      "Festivals",
      "Gift brands",
      "Cultural stories"
    ],
    "filmExample": "A Mooncake's Longing",
    "directingPrompt": "STYLE: Paper-cut Lightbox (纸雕灯影) - East Asian Traditions.\nESSENCE: A layered paper-cut shadow box (纸雕灯) lit from behind: 6–9 sheets of cut card stacked in a shallow box, a warm light glowing through the paper, windows and moons burning through holes, soft shadows falling from each layer onto the next. The frame is the box; the camera is a macro lens inside a lamp.\r References (grammar only): commercial paper-cut shadow-box lamps (纸雕灯 / \"shadow box lightbox\") for the layer stack and backlight; Lotte Reiniger's silhouette films for the cut-out, jointed figure language; Chinese 剪纸 motifs (auspicious clouds, eaves, mountains) as one possible vocabulary. Do not copy any specific lamp design, film frame or character.\nDIRECTOR VISION: \"A single mooncake tells the Mid-Autumn story of reunion and longing inside a glowing paper-cut lightbox.\"\nCOLOR LOGIC: - Back layers bright and translucent, front layers dark and opaque. Each layer is one flat colour; the ladder of values from back to front is the depth. Never break it (a pale front layer flattens the box). - One temperature per stack, chosen by the scene (cool night, warm interior, violet or green elsewhere). Changing ladder is how the film says \"another place\". - Light is warm (amber to gold) against the stack, and it is the only saturated element besides one accent.",
    "iconEmoji": "📜",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "papercut-red",
    "name": "Red Paper-cut",
    "nameCn": "红色窗花剪纸",
    "num": "09",
    "category": "East Asian Traditions",
    "engine": "2d-css",
    "description": "On New Year's Eve the beast Nian comes to town, and one girl's giant paper-cut lights up the village to scare it off.",
    "recommendedUses": [
      "Lunar New Year",
      "Festive greetings",
      "Folk tales"
    ],
    "filmExample": "Nian Comes to Town",
    "directingPrompt": "STYLE: Red Paper-cut (红色窗花剪纸) - East Asian Traditions.\nESSENCE: Chinese window-flower paper-cuts brought to life: jointed red cut-outs on paper grounds, where the cut *is* the drawing and the holes are where the light gets in.\r References (grammar only): folk window flowers of Shaanxi and Yuxian (sawtooth, crescent, cloud and swirl cuts, fold-symmetric rosettes, *yin* and *yang* cutting); the 1958–59 Shanghai Animation Film Studio cut-paper shorts (jointed figures, profile acting, paper layers in parallax). Copy no studio character, no named artist's work and no real motif sheet: generate every pattern from code, and never name the references in the film.\nDIRECTOR VISION: \"On New Year's Eve the beast Nian comes to town, and one girl's giant paper-cut lights up the village to scare it off.\"\nCOLOR LOGIC: - China red (around `d2201f`, range `c8102e`–`d7261e`) is the hero material. Depth and role are shown by paper tones one step apart, not by shading: near pieces one step brighter, far pieces one step darker, an antagonist or a heavy object one step deeper. - Ground and hero must be different paper families. If background and hero are both red, the silhouettes stop popping. At night, all background layers are one dark dyed family and only the pieces that matter to the story are red; by day, a light paper ground with red and pale-red layers. - Gold foil is an accent kept for one late moment (a sun, a title, a coin); never a second main colour.",
    "iconEmoji": "📜",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "shadow-puppet",
    "name": "Shadow Puppetry",
    "nameCn": "皮影戏",
    "num": "07",
    "category": "East Asian Traditions",
    "engine": "2d-css",
    "description": "Ten suns scorch the earth until the archer Hou Yi draws his bow, told with leather puppets on a lit screen.",
    "recommendedUses": [
      "Myths & folklore",
      "Heritage",
      "Festivals"
    ],
    "filmExample": "Hou Yi Shoots the Suns",
    "directingPrompt": "STYLE: Shadow Puppetry (皮影戏) - East Asian Traditions.\nESSENCE: Chinese shadow theatre: translucent dyed-hide puppets, carved like lace, pressed against a cotton screen and lit from behind by oil lamps.\r References (grammar only): Lotte Reiniger's *The Adventures of Prince Achmed* (1926) for profile acting and lace-like scenery; Shaanxi / Huayin shadow theatre for carving, colour and gong-and-drum rhythm. Never reproduce a specific historical puppet, melody or recording, and never name them in the film.\nDIRECTOR VISION: \"Ten suns scorch the earth until the archer Hou Yi draws his bow, told with leather puppets on a lit screen.\"\nCOLOR LOGIC: - All colour is transmitted: a dye filters warm lamplight, so nothing is brighter than the lamp and every hue leans warm. - 3–5 saturated dyes + raw hide (the neutral) + ink (outlines, hair, boots). Holes are the brightest value. - Overlap is darkness: plan which pieces cross.",
    "iconEmoji": "📜",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "ukiyoe",
    "name": "Ukiyo-e",
    "nameCn": "浮世绘",
    "num": "08",
    "category": "East Asian Traditions",
    "engine": "2d-css",
    "description": "A traveller walks toward a distant mountain; every shot is a woodblock print, a great wave at the climax, the mountain and the whole scroll at the end.",
    "recommendedUses": [
      "Travel",
      "Japanese culture",
      "Poetry"
    ],
    "filmExample": "Toward the Mountain",
    "directingPrompt": "STYLE: Ukiyo-e (浮世绘) - East Asian Traditions.\nESSENCE: Edo-period woodblock prints brought to life: flat colour blocks, carved ink lines, bokashi skies, paper you can feel, and a camera that moves over the print like an unrolling handscroll.\r References (grammar only): Hokusai's *Thirty-six Views* (one constant subject placed differently each time; bold geometric cropping); Hiroshige's *Fifty-three Stations* and *Hundred Famous Views* (small figures, rain lines, extreme foreground framing); the anime *Mononoke* (2007) (print texture alive in motion, flat layers sliding, seals as screen language). Never reproduce a specific famous print (no copy of *The Great Wave*, *Red Fuji*, *Sudden Shower over Ōhashi*), and never copy their characters or compositions.\nDIRECTOR VISION: \"A traveller walks toward a distant mountain; every shot is a woodblock print, a great wave at the climax, the mountain and the whole scroll at the end.\"\nRULES & GRAMMAR: Paper** is always visible: warm washi, long fibres, slight edge ageing.; Each colour is its own block**, slightly **out of register** (1.5–2.5 px) with the key line.; Large colour areas show **woodgrain** and **baren rubbing** (uneven ink density, circular streaks) and fine **goma-zuri** specks.; Bokashi**, hand-wiped gradients, in skies and water.\nCOLOR LOGIC: - A pigment set, not a colour wheel: 6–9 flat hues, each printed from its own block, over the paper ground. No gradients except bokashi, no shading on forms. - Sumi key line over everything; paper is the white (no white pigment for foam, snow, mist, blank sky). - One dominant hue family carries sky and water (in the 19th-century prints, Prussian blue); red is rare: seals, a sun, one garment or tab.",
    "iconEmoji": "📜",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "newsreel",
    "name": "1920s Newsreel",
    "nameCn": "1920s 新闻影片",
    "num": "64",
    "category": "Edit & Documentary",
    "engine": "2d-css",
    "description": "1926: the papers say the Charleston will ruin America's knees; at Ford's own picnic the kids dance it anyway.",
    "recommendedUses": [
      "History stories",
      "Fads & eras",
      "Anniversaries"
    ],
    "filmExample": "Knock-Knee Alert",
    "directingPrompt": "STYLE: 1920s Newsreel (1920s 新闻影片) - Edit & Documentary.\nESSENCE: A sound newsreel of the late 1920s, cut from real archive material: a searchlight-and-globe ident with a brass fanfare, a newspaper that spins into the lens, a fast and cheerful announcer on an optical soundtrack, place-and-date cards, maps, magazine pages and documents, wipes, flips and irises, and a hot band that can stop dead for the punchline.\r References (grammar only): **Fox Movietone News** and **Universal Newspaper Newsreel** (1927–1930s) — the ident ritual, the announcer's patter, one story per location, the stinger after the last story; **Pathé News** — the item title card; Hollywood's **spinning newspaper** montage; **1920s hot dance bands** (Charleston rhythm, banjo, tuba). Never copy a real newsreel's name, logo, globe design, typeface or fanfare.\nDIRECTOR VISION: \"1926: the papers say the Charleston will ruin America's knees; at Ford's own picnic the kids dance it anyway.\"\nRULES & GRAMMAR: Archive in a projected gate: 1.37:1 picture, full height, rounded corners, black outside; everything inside it shares one silver grade, gate weave, flicker, scratches and dust.; News objects** do the explaining: newspapers, magazine pages, books, telegrams, maps, records. They are filmed (spun, slammed, panned, turned, underlined), never typeset as slides.; A voice talks over everything: short exclamations, half joking, never a lecture.; Music is a band, and it edits: cuts land on the band's beats; the band stops dead to let a line land; a period record can take over the soundtrack.\nCOLOR LOGIC: - Monochrome warm silver for the picture; values do the work (check every shot as a thumbnail). - Type is cream on near-black (`f3eee4` / `d6cfc0` on `rgba(12,11,10,.8)`), framed by a 2 px cream rule; marks are a slightly warm white grease pencil; underlines on printed pages are dark soft lead. - Packaging silver: Art Deco gradient lettering `fff → d9d4ca | 9e978a → efebe2` with a hard \"metal\" break at the middle and a black outline (0.12 em).",
    "iconEmoji": "📰",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "news-package",
    "name": "Broadcast News Package",
    "nameCn": "电视新闻包装",
    "num": "70",
    "category": "Edit & Documentary",
    "engine": "2d-css",
    "description": "Four AI stories from one week in a full on-air package: rundown, headline strap, price board, spec card.",
    "recommendedUses": [
      "News round-ups",
      "Bulletins",
      "Market updates"
    ],
    "filmExample": "The Week in AI",
    "directingPrompt": "STYLE: Broadcast News Package (电视新闻包装) - Edit & Documentary.\nESSENCE: A television newsroom's on-air package, built entirely in code: a sting that becomes the channel bug, a rundown of today's stories that opens and closes the bulletin, a lower-third strap that never leaves the bottom of the frame, and full-frame graphics (split-flap price boards, a line breaking a threshold, explainer maps, documents flying out of a city, quote cards, spec cards with proportion bars, stamps) that carry the facts. The style is the **package system plus its cutting rules**, not a drawing style. 16:9, a clean frame: no burned-in subtitles, no news crawl.\r References (grammar only): evening network news headline menus, financial-channel market graphics, European news channels' explainer maps, tech-desk spec cards. Never copy a broadcaster's logo, set, fonts, colours, music or idents, and never name them in the film.\nDIRECTOR VISION: \"Four AI stories from one week in a full on-air package: rundown, headline strap, price board, spec card.\"",
    "iconEmoji": "📰",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "caption-news",
    "name": "Caption News",
    "nameCn": "字幕新闻",
    "num": "63",
    "category": "Edit & Documentary",
    "engine": "2d-css",
    "description": "America lost 1.3 million bee colonies, yet the count rose 6 %: a news short that works with the sound off.",
    "recommendedUses": [
      "Social news",
      "Report explainers",
      "Data shorts"
    ],
    "filmExample": "The Bee Ledger",
    "directingPrompt": "STYLE: Caption News (字幕新闻) - Edit & Documentary.\nESSENCE: Social-video news that reads with the sound off. Real footage, photos and the source document are the ground; huge captions are the lead actor, slammed in a chunk at a time with one keyword on a yellow block. Hard cuts on a music grid, numbers that roll, a source tag that slides in whenever a figure appears, and the original document highlighted on screen before its number is believed. 16:9, built for a feed.\r References (grammar only): the captions-first social news of the mid-2010s (NowThis, AJ+), horizontal explainers that set big type over footage (Bloomberg Quicktake). Never copy their logos, fonts, colour ratios, idents or shots, and never name them in the film.\nDIRECTOR VISION: \"America lost 1.3 million bee colonies, yet the count rose 6 %: a news short that works with the sound off.\"",
    "iconEmoji": "📰",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "kino-montage",
    "name": "Constructivist Montage",
    "nameCn": "构成主义蒙太奇",
    "num": "68",
    "category": "Edit & Documentary",
    "engine": "2d-css",
    "description": "The Empire State's 1931 brochure credits its builders; the site film and Hine's photos answer: 2,500 a day.",
    "recommendedUses": [
      "Industry histories",
      "Milestones",
      "Collective effort"
    ],
    "filmExample": "410 Days",
    "directingPrompt": "STYLE: Constructivist Montage (构成主义蒙太奇) - Edit & Documentary.\nESSENCE: Real archive footage, photographs and documents, printed as one ink-and-paper poster with a single red, and cut on a machine beat. Diagonal bands carry the type; windows cut along the axis hold the film; people are scissored out of photographs and stacked into structures; numbers count, documents are marked in red, and two images collide to make a third idea.\r References (grammar only): Soviet montage cinema of the 1920s (city symphonies with split screens, counting and machine rhythm; \"intellectual\" montage where A + B yields a concept), constructivist posters and photomontage (red / black / paper, steep diagonals, photo cut-outs with geometric blocks, type as structure). Never copy their shots, layouts, slogans or lettering, and never name them in the film.\nDIRECTOR VISION: \"The Empire State's 1931 brochure credits its builders; the site film and Hine's photos answer: 2,500 a day.\"\nCOLOR LOGIC: - Everything photographic is ink-on-paper; nothing else has colour. Red is never laid on red: a red block on a red ground becomes ink. - Alternate grounds to make cuts land: paper scene → ink scene → paper. In an acceleration the background itself alternates red / ink per cut.",
    "iconEmoji": "📰",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "countdown",
    "name": "Live Countdown Split-screen",
    "nameCn": "实时倒计时分屏",
    "num": "65",
    "category": "Edit & Documentary",
    "engine": "2d-css",
    "description": "The last minute of the Artemis II launch, uncut: one cell opens to nine, and they merge into one at ignition.",
    "recommendedUses": [
      "Launches",
      "Countdowns",
      "Live events"
    ],
    "filmExample": "Counting Itself Down",
    "directingPrompt": "STYLE: Live Countdown Split-screen (实时倒计时分屏) - Edit & Documentary.\nESSENCE: An edit style, not a look. Real footage of one event with a known zero (a launch, a verdict, a final whistle, polls closing), shown in real time: screen time equals event time, a clock ticks every second, and the screen splits into more and more cells as the moment nears, every cell showing the same second. At zero the cells merge into one picture and the clock flips.\r References (grammar only): the real-time clock and splitting screens of the TV series *24*; the multi-camera archive panels and mission-time codes of the documentary *Apollo 11* (2019). Never copy their type, colours, sounds, graphics or shots, and never name them in the film.\nDIRECTOR VISION: \"The last minute of the Artemis II launch, uncut: one cell opens to nine, and they merge into one at ignition.\"",
    "iconEmoji": "📰",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "telestrator",
    "name": "Sports Telestrator",
    "nameCn": "体育战术板",
    "num": "69",
    "category": "Edit & Documentary",
    "engine": "2d-css",
    "description": "Down 3–0 at half-time, Fenerbahçe scored three in 12 minutes: freeze, draw, split screen, shot map.",
    "recommendedUses": [
      "Sports analysis",
      "Match recaps",
      "Coaching"
    ],
    "filmExample": "Freeze Frame",
    "directingPrompt": "STYLE: Sports Telestrator (体育战术板) - Edit & Documentary.\nESSENCE: The TV football analysis segment: play the clip at full speed, rewind, freeze it, and draw on the broadcast picture — rings under players' feet, marker arrows for the ball, a red patch for the space nobody covered — then play on, switch angles, count the frames, and flatten the pitch into a board. Real match footage is the ground; every line is drawn on top of it and moves with it. A studio show's packaging (sting, corner bug, score bar, a yellow wipe) holds it together. 16:9.\r References (grammar only): touch-screen analysis segments in televised football (the \"telestrator\" pundit's board), and explainer channels that annotate real match footage. Never copy a broadcaster's or channel's logo, fonts, colours, idents or graphics, and never name them in the film.\nDIRECTOR VISION: \"Down 3–0 at half-time, Fenerbahçe scored three in 12 minutes: freeze, draw, split screen, shot map.\"",
    "iconEmoji": "📰",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "city-symphony",
    "name": "Time-lapse Symphony",
    "nameCn": "延时交响",
    "num": "66",
    "category": "Edit & Documentary",
    "engine": "2d-css",
    "description": "One day in New York in time-lapse: rivers of light, a grid on the sixteenths, 1899 beside today.",
    "recommendedUses": [
      "City films",
      "Music montages",
      "Openers"
    ],
    "filmExample": "One Day in New York",
    "directingPrompt": "STYLE: Time-lapse Symphony (延时交响) - Edit & Documentary.\nESSENCE: A city film cut like a piece of minimalist music: time-lapse turns traffic, crowds and clouds into rivers of light, the cuts get denser with the score's subdivisions, one thing is slowed almost to a stop, and the film ends on a hard cut to black on a downbeat. No narrator. The music carries it.\r Grammar learned from the city-symphony tradition and the \"Qatsi\" films (Reggio / Fricke, scores in the Philip Glass manner). Nothing is taken from those films: no footage, no melody, no title lettering, no names in the film.\nDIRECTOR VISION: \"One day in New York in time-lapse: rivers of light, a grid on the sixteenths, 1899 beside today.\"\nRULES & GRAMMAR: An edit style.** The picture is real footage of a place (time-lapse, hyperlapse, aerials, slow motion, archive film, photographs). The style lives in *how time is bent* and *where the cuts fall*, not in a drawn look.; The score is the script.** It is written first, with a clear arc: minimal repetition → acceleration → climax → a sudden stop → acceleration again → hard stop → a quiet coda. Every cut sits on a beat or a subdivision of it.; Machines fast, people slow.** Cars, trains, clouds and light are sped up until they become lines; the one slowed moment is something fragile (a soap bubble, steam, a flag, a flock), and people appear as crowds, tracks or long-exposure ghosts.; Few words, each one earned.** On-screen text is a title, a handful of numbers that state the size of the place (each from an official source), an archive date, and one line from a real public-domain text at the end.",
    "iconEmoji": "📰",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "visual-investigation",
    "name": "Visual Investigation",
    "nameCn": "视觉调查",
    "num": "67",
    "category": "Edit & Documentary",
    "engine": "2d-css",
    "description": "Newsreel, photos, testimony and the 1937 inquiry on one clock: five sources point to the same spot.",
    "recommendedUses": [
      "Reconstructions",
      "Fact-checks",
      "Incident reports"
    ],
    "filmExample": "The Hindenburg: Four Minutes, 32 Seconds",
    "directingPrompt": "STYLE: Visual Investigation (视觉调查) - Edit & Documentary.\nESSENCE: A cold investigation desk: footage, photographs, documents, sound and maps from one real event, laid out on one shared clock so they check each other. The clock lives inside the picture — timestamps on the evidence, a playhead on a data chart, a stopwatch over the decisive seconds; frozen frames are circled and magnified; quotes are highlighted on the page they come from; a plan shows where cameras stood and where they looked; what is known and what is not are kept apart; at the end every piece of evidence is pulled into one map.\r References (grammar only): newspaper visual-investigation videos, forensic-architecture reconstructions, broadcast verification units. Never copy them, quote their names or use their branding.\nDIRECTOR VISION: \"Newsreel, photos, testimony and the 1937 inquiry on one clock: five sources point to the same spot.\"",
    "iconEmoji": "📰",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "archive-lighttable",
    "name": "Archive Light Table",
    "nameCn": "档案灯台",
    "num": "62",
    "category": "Evidence Films",
    "engine": "2d-css",
    "description": "The telegram said 57 seconds; under a loupe, the Wrights' glass negatives and the archive say 59.",
    "recommendedUses": [
      "Brand history",
      "Archive stories",
      "Museums"
    ],
    "filmExample": "Two Seconds Short",
    "directingPrompt": "STYLE: Archive Light Table (档案灯台) - Evidence Films.\nESSENCE: Real archive objects (glass negatives, slides, letters, telegrams, clippings, drawings) lie on a cool, backlit light table. A loupe comes down on one of them, and inside the glass the object comes alive: a negative turns positive, a line of type lights up, a number lifts off the page, a photograph opens into depth. Precise catalogue numbers, dates and readings are pinned to the objects. Clean, modern and quiet, with no vintage filter.\r References (grammar only): archive documentaries that push into still photographs; visual investigations that annotate real imagery (one line, one reading, one source per screen); product macro films (glass edges, transmitted light). Copy none of their layouts, typefaces, shots or music, and never name them in the film.\nDIRECTOR VISION: \"The telegram said 57 seconds; under a loupe, the Wrights' glass negatives and the archive say 59.\"\nRULES & GRAMMAR: The objects are real: scans of public-domain or licensed archive items, at their true proportions, with their real damage (broken corners, emulsion edges, folds, pencil marks). Nothing in them is drawn or generated.; Light comes from below: the table glows a near-white cool grey; film and glass transmit it, paper glows warm at its edges, opaque things read darker than the table.; The loupe is the camera's door: every dive into an object goes through a loupe that lands on it. The inside of the lens is where the object changes state.; Catalogue truth: every object carries its real identifier, date and title from its holder; numbers on screen come from the record.\nCOLOR LOGIC: - Neutral ground: the light table (near-white, cool) and the archive's own tones (silver greys, paper tans). Do not regrade the archive into a colour scheme. - One signal colour (e.g. a signal orange) for marks, readings, anchors and the verdict; never as a fill behind pictures, never for decoration. - Text is ink (near-black) on light areas and paper-white on dark caption plates; choose the contrast by the ground, never colour on colour.",
    "iconEmoji": "🔬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "data-physical",
    "name": "Data Physicalization",
    "nameCn": "数据实物化",
    "num": "59",
    "category": "Evidence Films",
    "engine": "2d-css",
    "description": "Twelve years of wind and solar stacked as real plates, spiralling round a walnut dial until solar overtakes.",
    "recommendedUses": [
      "Annual reports",
      "Investor decks",
      "Energy data"
    ],
    "filmExample": "Two Spirals",
    "directingPrompt": "STYLE: Data Physicalization (数据实物化) - Evidence Films.\nESSENCE: Real statistics built as real objects: every unit is a countable piece of material (a plate, a block, a coin, a bar) stacked to exact scale on a crafted base, shot like a product in a studio — soft key, long shadows, shallow depth of field, physically based materials. The camera reads a number at the edge of one plate, follows the data as it grows, and pulls back until the chart is an installation.\r References (grammar only): data-sculpture and physical-visualisation practice (one unit = one object, the object is the axis); product and still-life photography (a warm key at a low angle, a cool rim, a seamless sweep); annual-report editorial design (one reading per screen, a source line, a quiet grotesk). Copy none of them; never name them in the film.\nDIRECTOR VISION: \"Twelve years of wind and solar stacked as real plates, spiralling round a walnut dial until solar overtakes.\"\nRULES & GRAMMAR: The unit is an object.** One plate, block or coin equals one stated quantity, and the rule is said on screen once (\"1 plate = 10 GW\"). A heavier material marks every tenth unit, so the stack is its own ruler.; Scale is exact.** Heights, counts and areas are computed from the data; rounding is one unit at most and written in the facts. Two series compared on the same base use the same unit.; Studio light, real matter.** Metal reflects an HDRI, wood shows grain, acrylic transmits; nothing glows, nothing is outlined, no fake UI.; Growth is assembly.** Data increases by pieces being placed, one after another, with weight and sound; it never scales or morphs.\nCOLOR LOGIC: - The set is warm and neutral: a seamless greige sweep, the base in a natural material, the series in material colours (silver, pale teal, brass, oak). Material, not paint, separates series. - One accent (e.g. signal orange) for the reading or verdict that matters on this screen; nothing else is accent-coloured. - Ink is near-black at two strengths (value, then labels at ~60 %).",
    "iconEmoji": "🔬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "briefing-board",
    "name": "Engineering Briefing Board",
    "nameCn": "工程简报板",
    "num": "56",
    "category": "Evidence Films",
    "engine": "2d-css",
    "description": "Four bridge types are tested on one briefing wall, and the ship that must pass under picks the winner.",
    "recommendedUses": [
      "Engineering",
      "Option comparisons",
      "Briefings"
    ],
    "filmExample": "The Ship Decides",
    "directingPrompt": "STYLE: Engineering Briefing Board (工程简报板) - Evidence Films.\nESSENCE: One real whiteboard wall, filmed: window light on enamel, ghosts of erased marker, frame and tray. Cut-out photographs of real things land on it with weight; tags, magnets, a ruler and stamps are pinned to it; marker ink draws itself in three colours with fixed meanings. The camera rides the lines from fact to fact and only at the end pulls back to show the whole briefing.\r References (grammar only): explainers filmed on a map wall; the long pull-back over a wall covered in work; drafting conventions (plan above elevation, dimension lines, hatching). Never copy them or name them in the film.\nDIRECTOR VISION: \"Four bridge types are tested on one briefing wall, and the ship that must pass under picks the winner.\"\nCOLOR LOGIC: - Ground: the enamel and its light falloff; the wall around is neutral warm grey. - Ink: graphite = names, rules, facts; blue = water and measurement (dimensions, projection lines, measured numbers); red = the decision (a rejection, the key word of a verdict, the one mark to notice); grey for drafting only (extension lines, hatching). - Red is rare: two or three red marks per frame at most, never on a red object. Full colour belongs to the photographs; props stay neutral; a red magnet is a verdict.",
    "iconEmoji": "🔬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "teardown",
    "name": "Exploded Teardown",
    "nameCn": "产品拆解",
    "num": "60",
    "category": "Evidence Films",
    "engine": "2d-css",
    "description": "Half an open-source keyboard comes apart in one orbit, down to the chip, then closes with its real dimensions.",
    "recommendedUses": [
      "Hardware launches",
      "Product pages",
      "Spec explainers"
    ],
    "filmExample": "21 Keys, Opened",
    "directingPrompt": "STYLE: Exploded Teardown (产品拆解) - Evidence Films.\nESSENCE: A real product, built from its own engineering files (CAD, PCB layout, bill of materials), lit like a studio packshot and taken apart in front of the camera: the layers lift on one axis, the camera travels between them, every part is named with the numbers its files contain, and it closes again into one object.\r References (grammar only): hardware-launch exploded films (layer stagger, orbit timing), repair-guide teardowns (opening order, the macro on the part that matters), engineering drawing (leaders, dimension lines). Never copy their products, layouts, typefaces or music, or name them in the film.\nDIRECTOR VISION: \"Half an open-source keyboard comes apart in one orbit, down to the chip, then closes with its real dimensions.\"\nRULES & GRAMMAR: the object is real and exact: geometry, positions and counts come from the product's own files (STEP, KiCad, BOM, assembly guide). Nothing is eyeballed that a file can give;; it is shown apart: layers float on one axis with even, readable gaps, each still oriented as it sits in the product;; it is photographed, not drawn: physically based materials, a studio key light, a cool rim, an HDRI reflection, soft contact shadow on an invisible floor;; the numbers live on the object: thin leader lines from a dot on the part, dimension lines with ticks drawn in the scene's own perspective, never a table beside it;\nCOLOR LOGIC: - The product brings its own colours; the frame around it is neutral and dark, so the product is always the brightest, most saturated thing. - Interface ink is one warm white at two strengths (names at full, specs at about 60 %), plus one accent reserved for measured things: dimension lines, label indices and one matching detail on the product itself. - Values are ordered: ground darkest, product mid to light, labels lightest. Never put text on a busy, bright part without a dark backing.",
    "iconEmoji": "🔬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "lidar-survey",
    "name": "LiDAR Survey",
    "nameCn": "点云测绘",
    "num": "57",
    "category": "Evidence Films",
    "engine": "2d-css",
    "description": "A laser survey strips the canopy off a Connecticut forest and finds 3.4 km of old farm walls.",
    "recommendedUses": [
      "Heritage",
      "Environment",
      "Site surveys"
    ],
    "filmExample": "The Fields Under the Forest",
    "directingPrompt": "STYLE: LiDAR Survey (点云测绘) - Evidence Films.\nESSENCE: Real airborne laser points of a real place, floating in the dark as a measured cloud; a scan line or a cutting plane passes through them and the points condense into a solid, raking-lit surface, which is then measured with hairline instruments. One designed camera move carries the whole film: the cloud is something you fly through, not a picture you look at.\r References (grammar only): survey and archaeology lidar visualisations (colour as height, the canopy removed); architectural section drawings (a cut, dimensioned); museum film cadence (one held reading per screen). Copy none of their layouts, ramps, typefaces or music, and never name them in the film.\nDIRECTOR VISION: \"A laser survey strips the canopy off a Connecticut forest and finds 3.4 km of old farm walls.\"\nRULES & GRAMMAR: The cloud is the data: every point is a real return at its measured position; points appear, glow, lift away or give way to a surface, but are never moved into a shape.; Points become a surface: a front (scan line, cutting plane) behind which the cloud condenses into a solid model of the same place.; Classification is a lever: ground, vegetation, buildings, water are layers to peel, isolate and recolour.; Measurement in hairlines: one reading at a time, in the accent, attached to what it measures; numbers from the points or an official source.\nCOLOR LOGIC: - Background near-black with a cold tint; never pure black, never a gradient sky. - Points: one ramp by height or class, desaturated (deep green-teal → pale; or grey → white); intensity modulates value, not hue. No rainbow elevation ramps. - The front and seams: one cool near-white; it is light, not a colour.",
    "iconEmoji": "🔬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "microscope",
    "name": "Microscope Story",
    "nameCn": "显微叙事",
    "num": "61",
    "category": "Evidence Films",
    "engine": "2d-css",
    "description": "One continuous move from a liver slide to a single nucleus; two circles, counted pixel by pixel, differ 2.4 times in blue.",
    "recommendedUses": [
      "Biomedicine",
      "Materials science",
      "Skincare science"
    ],
    "filmExample": "Measured Blue",
    "directingPrompt": "STYLE: Microscope Story (显微叙事) - Evidence Films.\nESSENCE: Real, licence-clean microscopy of a real specimen, seen as it is, and one continuous change of scale that carries the viewer from the glass slide in the hand to a single cell. Focus breathes when the magnification changes, a focal plane sweeps when the camera lands, and every scale bar, field of view and reading comes from the image's own metadata.\r References (grammar only): Charles and Ray Eames' *Powers of Ten* (one continuous change of scale with a readout riding along); premium microscope launch films (dark bench, glass catching light, restrained marks, clean instrument sound); digital-pathology viewers' instruments (scale bar, field of view, magnification). Copy none of their layouts, interfaces, typefaces or music; never name them in the film.\nDIRECTOR VISION: \"One continuous move from a liver slide to a single nucleus; two circles, counted pixel by pixel, differ 2.4 times in blue.\"\nRULES & GRAMMAR: The specimen is a photograph: a real micrograph or whole-slide scan of the actual sample, CC0, public domain or CC BY. Nothing on the specimen is drawn, retouched or generated. A whole-slide image (WSI) is the ideal source: one sample, one registered pyramid from millimetres to microns, with the pixel size in its metadata.; Scale is the camera: one log-space dive (and, when the story wants it, the climb back) through nested plates of the same sample. The scale bar shortens and jumps in a 1-2-5 sequence, the field-of-view readout rolls, the magnification steps.; Focus has a grammar: a rack-in from soft at the start, a short breath (blur + a hint of field change) each time the magnification changes, a focal-plane sweep across the frame when the camera lands.; Readings are measured: every number is computed from the file (pixel size × pixels) and the screen says how it was measured. Describe what was measured; never diagnose. Keep a `FACTS.md` in the project folder (claim, source URL, quoted wording, or the measurement method) and deliver it with the film.\nCOLOR LOGIC: - Glass: warm paper white. Bench: graphite. The stain is evidence and keeps its true colour (e.g. trichrome red and blue, H&E pink and purple). - One accent, cool and away from the stain's hues (mint against red and blue; amber against a green or purple stain), only for the measured reading and the counted pixels. - Ink on glass is near-black; type on stain sits on a frosted panel in warm white.",
    "iconEmoji": "🔬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "white-model",
    "name": "Projection on White Model",
    "nameCn": "白模投影",
    "num": "58",
    "category": "Evidence Films",
    "engine": "2d-css",
    "description": "A projector paints Rotterdam's white model layer by layer, from the 1940 gap to today's towers.",
    "recommendedUses": [
      "Urban planning",
      "Exhibitions",
      "City data"
    ],
    "filmExample": "How a Flattened City Grew Back",
    "directingPrompt": "STYLE: Projection on White Model (白模投影) - Evidence Films.\nESSENCE: A pure white massing model of a real place stands on a plinth in a dark room, and a projector paints data onto it as light: one layer at a time, falling on the surfaces that face it, spilling a little past the plate. The model never changes; only the light on it does.\r References (grammar only): projection-mapped planning models in city galleries (the dark room, the soft throw, colour only on white surfaces); macro model photography (shallow focus at rooftop height); editorial data graphics (one figure, one label, one source per layer). Copy none of their layouts, typefaces, colours or music, and never name them in the film.\nDIRECTOR VISION: \"A projector paints Rotterdam's white model layer by layer, from the 1940 gap to today's towers.\"\nRULES & GRAMMAR: The model is real geometry of a real place: building footprints and heights from open data (§2), extruded at a stated scale (1:1000, 1:2000…). Nothing on the model is invented or \"representative\", and no generated image ever stands in for the place.; The model is white; data is light.** Colour is never painted into the material: it is projected, so it brightens surfaces that face the projector, fades on walls turned away, stops at the edge of the throw and reaches a little onto the plinth.; Layers arrive one at a time**, each with its own gesture of light (a wash, a pop-on, a rising level, a moving sun), and each answers the question the last one raised.; A physical room: house lights, a projector that strikes and switches, a plinth, darkness around it. Lights out is where the data starts; lights up is where it ends.\nCOLOR LOGIC: - Neutral ground: white model, dark room (near black), dark plinth. Projector black level is a cool near-black on the plate. - One hue family per layer, chosen for the data: a single categorical accent for \"the old/the exception\" (e.g. warm amber), a sequential ramp for continuous data (blue → cyan → white for time, violet → magenta → peach for height). - A colour may return only with the same meaning (the \"before\" colour reused later marks the same set of buildings).",
    "iconEmoji": "🔬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "satellite-briefing",
    "name": "Satellite Briefing",
    "nameCn": "卫星简报",
    "num": "55",
    "category": "Evidence Films",
    "engine": "map",
    "description": "A satellite follows the map to the Aral Sea and finds a desert; only the part someone dammed came back.",
    "recommendedUses": [
      "Climate",
      "News explainers",
      "Geography"
    ],
    "filmExample": "The Map Still Says Sea",
    "directingPrompt": "STYLE: Satellite Briefing (卫星简报) - Evidence Films.\nESSENCE: Real satellite imagery of a real place, graded down to an analyst's grey, with thin white measurement lines drawn on the ground: a lock-on reticle, outlines, a range line, one reading. One continuous zoom built from stacked imagery plates carries the viewer from orbit to the ground and back, and time can run inside one locked frame.\r References (grammar only): open-source investigation films that annotate satellite pictures (thin lines on imagery, one claim per screen, measuring as the plot); the Eameses' *Powers of Ten* (one continuous change of scale with a readout); NASA Earth Observatory's *World of Change* (one place, time running). Copy none of their layouts, typefaces, icons or music; never name them in the film.\nDIRECTOR VISION: \"A satellite follows the map to the Aral Sea and finds a desert; only the part someone dammed came back.\"\nRULES & GRAMMAR: The ground is a photograph: real, licence-clean, georeferenced satellite or aerial imagery of the actual place. Nothing on the ground is drawn, stylised or generated.; Two layers, two truths: the imagery is what the satellite saw; the hairlines are what the analyst measured. Marks are thin, white, sparse, and sit on real coordinates.; The grade moves with the story: orbit in true colour, the analysis layer in grey, colour back only where the story turns.; Scale is the camera: one zoom from orbit to the ground built from nested plates, with an altitude readout and a scale bar from the same camera.\nCOLOR LOGIC: - Neutral ground: grey, roughly 3–65 % in value. White means measured. - One accent (warm, e.g. amber) for the single reading on screen, never decoration. - A second hue may mark the claim the imagery tests (a map, a plan, a promise): flat, cartographic, never used for anything measured.",
    "iconEmoji": "🔬",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "pixel-rpg",
    "name": "16-bit Pixel RPG",
    "nameCn": "16-bit 像素 RPG",
    "num": "29",
    "category": "Games",
    "engine": "2d-css",
    "description": "At the final boss door a hero saves the game, and the save screen replays the whole journey.",
    "recommendedUses": [
      "Game trailers",
      "Recaps",
      "Nostalgia"
    ],
    "filmExample": "The Last Save Point",
    "directingPrompt": "STYLE: 16-bit Pixel RPG (16-bit 像素 RPG) - Games.\nESSENCE: A short film that looks, sounds and *behaves* like a mid-90s console role-playing game: 320×180 pixels, a limited indexed palette, text boxes that type, menus, save files, chip music with echo.\r References (grammar only): mid-90s console RPGs as a system of dialog boxes, menus, battles, overworlds and save points; the palette tricks of indexed hardware (palette swaps, fades by steps, cycling); the colour-depth history of consoles (4 shades → 8-bit → 16-bit). Never use existing game names, characters, UI frames, fonts, logos, melodies or sound effects. Learn the grammar, not the assets.\nDIRECTOR VISION: \"At the final boss door a hero saves the game, and the save screen replays the whole journey.\"\nRULES & GRAMMAR: 320×180 native pixels**, scaled ×6 nearest-neighbour to 1080p; everything, text included, lives in the framebuffer.; A limited, indexed palette**; gradients are **ordered dither**, never blends.; Sprites** around 20–34 px tall animating in a handful of frames; faces act in **portraits**.; Story told the way a game tells it: dialog boxes with portraits, menus, status bars, battle messages, save files, item fanfares.\nCOLOR LOGIC: - Palette = feeling. Colour depth, fades and swaps are story tools; change the whole palette by table, never by alpha. - Colour depth can stand for time: older = fewer colours, lower resolution. - Protected indices: a few colours exempt from every effect become the thread through the film and allow match cuts between eras. Use one or two; more and they stop meaning anything.",
    "iconEmoji": "👾",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "game-show",
    "name": "Game Show Flat",
    "nameCn": "综艺节奏扁平",
    "num": "33",
    "category": "Games",
    "engine": "2d-css",
    "description": "The history of AI as a rhythm game: models take the stage on the beat, and a report card closes the show.",
    "recommendedUses": [
      "Tech timelines",
      "Year in review",
      "Variety shows"
    ],
    "filmExample": "Rhythm of AI, 1997 → 2026",
    "directingPrompt": "STYLE: Game Show Flat (综艺节奏扁平) - Games.\nESSENCE: A rhythm-game variety show in flat vector: toy-like mascots with thick ink outlines on candy-coloured stripes and sunbursts, every hit landing on a fixed tempo grid, call-and-response patterns, and a judgement word when each round is won.\r References (grammar only): rhythm-action party games in the Rhythm Heaven mould (cue → answer, round cards, judgement words), Japanese variety-show telops (thick outlined captions, stripe and sunburst sets), WarioWare-style stage cards. Never use their names, characters, UI, levels or music.\nDIRECTOR VISION: \"The history of AI as a rhythm game: models take the stage on the beat, and a report card closes the show.\"\nRULES & GRAMMAR: Everything is on the grid.** One fixed, fast tempo. Every pop, drop, stamp, typed character and camera punch sits at a (bar, beat) and is also a sound event; the score is generated from the picture's own timeline, so they can't drift.; One drawing kit, many sets.** Flat fills, one heavy ink outline, round caps, hard offset shadows; each round gets a new saturated background colour and pattern.; Characters are toys.** One body construction for the whole cast, told apart by colour, a belly patch, one head accessory and a name tag. They hop on the beat, squash on hits, throw arms up on a shout.; A round = a repeatable verb + a win.** The topic is split into rounds; each round has one action that can repeat on a beat, and ends on a judgement the audience reads in one glance.\nCOLOR LOGIC: - Ink + paper + candy. Near-black ink, white, and a warm cream for cards and paper props; around eight saturated candy hues (yellow, orange, red, pink, green, lime, sky, blue) plus two or three deep hues with darker partners for night or finale sets. - One set = one hue. The background, its pattern and the round card share a hue; the card changes colour to match the set it introduces. Neighbouring rounds never share a hue. - Characters own colours. A contestant's body colour is its identity and never changes; keep it distinct from the set it stands on (a character is never the same hue as the background).",
    "iconEmoji": "👾",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "hd-2d",
    "name": "HD-2D",
    "nameCn": "HD-2D",
    "num": "31",
    "category": "Games",
    "engine": "2d-css",
    "description": "The lighthouse goes dark; a girl carries the last flame through a night forest and up the storm cliffs.",
    "recommendedUses": [
      "Game trailers",
      "Fantasy",
      "Story films"
    ],
    "filmExample": "The Lampbearer",
    "directingPrompt": "STYLE: HD-2D (HD-2D) - Games.\nESSENCE: Hand-made pixel sprites standing like paper cut-outs inside a lit, fogged, fully 3D diorama, shot from a high three-quarter angle through a tilt-shift lens: a toy world where every lamp throws a real shadow.\r References (grammar only): *Octopath Traveler* (Square Enix × Acquire, 2018) and its sequel (2023), the games that defined the HD-2D look. Learn the grammar: sprite-in-diorama, high 3/4 camera, tilt-shift focus band, point lights with shadows, heavy bloom and vignette, framed dialogue box. Never use their characters, places, logos, UI ornaments or music, and never name them in the film.\r Name: \"HD-2D\" is Square Enix's term (and trademark) for that look. The library borrows it only to describe the style; this style and its demo have no connection to Square Enix and are not endorsed by it. Don't use \"HD-2D\" as a title or brand in a film.\nDIRECTOR VISION: \"The lighthouse goes dark; a girl carries the last flame through a night forest and up the storm cliffs.\"\nCOLOR LOGIC: - Two temperatures: one large ambient key (cold, or pale, or dusty) against small warm or saturated practicals. The practicals carry the story; the ambient carries the mood. - The darkest value is a warm ink, never pure black; the brightest is the light source itself, bloomed. - Each set owns one fog colour and one light key, so a cut to a new place reads instantly.",
    "iconEmoji": "👾",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "microgame",
    "name": "Microgame Frenzy",
    "nameCn": "微游戏快闪",
    "num": "32",
    "category": "Games",
    "engine": "2d-css",
    "description": "A clumsy cadet survives a five-second boot camp, faster and faster, until the boss: landing home.",
    "recommendedUses": [
      "Game trailers",
      "Onboarding",
      "Social shorts"
    ],
    "filmExample": "Five-Second Astronaut",
    "directingPrompt": "STYLE: Microgame Frenzy (微游戏快闪) - Games.\nESSENCE: A rapid-fire party-game film: one command word, a few seconds, one action. Every microgame is drawn in a completely different art style, and the film keeps getting faster.\r Genre reference (grammar only): the WarioWare series. Never use its name, characters, UI, microgames or music.\nDIRECTOR VISION: \"A clumsy cadet survives a five-second boot camp, faster and faster, until the boss: landing home.\"\nRULES & GRAMMAR: A microgame = a shouted command word + 2.5–4 s + one action + one result** (success, or a funny failure).; Each microgame uses a different visual medium** (crayon, ink wash, terminal, risograph, pixel, blueprint, Swiss type, clay, cut paper, woodcut…). The jolt of each switch is both the joke and the beat.; One fixed home look** holds the film together: a show stage with a host, a lives counter and a stage number, which the film returns to between games.; It keeps accelerating: every few games tempo, game length, dwell, command hold and animation frame rate step up together.\nCOLOR LOGIC: - The home stage owns a saturated party palette: a deep ground behind a rotating sunburst, two or three loud accents, plus a fixed success colour and a fixed fail colour used by stamps and the lives board only. - Each medium brings its own palette from its tradition (wax colours, one-ink-plus-vermilion, amber phosphor, three riso plates, a limited pixel palette, white-on-blue, black-white-red). Never tint a medium with the home palette. - One accent follows the hero across media where the medium allows (a single vermilion dot in ink, an inverse glyph in a terminal, a signal-red circle in Swiss type): it is how the eye finds the hero after a switch.",
    "iconEmoji": "👾",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "spy-titles",
    "name": "60s Spy Title Sequence",
    "nameCn": "60s 间谍片头",
    "num": "17",
    "category": "Graphic & Type",
    "engine": "2d-css",
    "description": "Opening titles for an imaginary 1964 spy film: a chase for a stolen key until the shapes lock into the title.",
    "recommendedUses": [
      "Title sequences",
      "Event openers",
      "Trailers"
    ],
    "filmExample": "The Velvet Cipher",
    "directingPrompt": "STYLE: 60s Spy Title Sequence (60s 间谍片头) - Graphic & Type.\nESSENCE: A cut-paper, four-ink opening title sequence for a film that never existed: silhouettes move through sets built out of the credits themselves, every brass stab is a cut, and a title is assembled from the pieces.\r References (grammar only): Saul Bass's titles for *North by Northwest*, *Anatomy of a Murder* and *Vertigo* (flat opaque inks, abstraction down to silhouettes, type as structure); the 2002 homage by Kuntzel + Deygas for *Catch Me If You Can* (a cut-paper chase through graphic sets, lateral tracking). Not a gun-barrel opening, not a tiptoeing cartoon panther, not a copy of any real title's logo, lettering, characters or shots.\nDIRECTOR VISION: \"Opening titles for an imaginary 1964 spy film: a chase for a stolen key until the shapes lock into the title.\"\nRULES & GRAMMAR: Flat, opaque inks on paper: four colours, no gradients.; Hand-cut edges** on every shape; pieces layered with cut gaps and small paper shadows.; Abstraction down to silhouettes: figures in profile, all acting in outline and timing.; Typography is the picture's structure: credits are architecture, props, vehicles.\nCOLOR LOGIC: - Four inks: ink black, paper cream, one hot colour, one warm secondary. Darker \"shadow paper\" variants of those inks only for depth. - One dominant ground colour per scene, changing with the location; figures and type in the other inks. - The hot colour is reserved for one accent on the hero and for danger; the secondary marks the object of the chase.",
    "iconEmoji": "📐",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "art-deco",
    "name": "Art Deco",
    "nameCn": "装饰艺术",
    "num": "18",
    "category": "Graphic & Type",
    "engine": "2d-css",
    "description": "A grand hotel, 1930: a bellboy races lifts and revolving doors to deliver one letter before midnight.",
    "recommendedUses": [
      "Luxury & hospitality",
      "Galas",
      "Invitations"
    ],
    "filmExample": "Midnight at the Starlight Hotel",
    "directingPrompt": "STYLE: Art Deco (装饰艺术) - Graphic & Type.\nESSENCE: Black lacquer, engraved gold line and airbrushed geometry: a 1930s poster that moves. Every composition has a centre axis, transitions open or close along it, and light arrives as bulbs switching on one by one.\r References (grammar only): **A. M. Cassandre** posters (giant geometry, steep perspective, airbrush inside hard edges); **Chrysler Building / Rockefeller Center ornament** (setbacks, sunbursts, chevrons); **Busby Berkeley** overhead numbers overheads (human kaleidoscopes); **The Great Gatsby (2013) title sequence** (gold line drawing itself on black); **Gershwin-era symphonic jazz** (clarinet, piano, muted trumpet). Never copy a poster layout, a real building, a character, a typeface design or a melody.\nDIRECTOR VISION: \"A grand hotel, 1930: a bellboy races lifts and revolving doors to deliver one letter before midnight.\"\nCOLOR LOGIC: - Three constants: warm black ground, gold line and metal, ivory for paper, gloves, light and type. - One saturated accent reserved for the protagonist (or the one object the story follows). It is the only large saturated area, so the eye finds it in any wide shot. A cooler jewel tone may carry secondary surfaces, never competing in area. - The one-colour exception: any single element can be drawn in its own colour through the same fill + keyline + glow (`color` option) while everything else stays gold.",
    "iconEmoji": "📐",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "ascii-crt",
    "name": "ASCII / CRT Terminal",
    "nameCn": "ASCII / CRT 终端",
    "num": "22",
    "category": "Graphic & Type",
    "engine": "2d-canvas",
    "description": "A moon-base AI wakes after forty years to a signal from Earth, and replies by drawing “home” in characters.",
    "recommendedUses": [
      "Developer tools",
      "Sci-fi",
      "Tech brands"
    ],
    "filmExample": "Tranquility.log",
    "directingPrompt": "STYLE: ASCII / CRT Terminal (ASCII / CRT 终端) - Graphic & Type.\nESSENCE: Everything on screen is a real character on a monospace grid, lit by the phosphor of an old monochrome CRT.\r References (grammar only): 1970s–80s monochrome terminals and teletype logs (typed output, cursor, status lines); ASCII art and demoscene text-mode pictures (images from glyph density); analog-synth film scores of the early 1980s (cold pulse, patient drones). Copy no film's interface text, fonts or logos, and use no real agency names.\nDIRECTOR VISION: \"A moon-base AI wakes after forty years to a signal from Earth, and replies by drawing “home” in characters.\"\nCOLOR LOGIC: - One phosphor carries everything: amber, green or white, in its own brightness ramp. No second hue for decoration. - At most one soft second colour, used for one thing only (the emotional object), switched on at a single moment, on a downbeat, and never taken back casually. - Examples: amber screen with an ice blue-white for something far away; green screen with a warm pink for a living thing; white P4 screen with a pale gold for a memory.",
    "iconEmoji": "📐",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "blueprint",
    "name": "Blueprint",
    "nameCn": "蓝图 / 工程制图",
    "num": "19",
    "category": "Graphic & Type",
    "engine": "2d-css",
    "description": "An inventor's blueprint draws, explodes and assembles a cloud-catching machine, and its revision cloud starts to rain.",
    "recommendedUses": [
      "Engineering",
      "Hardware launches",
      "Tech explainers"
    ],
    "filmExample": "Patent Pending: The Cloud Catcher",
    "directingPrompt": "STYLE: Blueprint (蓝图 / 工程制图) - Graphic & Type.\nESSENCE: Engineering drawings that come alive on a sheet of cyanotype paper: white technical line work on Prussian blue, drawn in drafting order, with annotations that move.\r References (grammar only, never copy): the moving technical drawings in Prologue Films' *Iron Man* (2008) end credits, Leonardo's *Codex Atlanticus* pages, 19th-century US patent drawings (Fig. 1 / Fig. 2, part balloons, fine-line shading), the automaton drawings in *Hugo* (2011). No Marvel elements, no real patents, no real inventor's machine or signature.\nDIRECTOR VISION: \"An inventor's blueprint draws, explodes and assembles a cloud-catching machine, and its revision cloud starts to rain.\"\nRULES & GRAMMAR: The whole film happens on one sheet of blueprint paper** lying on a dark drafting table. The camera moves over it like an eye reading a drawing.; White line work on uneven Prussian blue: centre lines, outlines, hatching, dimension lines, leader lines with numbered balloons, a title block, a notes column.; A 2D line-drawing language: orthographic and oblique/isometric projection are allowed, **3D rendering never**.; Rigorous convention carries the tone: the drawing is dry and exact; the notes can carry wit, warmth or gravity.\nCOLOR LOGIC: - Blue and white only. The blue varies in value (coating, stains, folds); the white varies in weight and softness, never in hue. - One non-blue colour, used exactly once: a rubber-stamp ink (red is classic; a green APPROVED or black VOID work too). It carries the verdict. - The \"real\" object at the climax may carry light (white glow, soft value), not a new hue.",
    "iconEmoji": "📐",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "pictogram-motion",
    "name": "Pictogram Motion",
    "nameCn": "象形运动图形",
    "num": "21",
    "category": "Graphic & Type",
    "engine": "2d-css",
    "description": "All 43 sports of the 2026 Asian Games as beat-locked geometric pictograms.",
    "recommendedUses": [
      "Sports events",
      "Visual identity",
      "Event openers"
    ],
    "filmExample": "Aichi-Nagoya 2026 — All 43 Sports",
    "directingPrompt": "STYLE: Pictogram Motion (象形运动图形) - Graphic & Type.\nESSENCE: A beat-locked flash-card film built from three things only: a **square-grid \"core graphic\"** of circles, half-discs and tiny patterned cells whose rows slide past each other; **geometric pictograms** made of round-capped bars and a disc head; and **bold bilingual type** that slides up out of masks. Every cut lands on a drum hit.\r References (grammar only): Otl Aicher's 1972 Munich pictograms (geometric athletes); multi-sport-games \"look of the games\" identity systems (a modular pattern + a colour set used for everything); Swiss sports-broadcast graphics (mono meta text, tick-bar progress). Learn the grammar; never copy any real event's pictograms, emblem, slogan, pattern artwork or colour names, and never name them in the film.\nDIRECTOR VISION: \"All 43 sports of the 2026 Asian Games as beat-locked geometric pictograms.\"\nCOLOR LOGIC: - A set of five hues + one dark neutral, each hue in five tones (darkest → lightest, the middle one is the base). A chapter = one hue; a multi-hue chapter rotates through the set per card. - Under type the pattern runs at low contrast; on chapter cards at full contrast. - Light hues take dark type and dark figures, and their disc uses the lighter tone; dark hues take cream. On the dark neutral, the disc uses a lighter tone or it vanishes; its accent is one warm hue.",
    "iconEmoji": "📐",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "stained-glass",
    "name": "Stained Glass",
    "nameCn": "彩色玻璃窗",
    "num": "20",
    "category": "Graphic & Type",
    "engine": "2d-css",
    "description": "Sunlight crosses a cathedral window from dawn to dusk, waking each pane of a knight-and-dragon tale.",
    "recommendedUses": [
      "Legends",
      "Heritage",
      "Holiday stories"
    ],
    "filmExample": "The Dragon of the East Window",
    "directingPrompt": "STYLE: Stained Glass (彩色玻璃窗) - Graphic & Type.\nESSENCE: A medieval stained-glass window seen from inside a dark stone hall, alive only where the sun touches it: light is the clock, the camera and the story.\r References (grammar only): the window prologue of *Beauty and the Beast* (1991) (chapters pane by pane, a storyteller's pace); the glass knight of *Young Sherlock Holmes* (1985) (glass that cracks and recombines piece by piece); 12th–13th-century Chartres glass (colour logic, grisaille, leading). Copy none of their characters, compositions, subjects or music.\nDIRECTOR VISION: \"Sunlight crosses a cathedral window from dawn to dusk, waking each pane of a knight-and-dragon tale.\"\nRULES & GRAMMAR: Cut pieces of coloured glass in dark lead cames**, faces and folds **painted in brown grisaille**.; Glass has no light of its own: it **glows only when the sun is behind it** and throws a soft coloured copy onto the stone floor; unlit, it is dark and milky.; Figures move **piece by piece**, rigid and stepped.; The room is always there: stone, a splayed embrasure, iron saddle bars, a floor that catches light.\nCOLOR LOGIC: - Two hues carry the picture (one deep, one hot); three or four more only as small touches. Example (Chartres logic): cobalt ground, ruby, touches of gold, green, murrey. - Greenish white glass sparingly (faces, fillets, sky). Flesh darker than you think, or backlit faces burn white. - A story light (candle, lamp, screen) may take a colour no glass uses, so it reads as a source.",
    "iconEmoji": "📐",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "swiss-motion",
    "name": "Swiss Motion Graphics",
    "nameCn": "瑞士动态排版",
    "num": "16",
    "category": "Graphic & Type",
    "engine": "2d-css",
    "description": "A concert poster lays itself out by five Swiss design rules; the fifth is to break just one.",
    "recommendedUses": [
      "Brand identity",
      "Events",
      "Design education"
    ],
    "filmExample": "Five Rules for a Poster",
    "directingPrompt": "STYLE: Swiss Motion Graphics (瑞士动态排版) - Graphic & Type.\nESSENCE: International Typographic Style in motion: a modular grid, one typeface, one signal colour, and movement as exact as a printing press.\r References (grammar only): 1950s–70s Zurich posters (Müller-Brockmann, Hofmann, Gerstner, Crouwel) for the grid, flush-left type, scale contrast and \"designing programmes\"; modern identity systems in motion (Experimental Jetset, Pentagram) for snaps on the beat. Never copy a specific historical poster's composition (no concentric-circle or fan layouts lifted from Müller-Brockmann), never use Helvetica or Akzidenz font files, never name a real institution on a poster.\nDIRECTOR VISION: \"A concert poster lays itself out by five Swiss design rules; the fifth is to break just one.\"\nRULES & GRAMMAR: Pure 2D graphic design animated on a grid: flat paper, black type and bars, a very light grey and **one** saturated signal colour.; Every element snaps to the grid, every move lands on a beat, nothing bounces.**; Rigor with one exception: the whole frame obeys a system, so the one element that doesn't becomes a character.; Extreme scale contrast: a giant numeral next to tiny technical notes.\nCOLOR LOGIC: - Paper, ink, greys, and one signal colour. Only one thing carries the signal colour; that makes it the protagonist. It is the only thing allowed to be inexact. - Overprint is allowed: black type on the signal colour. - The signal colour can be red, orange, ultramarine or green; choose it for the topic, then never add a second.",
    "iconEmoji": "📐",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "chalkboard",
    "name": "Chalkboard",
    "nameCn": "黑板粉笔",
    "num": "73",
    "category": "Hand-drawn & Painting",
    "engine": "2d-canvas",
    "description": "Chalk writes a popular claim about two characters, wipes it, and traces 射 back three thousand years.",
    "recommendedUses": [
      "Word origins",
      "Myth-busting",
      "Lessons"
    ],
    "filmExample": "The Story of Chinese Characters",
    "directingPrompt": "STYLE: Chalkboard (黑板粉笔) - Hand-drawn & Painting.\nESSENCE: A real classroom blackboard on which chalk writes itself, stroke by stroke in true stroke order, with no hand, no chalk stick and no eraser in sight. One idea is taught the way a teacher does it: write what people think, wipe it with one pass, write what is true in the same place.\r References (grammar only): a primary-school literacy lesson on a sliding double blackboard; the way a teacher underlines the parts of a character, circles one component and wipes a wrong line. Take the order of a lesson, not any teacher's handwriting.\nDIRECTOR VISION: \"Chalk writes a popular claim about two characters, wipes it, and traces 射 back three thousand years.\"\nRULES & GRAMMAR: A clean, freshly wiped board.** One even deep ink green with its own fine grain and very slow mottling. No history on the slate: no old swirls, no ghost lessons, no floating dust, no bokeh.; Writing that grows like a hand writes.** Strokes appear along their centre line in the correct stroke order, with pressure: pressed starts and corners, points that lift, 捺 feet that spread, hooks flicked off.; Three chalks at most.** White for structure, one accent chalk for the single part the lesson tracks, one pale chalk for a second hand (a pupil, a visitor).; A real object in a real room.** Wooden frame, a tray with sticks of chalk, painted tian-zi grids, sliding panels, a wall and a clock around it.\nCOLOR LOGIC: - Ground: deep ink green slate, wood frame, warm white wall and a coloured dado if the room is seen. - White chalk carries every structure: characters, lines, labels, arrows. - The accent chalk (example: orange) is reserved for the one component the lesson tracks; it never decorates and never draws arrows or underlines that are not that component.",
    "iconEmoji": "🎨",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "ink-wash",
    "name": "Chinese Ink Wash",
    "nameCn": "中国水墨",
    "num": "03",
    "category": "Hand-drawn & Painting",
    "engine": "2d-canvas",
    "description": "A swordsman crosses the river on the water and splits the current with a single stroke.",
    "recommendedUses": [
      "Wuxia",
      "Cultural brands",
      "Poetry"
    ],
    "filmExample": "The Swordsman and the River",
    "directingPrompt": "STYLE: Chinese Ink Wash (中国水墨) - Hand-drawn & Painting.\nESSENCE: Xieyi ink painting on rice paper, animated: blank paper is space, one brushstroke is a mountain, a wave, a gesture or a cut.\r References (grammar only): Shanghai Animation Film Studio's *Feelings of Mountains and Water* (1988) (blank-paper space, ink bloom, guqin pacing, figures in a few strokes); the bamboo-forest fight of *Crouching Tiger, Hidden Dragon* (weightlessness, stillness before action). Copy none of their characters, compositions or music.\nDIRECTOR VISION: \"A swordsman crosses the river on the water and splits the current with a single stroke.\"\nCOLOR LOGIC: - Ink only, from cool grey at low density to warm black at full density. No other hue in the world. - One vermilion (around `B02E22`), for the seal and at most one tiny accent in the story (an object the protagonist carries). The accent finds the protagonist in wide shots and can rhyme with the seal. Never a red wash, never red type. - Values carry depth: far = pale and soft, near = dark and textured. If a frame gets busy, remove ink rather than add tone.",
    "iconEmoji": "🎨",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "crayon-book",
    "name": "Crayon Picture Book",
    "nameCn": "蜡笔儿童绘本",
    "num": "01",
    "category": "Hand-drawn & Painting",
    "engine": "2d-canvas",
    "description": "The moon can't sleep, so a little girl climbs onto the roof to sing it a lullaby.",
    "recommendedUses": [
      "Picture books",
      "Bedtime stories",
      "Kids' learning"
    ],
    "filmExample": "The Moon Can't Sleep",
    "directingPrompt": "STYLE: Crayon Picture Book (蜡笔儿童绘本) - Hand-drawn & Painting.\nESSENCE: A picture-book page drawn live in wax crayon on toothy paper, with a watercolour wash that reveals what the crayon was hiding.\r References (grammar only): Raymond Briggs' *The Snowman* (1982) (hand-textured frames that breathe, wordless tenderness, a lyrical passage carried by one tune, still backgrounds with living figures). Copy none of its characters, song or imagery, and never name it in the film.\nDIRECTOR VISION: \"The moon can't sleep, so a little girl climbs onto the roof to sing it a lullaby.\"\nCOLOR LOGIC: - A box of about a dozen crayons, never more. Outlines in one dark colour (indigo, dark brown, plum), never black. One white crayon reserved for wax resist. - At most one watercolour per film, chosen for what it reveals (ultramarine for night, rose for dawn, sap green for rain). It never paints the characters. - Saturated crayon on lots of bare paper; value comes from pressure, not extra hues. One accent on a character may echo the story.",
    "iconEmoji": "🎨",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "impasto",
    "name": "Impasto Oil Painting",
    "nameCn": "油画厚涂",
    "num": "04",
    "category": "Hand-drawn & Painting",
    "engine": "2d-canvas",
    "description": "In a grey, rainy square one red umbrella opens, and a waltz paints the whole plaza in colour.",
    "recommendedUses": [
      "Music videos",
      "Art & culture",
      "Emotional ads"
    ],
    "filmExample": "The Colour of Rain",
    "directingPrompt": "STYLE: Impasto Oil Painting (油画厚涂) - Hand-drawn & Painting.\nESSENCE: Thick oil paint laid with a palette knife: big, flat, sharp-edged planes of colour, raked by light so every ridge of paint shows. Clarity first: value structure before texture, hard edges at the focus, calm planes everywhere else.\r References (grammar only): the opening titles of *The Umbrellas of Cherbourg* (1964) (overhead choreography read as moving colour); palette-knife street paintings (Leonid Afremov and the genre around him) (knife mosaic, vertical wet reflections, warm lights against cool shadow); Sorolla / Sargent (few, decisive strokes and strong light); Edgar Wright's music-locked editing (one action, one sound, one cut). Never copy their images, compositions, melodies or characters, and never name them in the film.\nDIRECTOR VISION: \"In a grey, rainy square one red umbrella opens, and a waltz paints the whole plaza in colour.\"\nCOLOR LOGIC: - Planes of mixed, slightly broken colour; each stroke may drag a second colour (`c2`) into the first. No gradients made by blending pixels: gradients are made by stroke-to-stroke steps. - Warm light against cool shadow is the default temperature structure; the brightest, purest chroma is reserved for the story's subject (a prop, a crowd, a light source), not the background. - Colour can be an event. Every stroke can hold a grey and a colour version; a monochrome world with one coloured exception, or a world re-laid from grey to colour, is native to the medium. The grey version is the luminance of the same strokes, slightly cool, with a small colour residue.",
    "iconEmoji": "🎨",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "one-line",
    "name": "One-line Drawing",
    "nameCn": "一笔画",
    "num": "05",
    "category": "Hand-drawn & Painting",
    "engine": "2d-canvas",
    "description": "One unbroken line draws a whole life, then the pen passes to a child.",
    "recommendedUses": [
      "Brand stories",
      "Life milestones",
      "Minimal ads"
    ],
    "filmExample": "The Line That Never Lifted",
    "directingPrompt": "STYLE: One-line Drawing (一笔画) - Hand-drawn & Painting.\nESSENCE: A single ink line that never leaves the paper. Everything on screen is that one line being drawn; scenes don't cut, they morph.\r References (grammar only): Osvaldo Cavandoli's *La Linea* (1971) — one line is both the world and the character, and transformations of the line are the jokes and the transitions; Gjon Mili's 1949 photographs of Picasso drawing with light — the confidence and speed of a single gesture; Norman McLaren's *Begone Dull Care* and *Boogie-Doodle* — lines drawn *to* the music. Do not copy La Linea's character, its gibberish voice, or any specific continuous-line illustration.\nDIRECTOR VISION: \"One unbroken line draws a whole life, then the pen passes to a child.\"\nRULES & GRAMMAR: One continuous line** on warm white paper. The pen never lifts: in code the whole film can literally be one point array, from the first touch of the nib to the last frame.; Everything is a line: characters, places, objects, even time. No fills, no shading, no second line weight, no background art.; We watch the line being drawn: the camera follows the nib with a little lag and anticipation.; Besides ink there is only the paper and a soft **shadow of the pen** (the real world above the paper). One accent colour at most, used once.\nCOLOR LOGIC: - Ink on paper. A warm black (around `1D1A17`) on warm white; nothing else fills the frame. - One accent at most, used once, on a stretch of the line that means something; it returns to ink afterwards and stays visible in the final picture if the picture is revealed. - Examples of an accent's job: red for love or danger; blue for water or cold; gold for money or a prize. Never a second accent.",
    "iconEmoji": "🎨",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "urban-sketch",
    "name": "Urban Sketch · Pen & Wash",
    "nameCn": "钢笔淡彩",
    "num": "45",
    "category": "Hand-drawn & Painting",
    "engine": "2d-canvas",
    "description": "A park that is only a pen sketch; wherever the wind carries her straw hat, colour follows.",
    "recommendedUses": [
      "City & travel",
      "Architecture",
      "Lifestyle brands"
    ],
    "filmExample": "Where the Wind Went",
    "directingPrompt": "STYLE: Urban Sketch · Pen & Wash (钢笔淡彩) - Hand-drawn & Painting.\nESSENCE: A sketchbook page drawn on location: fine sepia fineliner lines that wobble, overshoot and never quite close, with loose transparent watercolour dropped on top. The colour sits slightly off the lines, spills over them, and dissolves into cream cold-press paper at the page edge.\r References (grammar only):\r - Urban-sketching sketchbook pages: line first, then wash; colour off-register; handwritten date and place in the corner; the page edge breaking up into dabs.\r - *Paperman* (2012): a monochrome world with one coloured object.\r - *The Red Balloon* (1956): an object as the protagonist, the camera following it across a city.\r - Jazz waltz (the Vince Guaraldi school): 3/4 swing, walking bass, brushes, a woodwind lead.\r > Nothing is copied from these: no characters, melodies, layouts or type.\nDIRECTOR VISION: \"A park that is only a pen sketch; wherever the wind carries her straw hat, colour follows.\"\nCOLOR LOGIC: - Ink is one colour (dark sepia or warm black); it never changes. - Wash is local colour, lightly: few pigments, mixed on the page; shadows are the local colour mixed toward one shared cool violet; distance mixes toward one haze. - Paper white is the brightest value; it is reserved, never painted.",
    "iconEmoji": "🎨",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "watercolor",
    "name": "Watercolor Brush",
    "nameCn": "水彩笔刷",
    "num": "02",
    "category": "Hand-drawn & Painting",
    "engine": "2d-canvas",
    "description": "Follow the rain from Australia's red desert heart to its green coast in one unbroken painted walk.",
    "recommendedUses": [
      "Nature documentary",
      "Travel",
      "Science explainers"
    ],
    "filmExample": "Follow the Rain",
    "directingPrompt": "STYLE: Watercolor Brush (水彩笔刷) - Hand-drawn & Painting.\nESSENCE: A hand-painted journal page that paints itself: translucent brush strokes with dry-brush flying white on warm cotton paper, hand-written notes beside what is painted, nothing drawn with a vector line.\r References (grammar only): naturalist field-journal and botanical-plate watercolours (specimen + note); long horizontal handscroll panoramas (one continuous painted world); the textbook \"transect\" diagram (a gradient read across space). Borrow the grammar, never a specific artwork, character or layout.\nDIRECTOR VISION: \"Follow the rain from Australia's red desert heart to its green coast in one unbroken painted walk.\"\nRULES & GRAMMAR: One sheet of warm, fibrous paper** under everything; it is also the eraser (paper-coloured mist washes things away).; Everything is individual brush strokes: a variable-width ribbon at partial opacity plus a few thin **bristle tracks** that break into dashes (flying white). Strokes overlap and darken where they cross, like transparent pigment. No vector outlines; a darker edge stroke along a form is the only \"line\".; Things paint themselves in**, stroke by stroke, structure before detail (trunk → branches → leaves; outline wash → shadow → accent).; An annotation layer** in a hand the painter would write with: labels with pen leader lines, a small measured value, a quiet title.\nCOLOR LOGIC: - Paper is the white. Never paint pure white; light is unpainted paper. - Transparent layering: darker = more passes, not a darker pigment on top. Keep 3–5 hues per scene plus ink. - Ink (a warm near-black and a lighter brown) for lines, text, edges and stems only.",
    "iconEmoji": "🎨",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "whiteboard",
    "name": "Whiteboard Explainer",
    "nameCn": "白板讲解",
    "num": "06",
    "category": "Hand-drawn & Painting",
    "engine": "2d-canvas",
    "description": "How your phone knows where you are: GPS, atomic clocks, and the 38 microseconds relativity adds every day.",
    "recommendedUses": [
      "Explainers",
      "Online courses",
      "Science"
    ],
    "filmExample": "Einstein in Your Pocket",
    "directingPrompt": "STYLE: Whiteboard Explainer (白板讲解) - Hand-drawn & Painting.\nESSENCE: An explainer drawn live on one glossy dry-erase board: single-line handwriting that is actually *written* stroke by stroke, floating markers with no hand, magnets that can move, an eraser that can rewind, and a camera that travels across the board instead of cutting.\r References (grammar only): RSA Animate / Cognitive Media (one continuous board, the camera travels instead of cutting, a full-board view); minutephysics (one sentence = one drawing, the simplest geometry that carries the idea); Steve Reich's *Piano Phase* (two copies of one figure at two tempi as a structure). Never copy their drawings, characters, hands or music.\nDIRECTOR VISION: \"How your phone knows where you are: GPS, atomic clocks, and the 38 microseconds relativity adds every day.\"\nRULES & GRAMMAR: One physical whiteboard.** Everything the viewer learns is drawn in dry-erase marker in front of them, in real handwriting order.; The board is a map: each idea lives in its own region; the camera travels between regions, often led by the pen. Distance on the board = distance in the argument.; Real marker, not animated text: ink pools where the nib lands, dry streaks and speckle, strokes overshoot and don't quite close, ghosts of old lessons remain, a glossy sheen drifts slower than the board, and **every stroke makes a sound**.; No hands.** Markers float with a real cast shadow that grows when they lift, park outside the frame between phrases and fly back in. Magnets and the eraser move on their own. Never draw a hand, an arm or a cursor.\nCOLOR LOGIC: - Three marker colours at most, each with a meaning held for the whole film: one dark ink for things and structure, one for signals / measurement / process, one accent for the thing that matters (one accent per region). - Monochrome variant: everything in the dark ink, one element in the accent (the \"only colour\"). - Ghost marks and board stay neutral; the accent never appears on props except its own marker cap and the hero magnet.",
    "iconEmoji": "🎨",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "circuit-board",
    "name": "Circuit Board",
    "nameCn": "电路板",
    "num": "76",
    "category": "Information & Keynote",
    "engine": "2d-css",
    "description": "Rivers become copper traces as current runs 2,080 km from a dam to a phone charger.",
    "recommendedUses": [
      "Energy",
      "Supply chains",
      "Devices"
    ],
    "filmExample": "Seven Milliseconds",
    "directingPrompt": "STYLE: Circuit Board (电路板) - Information & Keynote.\nESSENCE: The subject is drawn as a printed circuit board seen from straight above: the world is copper under green solder mask, routes are traces, places are pads, words are white silkscreen, and what flows (power, water, signals, goods) is light running along the copper. The camera rides that light and jumps between the scale of a map and the scale of a single component.\r References (grammar only): real PCB design files and assembly drawings (layers, clearances, designators, detail callouts); macro photography of boards (shallow depth of field, gold sheen, soft key light); schematic and single-line diagrams (one symbol stands for one function). Draw your own boards: never copy a real board layout, a logo or a part marking.\r > **Frame rate: 30 fps.** Pass `--fps 30` to `video.mjs` and `30` to `mux.sh`; this overrides the 24 fps in the DIRECTOR.md and TECHNIQUE.md examples.\nDIRECTOR VISION: \"Rivers become copper traces as current runs 2,080 km from a dam to a phone charger.\"\nRULES & GRAMMAR: A top-down board in every frame: copper pour with clearances cut around everything, traces with 0/45/90° runs and mitred corners, gold pads and vias, white monoline silkscreen. Nothing is drawn in perspective.; Information moves as light on copper. The way the light moves *is* the explanation: a pulse, a stream, a rocking dash, a pad that flashes.; Two scales on one board: whole regions (a map, a supply chain, a city) are drawn in the same language as single components, and the camera passes between them without changing medium.; Only real things are drawn. Every trace, pad and label stands for something in the subject; empty copper is filled with what boards really have (stitching vias, via fences, solder-mask mottling), never with decorative routing.\nCOLOR LOGIC: - Ground: green solder mask in three values (dark laminate, mid pour, light rim/trace). The film is green; never recolour the mask per scene. - Metal: gold for pads and vias, one bare-copper accent at most. - Ink: one off-white for all silkscreen.",
    "iconEmoji": "📊",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "dark-keynote",
    "name": "Dark Tech Keynote",
    "nameCn": "暗色科技发布",
    "num": "25",
    "category": "Information & Keynote",
    "engine": "2d-css",
    "description": "Launch film for Tidy, a fictional app: one buried cursor snaps hundreds of windows back into place.",
    "recommendedUses": [
      "Product launches",
      "SaaS",
      "Keynotes"
    ],
    "filmExample": "Room to Think",
    "directingPrompt": "STYLE: Dark Tech Keynote (暗色科技发布) - Information & Keynote.\nESSENCE: A software launch film where the interface itself is the star: near-black gradient, hairline grid, soft light, one brand accent, and UI that moves with snap-grid precision. Light reveals, one giant number, and a sound design that is as ordered as the pixels.\r **References (grammar only):** Apple product reveals (black stage, light sweeps, one line per screen, the lone giant number); Linear / Stripe / Vercel launch videos (snap-grid motion, 1 px lines, one accent); Steve Reich's process music (phasing, subtraction); Edgar Wright's insert cuts. Never use their names, interfaces, fonts, system controls, melodies or logos, and never name them in the film.\nDIRECTOR VISION: \"Launch film for Tidy, a fictional app: one buried cursor snaps hundreds of windows back into place.\"\nCOLOR LOGIC: - A cool neutral ladder only: near-black stage, three surface steps, text in three greys (primary, secondary, label). Neutrals are slightly blue, never warm brown. - One accent, saturated and luminous, with its own glow. It is reserved for what the product is or does: the protagonist element, the call to action, confirmations, the key number. If two things are accent-coloured, one is wrong. - A problem colour (typically a red for badges and warnings) may exist only while the problem exists; after the turn it never returns. Problem colour = noise, accent = the product.",
    "iconEmoji": "📊",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "dataviz",
    "name": "Data Storytelling",
    "nameCn": "数据叙事",
    "num": "23",
    "category": "Information & Keynote",
    "engine": "2d-css",
    "description": "A hundred years of summer temperatures, where the chart itself tells the story.",
    "recommendedUses": [
      "Data journalism",
      "Reports",
      "Climate & science"
    ],
    "filmExample": "A Hundred Summers",
    "directingPrompt": "STYLE: Data Storytelling (数据叙事) - Information & Keynote.\nESSENCE: A chart that tells a story: real data, drawn mark by mark on cream paper by a red–blue pencil, with handwritten notes pinned to the numbers. The chart itself is the camera, the rhythm and the plot.\r References (grammar only): Hans Rosling's *200 Countries, 200 Years, 4 Minutes* (one dot is a character), Ed Hawkins' warming stripes (a diverging ramp on a reference mean, no axes), The Pudding / NYT scrollytelling (one idea at a time, growing axes, pinned notes). Copy none of their charts, layouts or typefaces; never name them in the film.\nDIRECTOR VISION: \"A hundred years of summer temperatures, where the chart itself tells the story.\"\nCOLOR LOGIC: - Colour encodes one thing: the value. Diverging data uses a ramp (ColorBrewer RdBu family) centred on the mean of a meaningful reference period, with a symmetric span; data with no natural centre uses one sequential ramp. Everything else is ink on cream. - Honesty beats drama: pale values stay pale; never stretch a ramp to make a change look bigger. - The two pencil leads have meanings: blue for memories and human notes, red for records and warnings. A change of lead marks a turn.",
    "iconEmoji": "📊",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "iso-infographic",
    "name": "Isometric Infographic",
    "nameCn": "等距信息图",
    "num": "24",
    "category": "Information & Keynote",
    "engine": "3d-threejs",
    "description": "A coffee's journey from the plantation to your hands, across one isometric world.",
    "recommendedUses": [
      "Process explainers",
      "Supply chains",
      "Annual reports"
    ],
    "filmExample": "From Bean to Cup",
    "directingPrompt": "STYLE: Isometric Infographic (等距信息图) - Information & Keynote.\nESSENCE: A system diagram comes alive: an isometric diorama of flat three-tone blocks, thin ink labels and Isotype numbers, where things open up to show their insides and the numbers are drawn, not stated.\r References (grammar only): *Monument Valley* (true-isometric architecture, flat colour blocks, three fixed tones per face, a camera that pans and zooms but never breaks the projection); *SimCity 2000*-style cutaway dioramas (a floating board with soil strata, the whole system visible at once); Kurzgesagt (a question, a steady push forward, one clear visual metaphor per step, a change of scale when a number is too big to feel); Isotype, Otto Neurath / Gerd Arntz (repeated identical icons stand for quantity); *Powers of Ten* (a continuous dive through nested scales). Use none of their characters, buildings, icons, palettes or music.\nDIRECTOR VISION: \"A coffee's journey from the plantation to your hands, across one isometric world.\"\nRULES & GRAMMAR: Flat, true isometric.** No perspective, no outlines on solids; shapes are separated only by the three tones of each face. The projection never rotates or tilts.; Infographic furniture is part of the picture: leader lines, label pins, dashed cut lines, hatched section faces, tracking rings, a legend, a route line all live in the world.; Numbers are built from icons** (Isotype), and they add up.; A diorama: the system sits on a floating board or plinth with a visible cross-section at its edges, on a pale ground.\nCOLOR LOGIC: - A pale neutral ground (cream, paper grey or pale blue) and 5–7 flat hues, each with its three tones; one ink colour. - Colour codes meaning, the way a legend does: one hue per material or role (water is always the same blue, the subject always its hue). Never reuse a hue for two meanings. - The subject's hue is reserved: when the story needs \"this one\", everything else desaturates toward warm grey and only the subject keeps its colour (focus + context).",
    "iconEmoji": "📊",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "isometric-picture-book",
    "name": "Isometric Picture Book",
    "nameCn": "等距绘本",
    "num": "74",
    "category": "Information & Keynote",
    "engine": "3d-threejs",
    "description": "Travellers board an isometric plane, and the order shows why one way is nearly twice as fast.",
    "recommendedUses": [
      "Everyday rules",
      "Queues",
      "Comparisons"
    ],
    "filmExample": "Seventy-Two Seats",
    "directingPrompt": "STYLE: Isometric Picture Book (等距绘本) - Information & Keynote.\nESSENCE: A calm explainer of an everyday rule, set in one real place drawn in true isometric with flat colour: small faceless people seen from behind do the thing in order, while serif type lands on the ground, character by character, as if painted there. Whatever hides the action (a roof, a wall) is cut away or lifts off like a paper flap. The order of movement is the explanation.\r References (grammar only): isometric explainers about public manners (queues, platforms, crossings) and picture-book cutaways where a roof or a wall is lifted away to show the inside. Take the calm pacing, people as the diagram and type on the floor; never copy their characters, layouts, typefaces or music.\nDIRECTOR VISION: \"Travellers board an isometric plane, and the order shows why one way is nearly twice as fast.\"\nRULES & GRAMMAR: One real place, full bleed.** A platform, a gate, a cabin, a crossing, a counter: the ground runs off every edge of the frame. No floating board, no frame line, no vignette. A topic that travels (a parcel, a route, a production line) can still be one place: one continuous ground at one scale, with the stops along it (see §11); what breaks the look is a separate board, a map view or a change of scale for each stop.; People are the diagram.** Slim figures seen from behind, no faces and no hands, move only when the rule says so. Who moves first, who waits, who sits is the information.; Type lies on the ground.** Each idea is one key word or number painted on the floor, big and small sizes, one accent character, landing one character at a time.; The cut-away.** Whatever stands between the camera and the action (a roof, a canopy, the top of a wall, a glass façade) is cut low or lifts off like a paper flap, so the camera always looks into the place from above.\nCOLOR LOGIC: - A warm paper neutral for every ground (outdoor concrete a touch cooler, indoor carpet a touch warmer), one dark ink, one accent reserved for the rule (the key character, the \"stand here\" outline, arrows, a lit sign, the winning number, a stretch of floor that matters), one subject hue carried by the place itself (seats, livery bands, chairs in a paler tint, sign trim), one marking colour (lead-in lines, a tug, a baggage tractor). People wear four muted tops, so a filled room reads as an even four-colour weave. - The accent never decorates; it appears only where the rule is. It stays small because its rarity is what makes the eye go to it: many frames carry none at all. A path in the accent marks the stretch being explained now (it grows ahead of the walker or the vehicle and fades behind it), not a trail left across the whole film. - The subject hue and the marking colour must be clearly apart, in hue and in value, from the four tops: people have to stand out from the place they move through (a blue-green place swallows fog-blue people).",
    "iconEmoji": "📊",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "living-screencast",
    "name": "Living Screencast",
    "nameCn": "活体实机录屏",
    "num": "46",
    "category": "Information & Keynote",
    "engine": "2d-css",
    "description": "Clawd hops out of the terminal into the Claude app and acts out plan mode and self-checks in one take.",
    "recommendedUses": [
      "Product tutorials",
      "Feature launches",
      "Onboarding"
    ],
    "filmExample": "Clawd Moves In",
    "directingPrompt": "STYLE: Living Screencast (活体实机录屏) - Information & Keynote.\nESSENCE: A product walkthrough that looks like a real screen recording, where a low-resolution mascot lives inside a high-resolution interface and acts out what the software is doing.\r References (grammar only):\r - **Screen Studio-style product recordings:** auto-zoom to the cursor, cursor smoothing, click push-ins, and a window floating on wallpaper.\r - **Apple \"Guided Tour\" videos:** real interface, calm narration, one feature per sentence.\r - **Duolingo and Headspace mascot motion:** squash and stretch, anticipation, a character that performs inside the UI.\r - **The Browser Company (Arc) launch films:** playful tone and fast cutting.\r > Never copy their characters, UI, music or footage.\nDIRECTOR VISION: \"Clawd hops out of the terminal into the Claude app and acts out plan mode and self-checks in one take.\"\nCOLOR LOGIC: - The product's own interface colours rule: follow its real light and dark themes exactly. - The mascot keeps the product's or brand's mascot colour, or one saturated hue that no UI element uses, so it finds the eye in any frame. - Overlays (chapter pill, key HUD, captions) are neutral frosted glass; one accent at most, taken from the product.",
    "iconEmoji": "📊",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "hologram-hud",
    "name": "Sci-fi Hologram HUD",
    "nameCn": "科幻全息界面",
    "num": "52",
    "category": "Information & Keynote",
    "engine": "2d-css",
    "description": "An e-bike is scanned into a hologram; target boxes lock onto the battery, motor and brakes.",
    "recommendedUses": [
      "Spec walkthroughs",
      "Launch videos",
      "Trade shows"
    ],
    "filmExample": "Volt · Spec Scan",
    "directingPrompt": "STYLE: Sci-fi Hologram HUD (科幻全息界面) - Information & Keynote.\nESSENCE: An object is scanned into a glowing wireframe. Target boxes lock onto its parts; each opens in a local exploded view, a leader pulls out, and its number rolls from garbage glyphs into the real value. It may light up, once, into a solid hologram.\r References (grammar only): the *Iron Man* / *Avengers* HUDs (target boxes, callouts, rolling numbers, layered depth); the *Oblivion* interfaces (one colour, hairlines, space); CAD exploded views. Copy none of their layouts, icons, fonts or colours.\nDIRECTOR VISION: \"An e-bike is scanned into a hologram; target boxes lock onto the battery, motor and brakes.\"\nCOLOR LOGIC: - One cold hue plus one warm accent, both parameters (e.g. mint/orange, violet/lime, ice-blue/red; choose from the subject). - The hue carries lines, HUD and fills. The accent is spent on locked values only: a number turns accent-coloured at the frame it becomes true. Nothing else ever uses it. - White is heat: near-white edges and one-frame flashes mark what is active. Everything at rest sits in the hue's alpha levels.",
    "iconEmoji": "📊",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "transit-map",
    "name": "Transit Map",
    "nameCn": "地铁线路图",
    "num": "72",
    "category": "Information & Keynote",
    "engine": "map",
    "description": "A printed metro map grows from one 6 km line in 1993 to 21 lines and 906 km.",
    "recommendedUses": [
      "Transport",
      "Growth over time",
      "Networks"
    ],
    "filmExample": "6 Kilometres",
    "directingPrompt": "STYLE: Transit Map (地铁线路图) - Information & Keynote.\nESSENCE: A metro schematic printed on a physical sheet: lines held to eight directions, white stops, black-outlined interchange capsules, water as a flat blue band. The network is drawn on by glowing pen tips while a real perspective camera moves over the paper: it rides a tip, drops low where a line dives under water, pulls back through levels of detail and sweeps across the densest knot at a low angle with a shallow focus.\r References (grammar only): the octilinear schematic tradition of metro diagrams (Beck's Underground diagram, Vignelli's New York map), the stamp of a printed cartouche, flatbed and macro photography of maps lying on a table. Copy none of their layouts, typefaces, icons or line bullets; never name them in the film.\nDIRECTOR VISION: \"A printed metro map grows from one 6 km line in 1993 to 21 lines and 906 km.\"\nRULES & GRAMMAR: Eight directions only.** Every line segment, river edge and coastline is horizontal, vertical or at 45°; every corner is one fillet radius. A line never wiggles.; Growth is drawing.** A line exists as far as its pen tip has travelled; stops light when the tip passes; an interchange appears only when the second line actually arrives, and it lands with weight.; Ink on a sheet.** The map is printed on paper with tooth and fibres, lit by one raking light, and the sheet lies on a dark table. The camera sees it as an object: in perspective, with depth of field, and with its edge in wide or low shots.; Words are printed.** Station names, callouts and cartouches are ink on the sheet; running numbers live on one small mechanical counter. Every text line holds one language.\nCOLOR LOGIC: - Neutral ground: warm off-white paper; ink near-black for text and interchange outlines; secondary text in warm grey; water one pale blue with a darker edge, its labels in a mid blue. - Line colours carry identity and nothing else. A real network uses its published colours; an invented one picks hues spaced around the wheel at similar weight, never two neighbours alike. - Mode is carried by line form, never by hue. Each line keeps its colour whatever kind of vehicle runs on it:",
    "iconEmoji": "📊",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "brick-toy",
    "name": "Brick Toy",
    "nameCn": "积木玩具",
    "num": "37",
    "category": "Materials & 3D",
    "engine": "3d-threejs",
    "description": "A brick astronaut builds a rocket from spare parts and flies to a brick moon.",
    "recommendedUses": [
      "Toys & kids",
      "Product builds",
      "Space"
    ],
    "filmExample": "Rocket from Spare Parts",
    "directingPrompt": "STYLE: Brick Toy (积木玩具) - Materials & 3D.\nESSENCE: Stop-motion toy-brick films shot like macro photography on a real desk: a world built from interlocking plastic bricks with round studs, animated a pose at a time.\r References (grammar only): brick-film stop-motion on a tabletop and the \"brick movie\" approach of stepping characters while the camera moves smoothly; macro toy photography (softboxes on glossy plastic, shallow focus, real objects as landscape). Copy none of their characters, sets or music, and never use a brand name.\nDIRECTOR VISION: \"A brick astronaut builds a rocket from spare parts and flies to a brick moon.\"\nCOLOR LOGIC: - A toy palette: a handful of saturated brick primaries plus white, black, greys, tan. Each built object has one dominant colour and at most one or two trim colours; characters and hero objects take the most saturated ones. - The real world stays natural and muted: wood, paper, ceramic, daylight. The saturated colour belongs to the toys, which makes them pop against the room. - Whites must read white: grade slightly cool so white bricks don't go cream from the room bounce; soft contrast, saturation lifted ~10 %.",
    "iconEmoji": "🧸",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "desktop-flythrough",
    "name": "Desktop Flythrough",
    "nameCn": "桌面穿梭",
    "num": "77",
    "category": "Materials & 3D",
    "engine": "3d-threejs",
    "description": "A cat photo hops across app cards on a sunlit desk, from one phone to a friend's.",
    "recommendedUses": [
      "App explainers",
      "Workflows",
      "Products"
    ],
    "filmExample": "Before the Ding",
    "directingPrompt": "STYLE: Desktop Flythrough (桌面穿梭) - Materials & 3D.\nESSENCE: App screens and tools lie on a sunlit desk as printed paper cards; small pixel characters, popped up into voxel toys, carry the work from card to card, while one unbroken camera flies after them, whips between stops and finally pulls back over the whole desk.\r References (grammar only): one-take desktop tours in software launch films (windows laid flat as places, a small helper as the guide); macro toy photography (low warm sun, long soft shadows); pixel-art sprites (the cast's look). Never copy their characters, layouts, icons or music.\nDIRECTOR VISION: \"A cat photo hops across app cards on a sunlit desk, from one phone to a friend's.\"\nRULES & GRAMMAR: The desk is the world.** A matte paper mat with a regular dot grid lies on a light wooden desk, lit by one low warm sun through a window. Everything sits on it and casts a long, soft shadow. A few everyday desk things (a pen, sticky notes, a mug, earbuds) sit around the edges as foreground and background layers.; Interfaces are paper cards.** Phones, tools and dashboards are rounded slabs a few millimetres thick with the interface printed on top. They are places: characters stand and hop on them, and parts of the interface rise out of them as small 3D objects.; The cast are pixel sprites made solid.** One bevelled cube per pixel, thicker inside than at the edge, eyes standing proud. They lie on a card as flat stickers and pop up into toys; they blink, wait on the beat, get squashed and spring back.; Every stop is busy.** At each station something small moves besides the main action: debris bursts, data cubes hop, a lamp blinks, marks vibrate.\nCOLOR LOGIC: - One light ground (the mat) with a slightly darker dot, cool-tinted so the warm sun leaves it fresh; a warm wooden desk around it; cards in a near-white of the same temperature; one dark ink for print; one accent reserved for what matters now: the route, the current step's badge, the send button, the lit window, the key word. - Two or three support hues for the cast and props, mid-saturated, never neon; one warm cast colour against the cool ground. Red only for failure or trouble (an error, a weak signal), green only for success; data in motion may take one bright support hue so it reads apart from the route. - Judge the rendered frame: avoid grey on grey; keep the vignette light and the shadows tinted by the sky fill.",
    "iconEmoji": "🧸",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "glass-product",
    "name": "Glass Product Render",
    "nameCn": "玻璃质感产品",
    "num": "44",
    "category": "Materials & 3D",
    "engine": "3d-threejs",
    "description": "Unboxing and close-ups of Aura, fictional glass earbuds, in strip-light sweeps and caustics.",
    "recommendedUses": [
      "Product launches",
      "Consumer tech",
      "Beauty"
    ],
    "filmExample": "Aura — Hear the Light",
    "directingPrompt": "STYLE: Glass Product Render (玻璃质感产品) - Materials & 3D.\nESSENCE: Launch-film product rendering in transparent and frosted glass: a dark-field studio, strip-light sweeps, dispersion, caustics, light travelling inside the object, slow exploded views that snap shut on a downbeat.\r References (grammar only): premium launch films (a sweep drawing a contour in the dark, slow orbits, macro rack focus, cuts on the beat, ultra-thin wide type); transparent-hardware adverts (internals as ornament, exploded views, black and white plus one accent); dark-field glass photography. Copy none of their silhouettes, typefaces, sounds or colour templates, and never name them in the film.\nDIRECTOR VISION: \"Unboxing and close-ups of Aura, fictional glass earbuds, in strip-light sweeps and caustics.\"\nCOLOR LOGIC: - The world is neutral: black, greys, the white of strip reflections, the metals' own tints. - One accent colour family, reserved for light (emission, caustic rings, the dispersion line on UI), optionally drifting between two neighbouring hues with age or energy. Examples: ice blue → soft violet; amber → rose; green → cyan. Pick it from what the product does, never from a brand. - Emitters that only illuminate (inside frosted glass) stay cool-white and dim.",
    "iconEmoji": "🧸",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "lowpoly-island",
    "name": "Low-poly Isometric Island",
    "nameCn": "低多边形等距",
    "num": "43",
    "category": "Materials & 3D",
    "engine": "3d-threejs",
    "description": "An island and its village grow tile by tile from an empty sea, each tile a note, into a starry night.",
    "recommendedUses": [
      "Game trailers",
      "World building",
      "Calm content"
    ],
    "filmExample": "The Island That Grew",
    "directingPrompt": "STYLE: Low-poly Isometric Island (低多边形等距) - Materials & 3D.\nESSENCE: A tiny faceted world seen through an orthographic isometric lens: everything is a geometric block, and everything that appears arrives with a bounce and a note.\r References (grammar only): *Townscaper* (building is the performance; every piece lands with a springy bounce and a sound; pieces sprout small details by themselves); *Monument Valley* (isometric geometry, soft pastel palettes, gradient skies, calm pacing, lots of empty space). Never copy their grids, buildings, characters, UI or typography, and never name them on screen.\nDIRECTOR VISION: \"An island and its village grow tile by tile from an empty sea, each tile a note, into a starry night.\"\nCOLOR LOGIC: - Pastel, low contrast, a handful of hues: one ground family (sand/grass/earth or its equivalent), one neutral rock, and a small set of wall and roof colours repeated across buildings. - Time of day is a keyframed set of colours (zenith, horizon, deep, shallow, sun colour, intensity, elevation, azimuth), interpolated. Day is airy and cool; dusk warms the horizon; night desaturates everything toward blue-violet. - At night, warm emissives are the only bright things (windows, lamps, a beam). Keep the sun sideways to the camera in key shots (low sun behind the target turns faceted water into glare); water receives no shadows.",
    "iconEmoji": "🧸",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "memphis-diorama",
    "name": "Memphis Diorama",
    "nameCn": "孟菲斯微缩景观",
    "num": "71",
    "category": "Materials & 3D",
    "engine": "3d-threejs",
    "description": "One river bend, four seasons, one take; each turns when the big tree squats and springs back.",
    "recommendedUses": [
      "Web heroes",
      "Ambient loops",
      "Seasons"
    ],
    "filmExample": "Four Seasons in Pomelo Town",
    "directingPrompt": "STYLE: Memphis Diorama (孟菲斯微缩景观) - Materials & 3D.\nESSENCE: A place built as a tabletop model: on warm white paper an organic, grainy frame grows open, and inside it a small world in flat Memphis colours, ink outlines, hard purple shadows and tiny patterns, full of small motions under a slow camera. Calm, bright and warm; a place you watch, not a story you follow.\r References (grammar only): the Memphis Group, Ettore Sottsass, Nathalie Du Pasquier (saturated primaries next to pastels, dots, zigzags and terrazzo flecks on every surface); architectural and railway-layout models (a whole place seen from above, at once); children's picture-book towns (every window has a flower box, every corner has something going on); risograph halftone (shadow as a field of dots). Use none of their objects, layouts, palettes or music.\nDIRECTOR VISION: \"One river bend, four seasons, one take; each turns when the big tree squats and springs back.\"\nRULES & GRAMMAR: Paper and a grainy frame.** A warm white ground; the picture lives in a rounded, organic frame whose edge dissolves into grain. It grows open from the centre at the start and draws back in at the end.; Memphis flat colour.** Saturated primaries plus pastels, flat fills, no gradients; a deep-indigo ink outline; small patterns tiled on surfaces (dots, stripes, zigzags, terrazzo flecks, halftone).; The eye of a model-maker.** High three-quarter, top-down or cutaway views. The film always looks at a *place*, never at a person.; Small motions everywhere.** Water, wind in trees, cloud shadows, birds, boats, walkers, lights coming on one by one. The place is alive because of them, not because of a protagonist.\nCOLOR LOGIC: - The ground outside the frame is always warm white `FFFCF6`; nothing else is drawn there. - 5–7 saturated hues + 2–3 pastels carry the picture. Ink `25214A` is only for outlines, type, tyres and window frames. - Cluster colour by area: neighbouring blocks differ in hue; one colour's share is controlled (a field type at about a third of the ground, not sprinkled at random). Leave large calm areas of one colour (water, a field, a square) so the picture can breathe.",
    "iconEmoji": "🧸",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "paper-popup",
    "name": "Paper Pop-up Book",
    "nameCn": "纸片立体书",
    "num": "41",
    "category": "Materials & 3D",
    "engine": "3d-threejs",
    "description": "A pop-up book opens on a desk; a sprite named Pip adventures through paper worlds and jumps out into ours.",
    "recommendedUses": [
      "Children's books",
      "Game trailers",
      "Story films"
    ],
    "filmExample": "Pip's Paper Adventure",
    "directingPrompt": "STYLE: Paper Pop-up Book (纸片立体书) - Materials & 3D.\nESSENCE: A pop-up book on a real desk becomes a stage: flat cut-paper actors with white borders perform in front of paper sets that spring up from the page, under real lamp light and a real macro lens.\r References (grammar only): the *Paper Mario* series (flat cut-paper actors with a white border in a 3D diorama, bubbles that type on with blips, action ratings); Robert Sabuda / Matthew Reinhart pop-up books (layered V-folds, pieces rising back to front, pull-tabs); macro \"tiny world on a real desk\" photography. Never copy their characters, logos, UI or music, and never name them in the film.\nDIRECTOR VISION: \"A pop-up book opens on a desk; a sprite named Pip adventures through paper worlds and jumps out into ours.\"\nCOLOR LOGIC: - Saturated children's-book colour, never neon; the real world stays natural and slightly warm so paper pops against it. - One dominant hue family per spread, so a page turn is also a colour change; a few accents (a red, a yellow, a gold) recur across spreads to stitch the book together. - Ink dark brown, border off-white, card backs plain paper.",
    "iconEmoji": "🧸",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "tilt-shift",
    "name": "Tilt-Shift Miniature",
    "nameCn": "移轴微缩",
    "num": "42",
    "category": "Materials & 3D",
    "engine": "3d-threejs",
    "description": "Morning rush hour in a town that looks like a model: traffic, trains and tiny people.",
    "recommendedUses": [
      "City promos",
      "Real estate",
      "Transport"
    ],
    "filmExample": "Toy Town Rush Hour",
    "directingPrompt": "STYLE: Tilt-Shift Miniature (移轴微缩) - Materials & 3D.\nESSENCE: A real-looking place photographed from high above with a tilted lens and a time-lapse camera, so the whole world reads as a tabletop model.\r References (grammar only): Sam O'Hare's *The Sandpit* (2010) and tilt-shift time-lapse photography in general: high vantage points, the blur band, time-lapse rhythm, cloud shadows sweeping over streets. Copy none of its places or music; show no real landmarks, brands or logos.\nDIRECTOR VISION: \"Morning rush hour in a town that looks like a model: traffic, trains and tiny people.\"\nCOLOR LOGIC: - Saturated, sunny, \"freshly painted model\": a pale warm ground of buildings with a few candy accents, very saturated greens, dark ground surfaces so white markings and vehicles pop. - Shadows stay blue and clean, never grey. Night and dawn are the only low-saturation states; dawn must read as early morning (a warm low fill from the sunrise side, few lit windows), not midnight. - The subject you want found should be the one saturated thing in the sharp band, or move against the flow.",
    "iconEmoji": "🧸",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "engraving",
    "name": "Copperplate Engraving",
    "nameCn": "铜版画",
    "num": "53",
    "category": "Print & Printmaking",
    "engine": "2d-canvas",
    "description": "A natural-history plate engraves itself: the burin cuts the copper, the bee builds up line by line, and a watercolour wash brings it to life.",
    "recommendedUses": [
      "Museum labels",
      "Science explainers",
      "Brand heritage"
    ],
    "filmExample": "The Honeybee, Plate VII",
    "directingPrompt": "STYLE: Copperplate Engraving (铜版画) - Print & Printmaking.\nESSENCE: An intaglio plate that engraves itself: a burin cuts swelling lines into copper, a proof is pulled, and the figure builds up — outline, hatching, cross-hatching — until engraved lettering, magnified details and a hand-laid wash make a finished plate.\r References (grammar only): 19th-century natural-history plates — Haeckel, Audubon, Westwood, the *Britannica* copperplates (centred subject, numbered roundels, roman title over an italic name, \"del.\" / \"sculp.\" credits, the plate mark); Hogarth and Doré for the burin line (hatching that follows the form, crossing only in half-tones); hand-coloured plates for washes laid after printing. Never copy a plate, pose, border or title.\nDIRECTOR VISION: \"A natural-history plate engraves itself: the burin cuts the copper, the bee builds up line by line, and a watercolour wash brings it to life.\"\nCOLOR LOGIC: - The print is two values, paper and ink; all tone is line density. - Colour is transparent wash only, in muted earth and mineral pigments, one stronger pigment at most. Never opaque, never on lettering, rules or paper outside the figure. - Reserve it: the whole subject at one moment, or only the part that matters — or none.",
    "iconEmoji": "🖨️",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "halftone-dossier",
    "name": "Halftone Dossier",
    "nameCn": "复古半调案卷",
    "num": "13",
    "category": "Print & Printmaking",
    "engine": "2d-canvas",
    "description": "A chubby orange cat stands trial for testing gravity and 4 a.m. parkour, and walks free.",
    "recommendedUses": [
      "Humour",
      "Pet content",
      "Social shorts"
    ],
    "filmExample": "Case File: Chubby",
    "directingPrompt": "STYLE: Halftone Dossier (复古半调案卷) - Print & Printmaking.\nESSENCE: A retro print case file: cream archive paper, overprinted halftone dots in a few flat inks, huge heavy headlines with misregistered shadows, rubber stamps that slam, and thick-outlined characters. The film is a file that is read out one exhibit at a time.\r References (grammar only, never copy): Ben-Day-dot pop-art printing (Roy Lichtenstein era comics) for dot density as shading; riso/offset overprint zines for multiply layers and misregistration; police mugshot height charts and case-file folders for the framing device; Japanese variety-show telop captions for the keyword-highlight caption bar.\nDIRECTOR VISION: \"A chubby orange cat stands trial for testing gravity and 4 a.m. parkour, and walks free.\"\nRULES & GRAMMAR: The whole film is paper.** A warm cream sheet with low-frequency mottling, fine grain, a vignette and a fold; dark scenes are printed on it too, never glowing.; Shading is never a gradient: it is halftone dots whose size follows a density field. Two or three dot layers at different screen angles overprint (multiply); that is the \"printed\" feel.; Bureaucratic apparatus: case numbers, file chips, numbered exhibits, height charts, name plates, stamps. Their seriousness is the frame; the subject can be grave or trivial.; Loud but readable: one idea per 2–4 s card, one big headline, one visual gag or exhibit, one caption line.\nCOLOR LOGIC: - A paper ground, one dark ink, and four or five flat spot inks. The dark ink (navy, black-brown or deep green) carries every outline, body text and the caption bar, and is the fade-out colour. - One ink is the overprint shadow colour (misregistration offsets, caption shadows); one is the highlight for keywords and numerals; one warm red is reserved for stamps and alarms. - Flat inks only. No gradients, no transparency ramps; tone comes from dot size and overprint.",
    "iconEmoji": "🖨️",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "printed-long-take",
    "name": "Printed Long Take",
    "nameCn": "印刷长镜头",
    "num": "75",
    "category": "Print & Printmaking",
    "engine": "2d-canvas",
    "description": "Red-crowned cranes in a Hokkaido valley, one scratchboard take, counted back from 33 to 1,927.",
    "recommendedUses": [
      "Journeys",
      "Wildlife",
      "Landscapes"
    ],
    "filmExample": "Thirty-Three Cranes",
    "directingPrompt": "STYLE: Printed Long Take (印刷长镜头) - Print & Printmaking.\nESSENCE: A three-dimensional world rendered as a scratchboard print, ink and paper with one red, crossed by one unbroken camera move. Depth, weather and light are all cut lines; the camera travels through the print instead of the print being turned page by page.\r References (grammar only): wood engraving and scratchboard illustration (tone made by the width of parallel cuts), Japanese shin-hanga landscapes (layered planes of mountain, forest, water), and the single-take tracking shot of documentary nature films (a move that never cuts). Take the cut line, the layering and the unbroken move; never copy a print, an illustrator's figures or a film's route.\nDIRECTOR VISION: \"Red-crowned cranes in a Hokkaido valley, one scratchboard take, counted back from 33 to 1,927.\"\nRULES & GRAMMAR: Only ink, paper and one red.** Every value is either ink or paper; grey exists only as a density of lines. One red is reserved for one small subject. A warm yellow may appear for the sun, a lamp or one material, never as a second accent.; Tone is cut, not shaded.** Shadow sides of hills carry knife lines that run down the fall line; skies are parallel horizontal cuts whose width makes the light; snow is paper with a few drift strokes; water is ink with cut ripples.; Real depth, flat marks.** The scene is built in 3D (terrain, rivers, thousands of trees, buildings), but every surface is drawn with flat marks fixed in world space, so the layers slide past each other like a printed diorama.; At least three layers in every held frame:** sky / a mountain or forest band / a middle ground of fields, water or snow / a foreground of branches, fences or posts. Ink and paper roughly half and half. A pass through steam or a structure is exempt for its half second; an opening inside one material (a cloud, the dark) finds its layers in that material (near wisps rushing past, the body, a gap to what lies beyond) within about a second.\nCOLOR LOGIC: - Two values carry everything: ink (a warm black) and paper (a warm off-white). Never pure black or pure white, never a third grey fill. - One red, reserved for one subject, kept small (a crown, a lamp, a flag) and never smaller than about 3 px at 1080p; enlarge it a little rather than lose it. It may carry into the subject's own trace (its ripple, its trail), never onto another object. A flat stab: no outline, highlight or gradient, a thin paper ring only where it sits on ink. When the take follows the red through steam or a whiteout, the red stays on top of the paper. - A warm yellow is allowed for light itself (sun disc, its road on water, warm cuts in a dawn sky, a lamp) and one material at most. It never fills a large area except that one material.",
    "iconEmoji": "🖨️",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "risograph",
    "name": "Risograph Print",
    "nameCn": "Risograph 孔版印刷",
    "num": "12",
    "category": "Print & Printmaking",
    "engine": "3d-threejs",
    "description": "A Sunday-morning bike ride through the city — bakery, park, riverside — each stop adding an ink until three misregistered plates overprint.",
    "recommendedUses": [
      "Indie brands",
      "Zines",
      "Lifestyle"
    ],
    "filmExample": "Sunday Ride",
    "directingPrompt": "STYLE: Risograph Print (Risograph 孔版印刷) - Print & Printmaking.\nESSENCE: Animation that looks printed, frame by frame, on a stencil duplicator: two or three translucent spot inks overprinted on warm paper, halftone dots, ink grain, and plates that never quite line up.\r References (grammar only): Tom Haugomat's riso illustrations (colour fields and silhouettes, a small figure in a large world, extra colours made by overprinting); Jacques Tati's *Jour de fête* (comedy staged small in a wide frame, everyday sounds as rhythm); real riso prints (translucent inks, misregistration, pinholes, feed streaks). Copy none of their characters, compositions or palettes.\nDIRECTOR VISION: \"A Sunday-morning bike ride through the city — bakery, park, riverside — each stop adding an ink until three misregistered plates overprint.\"\nRULES & GRAMMAR: A tiny palette: 2–3 spot inks on warm off-white paper.; Overprint mixing: inks multiply, so two inks make a third colour and all three approach black; a tint of one ink over a solid of another gives the brightest mixes.; Misregistration: every plate lands a few pixels off; edges show slivers of paper or a coloured halo.; Halftone dots** for mid-tones, each plate on its own screen angle; **imperfect ink: pinholes in solids, streaks along the feed direction, blotchy density.\nCOLOR LOGIC: - 2–3 spot inks, never more, plus paper; every other colour is an overprint or a tint. No gradients except stepped halftone. - Pick inks whose pairs mix into useful colours; at least one must carry a silhouette alone. - Paper is warm off-white (around `F4EEE2`), never pure white; paper white is a colour too (knockouts, highlights, subtitles).",
    "iconEmoji": "🖨️",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "silkscreen-poster",
    "name": "Silkscreen Travel Poster",
    "nameCn": "丝印旅行海报",
    "num": "54",
    "category": "Print & Printmaking",
    "engine": "2d-canvas",
    "description": "Three trail posters are screen-printed one ink at a time, then climbed in one long take from noon to dusk.",
    "recommendedUses": [
      "Destination guides",
      "Tourism",
      "Event posters"
    ],
    "filmExample": "Three Trails",
    "directingPrompt": "STYLE: Silkscreen Travel Poster (丝印旅行海报) - Print & Printmaking.\nESSENCE: Opaque, hard-edged flat inks pulled one colour at a time through a screen: 4–6 inks per poster, stepped colour bands instead of gradients, thin paper-white gaps where the registration slips. Information is revealed the way the print is made: one layer, one beat.\r References (grammar only):\r - **1930s–40s WPA national-park screen prints**: 4–6 flat inks, lit and shade faces, stepped-band skies, a dark information band, concentric sun rings.\r - **Fifty-Nine Parks (contemporary)**: restraint, paper as a colour, a series on one template with a new palette per poster.\r - **The physical process**: hinged screen, squeegee pushing an ink bead across mesh, split-fountain pulls, drag streaks, pinholes, off-register slivers.\r > Never copy a real poster's composition, park name, lettering or logo, and never name a real agency.\nDIRECTOR VISION: \"Three trail posters are screen-printed one ink at a time, then climbed in one long take from noon to dusk.\"\nRULES & GRAMMAR: Registration: every layer offset 1–3 px at 1080p; a knocked-out shape leaves a crescent of bare paper.; Overprint edge: a faint multiply ghost ~2 u off under each ink, leaving a darker sliver where ink laps over ink.; Ink thickness: a light rim top-left, a dark rim bottom-right, fills only; fresh ink has a wet sheen that fades within a second.; Paper: cream stock with fibres; mottle and pinholes in paper colour, visible only on ink.\nCOLOR LOGIC: - One palette per poster, ≤ 6 inks, assigned by role: light sky, deep sky / bands, far, mid, near (darkest; also the info band), and one bright accent (sun, route, highlights, key number). An optional lit-face ink. - Values step from far (light) to near (dark); depth is value, never blur. - The accent is rare: the sun or light source, the one route or product, the most important number.",
    "iconEmoji": "🖨️",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  },
  {
    "id": "woodcut",
    "name": "Woodcut Print",
    "nameCn": "木刻版画",
    "num": "15",
    "category": "Print & Printmaking",
    "engine": "2d-canvas",
    "description": "A village spends a whole winter casting one bell; the first time it rings, the snow stops.",
    "recommendedUses": [
      "Folk tales",
      "Craft brands",
      "Book trailers"
    ],
    "filmExample": "The Bell Founder",
    "directingPrompt": "STYLE: Woodcut Print (木刻版画) - Print & Printmaking.\nESSENCE: A relief print that carves itself: every frame is a black wood block, and light only exists where a knife has cut it away. One colour at most, and only for the thing that burns.\r References (grammar only): Frans Masereel *Passionate Journey* (1919) and Lynd Ward *Gods' Man* (1929), wordless woodcut novels told as a sequence of self-contained plates; Käthe Kollwitz's woodcuts, where emotion lives in the direction of the gouge; Gustave Doré's engraving, where line spacing and direction build light and volume. Never copy their plates, figures, borders or titles.\nDIRECTOR VISION: \"A village spends a whole winter casting one bell; the first time it rings, the snow stops.\"\nCOLOR LOGIC: - Two values carry everything: near-black ink and warm laid-paper white. The raw wood colour appears only in shots that show the block itself. - At most one colour plate, printed only where white has been carved, so it glows out of the cuts and never sits on the black. A colour plate over ink is nearly invisible, so plan it on carved white. - The colour is reserved for the one thing that matters (a flame, molten metal, a heart, a signal lamp). It can spread at a peak and shrink to a single highlight afterwards; it is never decoration.",
    "iconEmoji": "🖨️",
    "parameters": [
      {
        "id": "pacing",
        "label": "Directing Pacing",
        "type": "select",
        "default": "balanced",
        "options": [
          {
            "value": "calm",
            "label": "Calm & Deliberate"
          },
          {
            "value": "balanced",
            "label": "Balanced Cinematic"
          },
          {
            "value": "energetic",
            "label": "Energetic / Fast Beats"
          }
        ]
      },
      {
        "id": "textureIntensity",
        "label": "Texture & Material Detail",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "unit": "%",
        "default": 70
      },
      {
        "id": "cameraMovement",
        "label": "Dynamic Camera Framing",
        "type": "select",
        "default": "cinematic",
        "options": [
          {
            "value": "static",
            "label": "Locked Grid"
          },
          {
            "value": "cinematic",
            "label": "Smooth Push / Parallax"
          },
          {
            "value": "handheld",
            "label": "Subtle Handheld Drift"
          }
        ]
      },
      {
        "id": "subtitlesInStyle",
        "label": "Style-Integrated Subtitles",
        "type": "toggle",
        "default": true
      }
    ],
    "defaultValues": {
      "pacing": "balanced",
      "textureIntensity": 70,
      "cameraMovement": "cinematic",
      "subtitlesInStyle": true
    }
  }
];

export const STYLE_CATEGORIES: string[] = [
  'All Styles (76)',
  '3D Informational & Maps',
  'Hand-drawn & Painting',
  'Evidence Films',
  'East Asian Traditions',
  'Print & Printmaking',
  'Graphic & Type',
  'Information & Keynote',
  'Cartoon & Anime',
  'Games',
  'Cinema & Eras',
  'Materials & 3D',
  'Edit & Documentary',
];

export const getStyleById = (id: string): AnimationStyleDefinition => {
  return (
    ANIMATION_STYLES.find((s) => s.id === id) ||
    ANIMATION_STYLES.find((s) => s.id === '3d-informational') ||
    ANIMATION_STYLES[0]
  );
};

export const getStylesByCategory = (cat: string): AnimationStyleDefinition[] => {
  if (!cat || cat.startsWith('All Styles')) return ANIMATION_STYLES;
  return ANIMATION_STYLES.filter((s) => s.category.toLowerCase() === cat.toLowerCase());
};
