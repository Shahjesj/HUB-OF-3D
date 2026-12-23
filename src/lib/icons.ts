import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import * as AllSimpleIcons from 'react-icons/si';
import {
  RiOpenaiFill,
  RiClaudeFill,
} from 'react-icons/ri';
import {
  SiGooglegemini,
  SiGoogle,
  SiApple,
  SiMeta,
  SiYoutube,
  SiInstagram,
  SiTiktok,
  SiDiscord,
  SiReddit,
  SiTelegram,
  SiWhatsapp,
  SiGithub,
  SiReact,
  SiNextdotjs,
  SiVercel,
  SiPython,
  SiJavascript,
  SiTypescript,
  SiDocker,
  SiKubernetes,
  SiFirebase,
  SiSupabase,
  SiTailwindcss,
  SiShopify,
  SiNetflix,
  SiSpotify,
  SiNotion,
  SiFigma,
  SiFramer,
  SiAndroid,
  SiGooglechrome,
  SiWordpress,
  SiLinear,
  SiMongodb,
  SiPostgresql,
  SiMysql,
  SiRedis,
  SiGraphql,
  SiRust,
  SiGo,
  SiSwift,
  SiKotlin,
  SiFlutter,
  SiFirefox,
  SiSafari,
  SiCloudflare,
  SiStripe,
  SiNodedotjs,
  SiHtml5,
  SiVite,
  SiTesla,
  SiNvidia,
  SiIntel,
  SiAmd,
  SiNike,
  SiUber,
  SiAirbnb,
  SiSamsung,
  SiSnapchat,
  SiPlaystation,
  SiBmw,
  SiPorsche,
  SiFord,
  SiToyota,
  SiHonda,
  SiAudi,
  SiVolkswagen,
  SiCocacola,
  SiMcdonalds,
  SiStarbucks,
  SiBitcoin,
  SiEthereum,
  SiSolana,
  SiVisa,
  SiMastercard,
  SiPaypal,
  SiRoblox,
  SiLinux,
  SiDropbox,
  SiZoom,
  SiSoundcloud,
  SiSubstack,
  SiMedium,
  SiPatreon,
  SiKickstarter,
  SiUnrealengine,
  SiUnity,
  SiEpicgames,
  SiSpacex,
  SiNasa,
  SiClaude,
  SiAnthropic,
  SiPerplexity,
  SiHuggingface,
  SiDeepseek,
  SiCursor,
  SiReplit,
  SiOllama,
  SiMistralai
} from 'react-icons/si';
import {
  FaMicrosoft,
  FaAmazon,
  FaLinkedin,
  FaSlack,
  FaXTwitter,
  FaSteam,
  FaTwitch,
  FaPinterest,
  FaGitlab,
  FaBitbucket,
  FaXbox,
  FaGamepad
} from 'react-icons/fa6';

export interface BrandIconDef {
  id: string;
  name: string;
  category: string;
  tags: string[];
  aliases: string[];
  icon: React.ComponentType<{ size?: number | string; className?: string; color?: string }>;
  color?: string;
}

export const TIER1_ICONS: BrandIconDef[] = [
  // AI & Large Language Models
  {
    id: 'chatgpt-openai',
    name: 'ChatGPT / OpenAI',
    category: 'AI',
    tags: ['chatgpt', 'openai', 'gpt4', 'gpt', 'ai', 'llm', 'chat gpt', 'chat-gpt', 'gpt-4o'],
    aliases: ['chatgpt', 'chat gpt', 'chat-gpt', 'openai', 'open ai', 'gpt', 'gpt-4', 'gpt4', 'gpt4o'],
    icon: RiOpenaiFill,
    color: '#10a37f'
  },
  {
    id: 'claude-anthropic',
    name: 'Claude / Anthropic',
    category: 'AI',
    tags: ['claude', 'anthropic', 'sonnet', 'haiku', 'opus', 'ai', 'llm', 'claude-3'],
    aliases: ['claude', 'anthropic', 'claude 3', 'claude 3.5', 'claude-3', 'sonnet', 'haiku'],
    icon: RiClaudeFill,
    color: '#d97706'
  },
  {
    id: 'google-gemini',
    name: 'Google Gemini',
    category: 'AI',
    tags: ['gemini', 'google gemini', 'bard', 'ai', 'deepmind', 'google ai'],
    aliases: ['gemini', 'google gemini', 'bard', 'gemini ai'],
    icon: SiGooglegemini,
    color: '#4285f4'
  },

  // Tech Giants & Ecosystems
  {
    id: 'google',
    name: 'Google',
    category: 'Brands',
    tags: ['google', 'search', 'tech', 'alphabet'],
    aliases: ['google', 'google search'],
    icon: SiGoogle,
    color: '#4285f4'
  },
  {
    id: 'apple',
    name: 'Apple',
    category: 'Brands',
    tags: ['apple', 'ios', 'mac', 'iphone', 'ipad', 'steve jobs'],
    aliases: ['apple', 'ios', 'mac', 'iphone'],
    icon: SiApple,
    color: '#ffffff'
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    category: 'Brands',
    tags: ['microsoft', 'windows', 'office', 'azure', 'bill gates'],
    aliases: ['microsoft', 'msft', 'windows', 'azure'],
    icon: FaMicrosoft,
    color: '#00a4ef'
  },
  {
    id: 'amazon',
    name: 'Amazon',
    category: 'Brands',
    tags: ['amazon', 'shopping', 'prime', 'aws', 'bezos'],
    aliases: ['amazon', 'prime', 'aws'],
    icon: FaAmazon,
    color: '#ff9900'
  },
  {
    id: 'meta-facebook',
    name: 'Meta / Facebook',
    category: 'Brands',
    tags: ['meta', 'facebook', 'fb', 'vr', 'quest'],
    aliases: ['meta', 'facebook', 'fb', 'metaverse'],
    icon: SiMeta,
    color: '#0081fb'
  },
  {
    id: 'nvidia',
    name: 'NVIDIA',
    category: 'Brands',
    tags: ['nvidia', 'gpu', 'geforce', 'ai', 'rtx'],
    aliases: ['nvidia', 'geforce', 'rtx'],
    icon: SiNvidia,
    color: '#76b900'
  },
  {
    id: 'tesla',
    name: 'Tesla',
    category: 'Brands',
    tags: ['tesla', 'ev', 'elon', 'cars'],
    aliases: ['tesla', 'tsla'],
    icon: SiTesla,
    color: '#e82127'
  },
  {
    id: 'intel',
    name: 'Intel',
    category: 'Brands',
    tags: ['intel', 'cpu', 'chips', 'processors'],
    aliases: ['intel', 'core'],
    icon: SiIntel,
    color: '#0071c5'
  },
  {
    id: 'amd',
    name: 'AMD',
    category: 'Brands',
    tags: ['amd', 'ryzen', 'radeon', 'processors'],
    aliases: ['amd', 'ryzen', 'radeon'],
    icon: SiAmd,
    color: '#ed1c24'
  },

  // Social & Messaging
  {
    id: 'x-twitter',
    name: 'X (Twitter)',
    category: 'Social',
    tags: ['twitter', 'x', 'tweet', 'social', 'x twitter', 'elon'],
    aliases: ['twitter', 'x', 'x twitter', 'twitter logo', 'tweet'],
    icon: FaXTwitter,
    color: '#ffffff'
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'Social',
    tags: ['youtube', 'video', 'streaming', 'google', 'yt'],
    aliases: ['youtube', 'yt'],
    icon: SiYoutube,
    color: '#ff0000'
  },
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'Social',
    tags: ['instagram', 'photos', 'meta', 'reels', 'ig'],
    aliases: ['instagram', 'ig', 'insta'],
    icon: SiInstagram,
    color: '#e4405f'
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    category: 'Social',
    tags: ['tiktok', 'video', 'dance', 'short'],
    aliases: ['tiktok', 'tik tok'],
    icon: SiTiktok,
    color: '#00f2fe'
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'Social',
    tags: ['discord', 'chat', 'gaming', 'voice'],
    aliases: ['discord'],
    icon: SiDiscord,
    color: '#5865f2'
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    category: 'Social',
    tags: ['linkedin', 'jobs', 'professional', 'career'],
    aliases: ['linkedin', 'linked in'],
    icon: FaLinkedin,
    color: '#0a66c2'
  },
  {
    id: 'reddit',
    name: 'Reddit',
    category: 'Social',
    tags: ['reddit', 'forum', 'upvote'],
    aliases: ['reddit'],
    icon: SiReddit,
    color: '#ff4500'
  },
  {
    id: 'telegram',
    name: 'Telegram',
    category: 'Social',
    tags: ['telegram', 'chat', 'messages'],
    aliases: ['telegram'],
    icon: SiTelegram,
    color: '#26a5e4'
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    category: 'Social',
    tags: ['whatsapp', 'meta', 'messages'],
    aliases: ['whatsapp', 'whats app'],
    icon: SiWhatsapp,
    color: '#25d366'
  },
  {
    id: 'twitch',
    name: 'Twitch',
    category: 'Social',
    tags: ['twitch', 'streaming', 'gaming'],
    aliases: ['twitch'],
    icon: FaTwitch,
    color: '#9146ff'
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    category: 'Social',
    tags: ['pinterest', 'pins', 'ideas'],
    aliases: ['pinterest'],
    icon: FaPinterest,
    color: '#bd081c'
  },

  // Developer & Cloud Tools
  {
    id: 'github',
    name: 'GitHub',
    category: 'Developer',
    tags: ['github', 'git', 'code', 'repo', 'open source'],
    aliases: ['github', 'git hub', 'git'],
    icon: SiGithub,
    color: '#ffffff'
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    category: 'Developer',
    tags: ['gitlab', 'git', 'ci', 'cd'],
    aliases: ['gitlab', 'git lab'],
    icon: FaGitlab,
    color: '#fc6d26'
  },
  {
    id: 'bitbucket',
    name: 'Bitbucket',
    category: 'Developer',
    tags: ['bitbucket', 'atlassian', 'git'],
    aliases: ['bitbucket'],
    icon: FaBitbucket,
    color: '#0052cc'
  },
  {
    id: 'react',
    name: 'React',
    category: 'Developer',
    tags: ['react', 'frontend', 'javascript', 'jsx'],
    aliases: ['react', 'reactjs', 'react js'],
    icon: SiReact,
    color: '#61dafb'
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'Developer',
    tags: ['nextjs', 'react', 'framework', 'ssr'],
    aliases: ['nextjs', 'next js', 'next.js'],
    icon: SiNextdotjs,
    color: '#ffffff'
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Developer',
    tags: ['typescript', 'ts', 'javascript', 'typed'],
    aliases: ['typescript', 'ts'],
    icon: SiTypescript,
    color: '#3178c6'
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Developer',
    tags: ['javascript', 'js', 'web'],
    aliases: ['javascript', 'js'],
    icon: SiJavascript,
    color: '#f7df1e'
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Developer',
    tags: ['python', 'py', 'django', 'ai', 'data'],
    aliases: ['python', 'py'],
    icon: SiPython,
    color: '#3776ab'
  },
  {
    id: 'rust',
    name: 'Rust',
    category: 'Developer',
    tags: ['rust', 'systems', 'cargo'],
    aliases: ['rust'],
    icon: SiRust,
    color: '#dea584'
  },
  {
    id: 'golang',
    name: 'Go / Golang',
    category: 'Developer',
    tags: ['go', 'golang', 'backend'],
    aliases: ['go', 'golang'],
    icon: SiGo,
    color: '#00add8'
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Developer',
    tags: ['node', 'nodejs', 'npm', 'backend'],
    aliases: ['node', 'nodejs', 'node.js'],
    icon: SiNodedotjs,
    color: '#5fa04e'
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'Developer',
    tags: ['tailwind', 'css', 'styling', 'ui'],
    aliases: ['tailwind', 'tailwindcss', 'tailwind css'],
    icon: SiTailwindcss,
    color: '#06b6d4'
  },
  {
    id: 'docker',
    name: 'Docker',
    category: 'Developer',
    tags: ['docker', 'containers', 'devops'],
    aliases: ['docker'],
    icon: SiDocker,
    color: '#2496ed'
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    category: 'Developer',
    tags: ['k8s', 'kubernetes', 'cloud', 'cluster'],
    aliases: ['kubernetes', 'k8s'],
    icon: SiKubernetes,
    color: '#326ce5'
  },
  {
    id: 'firebase',
    name: 'Firebase',
    category: 'Developer',
    tags: ['firebase', 'google', 'firestore', 'auth'],
    aliases: ['firebase'],
    icon: SiFirebase,
    color: '#ffca28'
  },
  {
    id: 'supabase',
    name: 'Supabase',
    category: 'Developer',
    tags: ['supabase', 'postgres', 'database', 'auth'],
    aliases: ['supabase'],
    icon: SiSupabase,
    color: '#3ecf8e'
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'Developer',
    tags: ['vercel', 'hosting', 'deploy', 'frontend'],
    aliases: ['vercel'],
    icon: SiVercel,
    color: '#ffffff'
  },
  {
    id: 'vite',
    name: 'Vite',
    category: 'Developer',
    tags: ['vite', 'bundler', 'frontend'],
    aliases: ['vite', 'vitejs'],
    icon: SiVite,
    color: '#646cff'
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    category: 'Developer',
    tags: ['cloudflare', 'cdn', 'security', 'dns'],
    aliases: ['cloudflare'],
    icon: SiCloudflare,
    color: '#f38020'
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Developer',
    tags: ['postgres', 'postgresql', 'sql', 'database'],
    aliases: ['postgres', 'postgresql'],
    icon: SiPostgresql,
    color: '#4169e1'
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'Developer',
    tags: ['mongodb', 'nosql', 'database'],
    aliases: ['mongodb', 'mongo'],
    icon: SiMongodb,
    color: '#47a248'
  },
  {
    id: 'mysql',
    name: 'MySQL',
    category: 'Developer',
    tags: ['mysql', 'sql', 'database'],
    aliases: ['mysql'],
    icon: SiMysql,
    color: '#4479a1'
  },
  {
    id: 'redis',
    name: 'Redis',
    category: 'Developer',
    tags: ['redis', 'cache', 'key-value'],
    aliases: ['redis'],
    icon: SiRedis,
    color: '#dc382d'
  },
  {
    id: 'graphql',
    name: 'GraphQL',
    category: 'Developer',
    tags: ['graphql', 'api', 'query'],
    aliases: ['graphql'],
    icon: SiGraphql,
    color: '#e10098'
  },
  {
    id: 'flutter',
    name: 'Flutter',
    category: 'Developer',
    tags: ['flutter', 'dart', 'mobile'],
    aliases: ['flutter'],
    icon: SiFlutter,
    color: '#02569b'
  },
  {
    id: 'swift',
    name: 'Swift',
    category: 'Developer',
    tags: ['swift', 'apple', 'ios'],
    aliases: ['swift'],
    icon: SiSwift,
    color: '#f05138'
  },
  {
    id: 'kotlin',
    name: 'Kotlin',
    category: 'Developer',
    tags: ['kotlin', 'android', 'jvm'],
    aliases: ['kotlin'],
    icon: SiKotlin,
    color: '#7f52ff'
  },
  {
    id: 'html5',
    name: 'HTML5',
    category: 'Developer',
    tags: ['html', 'html5', 'markup'],
    aliases: ['html', 'html5'],
    icon: SiHtml5,
    color: '#e34f26'
  },

  // Commerce & Finance
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'Commerce',
    tags: ['stripe', 'payments', 'billing', 'fintech'],
    aliases: ['stripe'],
    icon: SiStripe,
    color: '#635bff'
  },
  {
    id: 'shopify',
    name: 'Shopify',
    category: 'Commerce',
    tags: ['shopify', 'ecommerce', 'store', 'cart'],
    aliases: ['shopify'],
    icon: SiShopify,
    color: '#96bf48'
  },

  // Design & Productivity
  {
    id: 'figma',
    name: 'Figma',
    category: 'Design',
    tags: ['figma', 'ui', 'ux', 'design', 'vector'],
    aliases: ['figma'],
    icon: SiFigma,
    color: '#f24e1e'
  },
  {
    id: 'framer',
    name: 'Framer',
    category: 'Design',
    tags: ['framer', 'web', 'prototyping', 'animation'],
    aliases: ['framer'],
    icon: SiFramer,
    color: '#0055ff'
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'Productivity',
    tags: ['notion', 'notes', 'docs', 'wiki'],
    aliases: ['notion'],
    icon: SiNotion,
    color: '#ffffff'
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Productivity',
    tags: ['slack', 'chat', 'work', 'teams'],
    aliases: ['slack'],
    icon: FaSlack,
    color: '#4a154b'
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'Productivity',
    tags: ['linear', 'issues', 'project management'],
    aliases: ['linear'],
    icon: SiLinear,
    color: '#5e6ad2'
  },
  {
    id: 'wordpress',
    name: 'WordPress',
    category: 'Productivity',
    tags: ['wordpress', 'cms', 'blog'],
    aliases: ['wordpress', 'wp'],
    icon: SiWordpress,
    color: '#21759b'
  },

  // Entertainment
  {
    id: 'netflix',
    name: 'Netflix',
    category: 'Entertainment',
    tags: ['netflix', 'movies', 'streaming'],
    aliases: ['netflix'],
    icon: SiNetflix,
    color: '#e50914'
  },
  {
    id: 'spotify',
    name: 'Spotify',
    category: 'Entertainment',
    tags: ['spotify', 'music', 'podcast', 'audio'],
    aliases: ['spotify'],
    icon: SiSpotify,
    color: '#1ed760'
  },
  {
    id: 'steam',
    name: 'Steam',
    category: 'Entertainment',
    tags: ['steam', 'valve', 'pc gaming', 'games'],
    aliases: ['steam'],
    icon: FaSteam,
    color: '#171a21'
  },

  // Browsers & OS
  {
    id: 'chrome',
    name: 'Google Chrome',
    category: 'Technology',
    tags: ['chrome', 'browser', 'google'],
    aliases: ['chrome', 'google chrome'],
    icon: SiGooglechrome,
    color: '#4285f4'
  },
  {
    id: 'firefox',
    name: 'Firefox',
    category: 'Technology',
    tags: ['firefox', 'mozilla', 'browser'],
    aliases: ['firefox', 'mozilla'],
    icon: SiFirefox,
    color: '#ff7139'
  },
  {
    id: 'safari',
    name: 'Safari',
    category: 'Technology',
    tags: ['safari', 'apple', 'browser'],
    aliases: ['safari'],
    icon: SiSafari,
    color: '#006cff'
  },
  {
    id: 'android',
    name: 'Android',
    category: 'Technology',
    tags: ['android', 'google', 'mobile', 'os'],
    aliases: ['android'],
    icon: SiAndroid,
    color: '#3ddc84'
  },
  // Additional Global & Lifestyle Brands
  {
    id: 'nike',
    name: 'Nike',
    category: 'Lifestyle',
    tags: ['nike', 'swoosh', 'shoes', 'sports', 'apparel'],
    aliases: ['nike', 'nike logo', 'swoosh'],
    icon: SiNike,
    color: '#f4f4f1'
  },
  {
    id: 'uber',
    name: 'Uber',
    category: 'Lifestyle',
    tags: ['uber', 'rides', 'transport'],
    aliases: ['uber'],
    icon: SiUber,
    color: '#f4f4f1'
  },
  {
    id: 'airbnb',
    name: 'Airbnb',
    category: 'Lifestyle',
    tags: ['airbnb', 'travel', 'hotel'],
    aliases: ['airbnb', 'air bnb'],
    icon: SiAirbnb,
    color: '#ff5a5f'
  },
  {
    id: 'samsung',
    name: 'Samsung',
    category: 'Technology',
    tags: ['samsung', 'galaxy', 'korea', 'phone'],
    aliases: ['samsung', 'galaxy'],
    icon: SiSamsung,
    color: '#1428a0'
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    category: 'Social',
    tags: ['snapchat', 'snap', 'ghost'],
    aliases: ['snapchat', 'snap'],
    icon: SiSnapchat,
    color: '#fffc00'
  },
  {
    id: 'playstation',
    name: 'PlayStation',
    category: 'Entertainment',
    tags: ['playstation', 'ps5', 'ps4', 'sony', 'gaming'],
    aliases: ['playstation', 'ps5', 'ps4'],
    icon: SiPlaystation,
    color: '#003791'
  },
  {
    id: 'xbox',
    name: 'Xbox',
    category: 'Entertainment',
    tags: ['xbox', 'microsoft', 'gaming', 'series x'],
    aliases: ['xbox'],
    icon: FaXbox,
    color: '#107c41'
  },
  {
    id: 'nintendo',
    name: 'Nintendo',
    category: 'Entertainment',
    tags: ['nintendo', 'switch', 'mario'],
    aliases: ['nintendo'],
    icon: FaGamepad,
    color: '#e60012'
  },
  {
    id: 'bmw',
    name: 'BMW',
    category: 'Automotive',
    tags: ['bmw', 'cars', 'motors'],
    aliases: ['bmw'],
    icon: SiBmw,
    color: '#0066b1'
  },
  {
    id: 'porsche',
    name: 'Porsche',
    category: 'Automotive',
    tags: ['porsche', 'sports car', '911'],
    aliases: ['porsche'],
    icon: SiPorsche,
    color: '#d5001c'
  },
  {
    id: 'ford',
    name: 'Ford',
    category: 'Automotive',
    tags: ['ford', 'mustang', 'trucks'],
    aliases: ['ford'],
    icon: SiFord,
    color: '#003478'
  },
  {
    id: 'toyota',
    name: 'Toyota',
    category: 'Automotive',
    tags: ['toyota', 'camry', 'prius'],
    aliases: ['toyota'],
    icon: SiToyota,
    color: '#eb0a1e'
  },
  {
    id: 'honda',
    name: 'Honda',
    category: 'Automotive',
    tags: ['honda', 'civic'],
    aliases: ['honda'],
    icon: SiHonda,
    color: '#e40521'
  },
  {
    id: 'audi',
    name: 'Audi',
    category: 'Automotive',
    tags: ['audi', 'rings'],
    aliases: ['audi'],
    icon: SiAudi,
    color: '#bb0a30'
  },
  {
    id: 'volkswagen',
    name: 'Volkswagen',
    category: 'Automotive',
    tags: ['volkswagen', 'vw'],
    aliases: ['volkswagen', 'vw'],
    icon: SiVolkswagen,
    color: '#001e50'
  },
  {
    id: 'cocacola',
    name: 'Coca-Cola',
    category: 'Lifestyle',
    tags: ['coca-cola', 'coke', 'soda'],
    aliases: ['coca-cola', 'cocacola', 'coca cola', 'coke'],
    icon: SiCocacola,
    color: '#f40009'
  },
  {
    id: 'mcdonalds',
    name: "McDonald's",
    category: 'Lifestyle',
    tags: ['mcdonalds', 'burgers', 'golden arches'],
    aliases: ["mcdonald's", 'mcdonalds', 'mcdonald'],
    icon: SiMcdonalds,
    color: '#ffc72c'
  },
  {
    id: 'starbucks',
    name: 'Starbucks',
    category: 'Lifestyle',
    tags: ['starbucks', 'coffee'],
    aliases: ['starbucks', 'coffee'],
    icon: SiStarbucks,
    color: '#006241'
  },
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    category: 'Finance',
    tags: ['bitcoin', 'btc', 'crypto'],
    aliases: ['bitcoin', 'btc'],
    icon: SiBitcoin,
    color: '#f7931a'
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    category: 'Finance',
    tags: ['ethereum', 'eth', 'crypto'],
    aliases: ['ethereum', 'eth'],
    icon: SiEthereum,
    color: '#627eea'
  },
  {
    id: 'solana',
    name: 'Solana',
    category: 'Finance',
    tags: ['solana', 'sol', 'crypto'],
    aliases: ['solana', 'sol'],
    icon: SiSolana,
    color: '#14f195'
  },
  {
    id: 'visa',
    name: 'Visa',
    category: 'Finance',
    tags: ['visa', 'card', 'payments'],
    aliases: ['visa'],
    icon: SiVisa,
    color: '#1a1f71'
  },
  {
    id: 'mastercard',
    name: 'Mastercard',
    category: 'Finance',
    tags: ['mastercard', 'card', 'payments'],
    aliases: ['mastercard'],
    icon: SiMastercard,
    color: '#eb001b'
  },
  {
    id: 'paypal',
    name: 'PayPal',
    category: 'Finance',
    tags: ['paypal', 'payments'],
    aliases: ['paypal', 'pay pal'],
    icon: SiPaypal,
    color: '#003087'
  },
  {
    id: 'roblox',
    name: 'Roblox',
    category: 'Entertainment',
    tags: ['roblox', 'game', 'metaverse'],
    aliases: ['roblox'],
    icon: SiRoblox,
    color: '#f4f4f1'
  },
  {
    id: 'linux',
    name: 'Linux',
    category: 'Technology',
    tags: ['linux', 'tux', 'kernel', 'os'],
    aliases: ['linux', 'tux'],
    icon: SiLinux,
    color: '#fcc624'
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    category: 'Productivity',
    tags: ['dropbox', 'cloud', 'files'],
    aliases: ['dropbox', 'drop box'],
    icon: SiDropbox,
    color: '#0061ff'
  },
  {
    id: 'zoom',
    name: 'Zoom',
    category: 'Productivity',
    tags: ['zoom', 'meetings', 'video call'],
    aliases: ['zoom'],
    icon: SiZoom,
    color: '#2d8cff'
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    category: 'Entertainment',
    tags: ['soundcloud', 'music', 'audio'],
    aliases: ['soundcloud', 'sound cloud'],
    icon: SiSoundcloud,
    color: '#ff5500'
  },
  {
    id: 'substack',
    name: 'Substack',
    category: 'Productivity',
    tags: ['substack', 'newsletter', 'publishing'],
    aliases: ['substack'],
    icon: SiSubstack,
    color: '#ff6719'
  },
  {
    id: 'medium',
    name: 'Medium',
    category: 'Productivity',
    tags: ['medium', 'blog', 'writing'],
    aliases: ['medium'],
    icon: SiMedium,
    color: '#f4f4f1'
  },
  {
    id: 'patreon',
    name: 'Patreon',
    category: 'Productivity',
    tags: ['patreon', 'creators', 'membership'],
    aliases: ['patreon'],
    icon: SiPatreon,
    color: '#ff424d'
  },
  {
    id: 'kickstarter',
    name: 'Kickstarter',
    category: 'Finance',
    tags: ['kickstarter', 'crowdfunding'],
    aliases: ['kickstarter'],
    icon: SiKickstarter,
    color: '#05ce78'
  },
  {
    id: 'unreal',
    name: 'Unreal Engine',
    category: 'Entertainment',
    tags: ['unreal engine', 'unreal', 'ue5', 'gaming', 'epic'],
    aliases: ['unreal engine', 'unreal', 'ue5'],
    icon: SiUnrealengine,
    color: '#f4f4f1'
  },
  {
    id: 'unity',
    name: 'Unity',
    category: 'Entertainment',
    tags: ['unity', 'game engine', '3d'],
    aliases: ['unity'],
    icon: SiUnity,
    color: '#f4f4f1'
  },
  {
    id: 'epicgames',
    name: 'Epic Games',
    category: 'Entertainment',
    tags: ['epic games', 'epic', 'fortnite'],
    aliases: ['epic games', 'epic'],
    icon: SiEpicgames,
    color: '#f4f4f1'
  },
  {
    id: 'spacex',
    name: 'SpaceX',
    category: 'Technology',
    tags: ['spacex', 'rockets', 'falcon', 'starship', 'elon'],
    aliases: ['spacex', 'space x'],
    icon: SiSpacex,
    color: '#f4f4f1'
  },
  {
    id: 'nasa',
    name: 'NASA',
    category: 'Technology',
    tags: ['nasa', 'space', 'apollo', 'artemis'],
    aliases: ['nasa'],
    icon: SiNasa,
    color: '#e03c31'
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    category: 'AI',
    tags: ['perplexity', 'ai', 'search', 'perplexity ai'],
    aliases: ['perplexity', 'perplexity ai'],
    icon: SiPerplexity,
    color: '#22b8cf'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    category: 'AI',
    tags: ['deepseek', 'ai', 'r1', 'v3', 'llm'],
    aliases: ['deepseek', 'deep seek', 'deepseek ai'],
    icon: SiDeepseek,
    color: '#4d6bfe'
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    category: 'AI',
    tags: ['hugging face', 'huggingface', 'hf', 'transformers'],
    aliases: ['hugging face', 'huggingface', 'hf'],
    icon: SiHuggingface,
    color: '#ffd21e'
  },
  {
    id: 'cursor',
    name: 'Cursor',
    category: 'AI',
    tags: ['cursor', 'ai code', 'cursor ai', 'editor'],
    aliases: ['cursor', 'cursor ai'],
    icon: SiCursor,
    color: '#f4f4f1'
  },
  {
    id: 'replit',
    name: 'Replit',
    category: 'Developer',
    tags: ['replit', 'code', 'ide'],
    aliases: ['replit'],
    icon: SiReplit,
    color: '#f26207'
  },
  {
    id: 'ollama',
    name: 'Ollama',
    category: 'AI',
    tags: ['ollama', 'local ai', 'llm'],
    aliases: ['ollama'],
    icon: SiOllama,
    color: '#f4f4f1'
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    category: 'AI',
    tags: ['mistral', 'mistral ai', 'le chat', 'codestral'],
    aliases: ['mistral', 'mistral ai'],
    icon: SiMistralai,
    color: '#ff7000'
  }
];

function formatBrandNameFromKey(key: string): string {
  let name = key.replace(/^Si/, '');
  name = name
    .replace(/dotjs$/, '.js')
    .replace(/dotcom$/, '.com')
    .replace(/dotorg$/, '.org')
    .replace(/dotnet$/, '.NET')
    .replace(/Cplusplus$/, 'C++')
    .replace(/Csharp$/, 'C#')
    .replace(/Fsharp$/, 'F#');

  name = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
  return name.trim();
}

function inferCategoryFromKey(key: string, name: string): string {
  const s = (key + ' ' + name).toLowerCase();
  if (/ai|gpt|gemini|claude|deepseek|neural|llm|copilot|openai|bot|anthropic/.test(s)) return 'AI';
  if (/dev|git|code|script|sql|db|data|api|cli|terminal|linux|rust|python|docker|k8s|cloud|engine|framework/.test(s)) return 'Developer';
  if (/game|play|nintendo|xbox|steam|rpg|arcade|craft/.test(s)) return 'Gaming';
  if (/coin|crypto|pay|bank|finance|money|wallet|trade|card|stock/.test(s)) return 'Finance';
  if (/social|chat|message|talk|meet|stream|video|feed|post/.test(s)) return 'Social';
  if (/car|auto|moto|vehicle|drive|aero|speed|flight/.test(s)) return 'Automotive';
  if (/shop|store|cart|market|retail|wear|shoe|food|drink|coffee/.test(s)) return 'Lifestyle';
  if (/design|draw|photo|art|vector|font|3d|cad|canvas/.test(s)) return 'Design';
  if (/task|note|wiki|doc|work|office|sheet|plan|track|desk|manage/.test(s)) return 'Productivity';
  if (/tv|music|movie|audio|song|radio|sound|theatre/.test(s)) return 'Entertainment';
  return 'Brands';
}

const buildCompleteIconLibrary = (): BrandIconDef[] => {
  const existingIds = new Set(TIER1_ICONS.map(i => i.id.toLowerCase().replace(/[^a-z0-9]/g, '')));
  const existingNames = new Set(TIER1_ICONS.map(i => i.name.toLowerCase().replace(/[^a-z0-9]/g, '')));

  const dynamicIcons: BrandIconDef[] = [];
  const allEntries = Object.entries(AllSimpleIcons);

  for (const [key, comp] of allEntries) {
    if (!key.startsWith('Si') || typeof comp !== 'function') continue;

    const rawId = key.slice(2).toLowerCase();
    const formattedName = formatBrandNameFromKey(key);
    const normalizedName = formattedName.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Avoid duplicating Tier 1 entries
    if (existingIds.has(rawId) || existingNames.has(normalizedName)) continue;

    const category = inferCategoryFromKey(key, formattedName);
    const aliases = [
      formattedName.toLowerCase(),
      rawId,
      rawId.replace(/[^a-z0-9]/g, ' ')
    ];

    dynamicIcons.push({
      id: `si-${rawId}`,
      name: formattedName,
      category,
      tags: [rawId, formattedName.toLowerCase(), category.toLowerCase()],
      aliases: Array.from(new Set(aliases.filter(Boolean))),
      icon: comp as React.ComponentType<any>,
      color: '#ffffff'
    });
  }

  return [...TIER1_ICONS, ...dynamicIcons];
};

export const ICON_LIBRARY: BrandIconDef[] = buildCompleteIconLibrary();

export const renderIconToSvgString = (IconComponent: React.ComponentType<any>, color = 'currentColor', size = 200): string => {
  try {
    return renderToStaticMarkup(React.createElement(IconComponent, { size, color }));
  } catch (err) {
    console.error('Error rendering icon to SVG markup:', err);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="${color}"/></svg>`;
  }
};

export const getBrandSvgDataUri = (IconComponent: React.ComponentType<any>, color = '#ffffff', size = 240): string => {
  const svg = renderIconToSvgString(IconComponent, color, size);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const createDynamicVectorEmblem = (titleOrQuery: string, color = '#38bdf8', size = 200): string => {
  const label = (titleOrQuery || 'ANIMERA').replace(/[^a-zA-Z0-9\s]/g, '').trim().toUpperCase();
  const words = label.split(/\s+/).filter(Boolean);
  const initials = words.length > 1 ? (words[0][0] + words[1][0]) : (words[0]?.slice(0, 2) || 'AI');
  const displayLabel = words.join(' ').slice(0, 14);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="emblemGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color}" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#090d16" stop-opacity="0.95"/>
      </linearGradient>
      <filter id="emblemShadow">
        <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="${color}" flood-opacity="0.45"/>
      </filter>
    </defs>
    <rect x="24" y="24" width="152" height="152" rx="38" fill="url(#emblemGlowGrad)" stroke="${color}" stroke-width="2.5" filter="url(#emblemShadow)"/>
    <circle cx="100" cy="95" r="46" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.75"/>
    <text x="100" y="104" font-family="system-ui, -apple-system, BlinkMacSystemFont, sans-serif" font-weight="900" font-size="34" fill="#ffffff" text-anchor="middle" dominant-baseline="central">${initials}</text>
    <text x="100" y="152" font-family="system-ui, -apple-system, BlinkMacSystemFont, sans-serif" font-weight="700" font-size="9" letter-spacing="2.5" fill="${color}" text-anchor="middle">${displayLabel}</text>
  </svg>`;
};

export const createDynamicVectorEmblemDataUri = (titleOrQuery: string, color = '#38bdf8', size = 200): string => {
  const svg = createDynamicVectorEmblem(titleOrQuery, color, size);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export interface FindLogoOptions {
  requireLogoIntent?: boolean;
}

/**
 * Checks if the user's prompt explicitly mentions or implies a logo / brand / icon request.
 * Prevents ordinary nouns, characters, or scenes (e.g., "a man standing in stage") from accidentally
 * triggering brand logos like the MAN Truck company.
 */
export const hasBrandOrLogoIntent = (query: string): boolean => {
  if (!query) return false;
  const q = query.toLowerCase();
  return /\b(logo|logos|logomark|brandmark|wordmark|icon|icons|brand|brands|badge|badges|emblem|emblems|symbol|symbols|insignia|vector logo|vector icon|app icon|favicon|watermark)\b/i.test(q);
};

// Generic prompt terms and meta words that must NEVER match as a brand name.
// E.g. "make a logo" or "create icon" must NOT trigger a random corporate icon.
const GENERIC_META_KEYWORDS = new Set([
  'logo', 'logos', 'icon', 'icons', 'brand', 'brands', 'badge', 'badges',
  'emblem', 'emblems', 'symbol', 'symbols', 'insignia', 'mark', 'marks',
  'logomark', 'brandmark', 'wordmark', 'vector', 'image', 'graphic', 'design',
  'animation', 'animate', 'make', 'create', 'generate', 'build', 'draw', 'app',
  'minimal', 'modern', 'cool', 'official', 'clean', 'tech', 'web', 'site', 'ui'
]);

// Common dictionary words and scene nouns that happen to share names with brand icons in SimpleIcons.
// These must NEVER match as a single token unless the user explicitly requested a logo/brand.
const AMBIGUOUS_WORDS = new Set([
  'man', 'men', 'woman', 'women', 'person', 'people', 'boy', 'girl', 'human',
  'target', 'next', 'box', 'boxes', 'card', 'cards', 'car', 'cars', 'cat', 'cats',
  'dog', 'dogs', 'bird', 'birds', 'fish', 'tree', 'trees', 'run', 'running', 'go',
  'going', 'art', 'band', 'game', 'gaming', 'play', 'star', 'stars', 'sun', 'moon',
  'steam', 'ring', 'rings', 'leaf', 'bolt', 'cup', 'camera', 'phone', 'clock',
  'watch', 'wave', 'wind', 'line', 'circle', 'square', 'shape', 'door', 'key',
  'lock', 'tag', 'shop', 'desk', 'chair', 'ball', 'stage', 'eye', 'eyes', 'hand',
  'foot', 'face', 'head', 'road', 'city', 'food', 'water', 'fire', 'air', 'earth',
  'space', 'dark', 'light', 'cloud', 'rain', 'snow', 'home', 'house', 'book',
  'pen', 'search', 'music', 'bell', 'fast', 'link', 'mail', 'note', 'paper',
  'plane', 'train', 'ship', 'boat', 'ticket', 'time', 'user', 'view', 'work',
  'world', 'cross', 'diamond', 'grid', 'heart', 'plus', 'minus', 'shield', 'spark'
]);

export const findLogoFromText = (
  query: string,
  options: FindLogoOptions = { requireLogoIntent: true }
): BrandIconDef | null => {
  if (!query) return null;
  const q = query.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (!q) return null;

  // Check if query is purely generic words without any specific brand name (e.g. "make a logo", "logo animation", "create brand logo")
  const meaningfulTokens = q.split(/\s+/).filter(t => !GENERIC_META_KEYWORDS.has(t) && !/^(the|and|for|with|a|an|of|in|to|on|at|by|this|that|it)$/i.test(t));
  if (meaningfulTokens.length === 0) {
    // Pure generic logo creation request -> let the AI draw/generate custom logo, do NOT pick a random corporate brand!
    return null;
  }

  const hasIntent = hasBrandOrLogoIntent(query);

  // By default, do NOT trigger any brand logo unless the prompt explicitly contains logo/icon/brand keywords.
  if (options.requireLogoIntent && !hasIntent) {
    return null;
  }

  // 1. Tier 1 priority exact alias search first (e.g. "chatgpt", "openai", "nike")
  for (const item of TIER1_ICONS) {
    for (const alias of item.aliases) {
      const aliasClean = alias.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if ((AMBIGUOUS_WORDS.has(aliasClean) || GENERIC_META_KEYWORDS.has(aliasClean)) && !hasIntent) continue;
      if (GENERIC_META_KEYWORDS.has(aliasClean)) continue;
      const regex = new RegExp(`(^|\\s)${aliasClean.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}(\\s|$)`, 'i');
      if (regex.test(q)) {
        return item;
      }
    }
  }

  // 2. Tier 1 token match with possessive ('s) removal
  const rawTokens = query.toLowerCase().split(/\s+/);
  for (const token of rawTokens) {
    const sanitized = token.replace(/'s$/i, '').replace(/[^a-z0-9]/g, '');
    if (!sanitized || sanitized.length < 2) continue;
    if (GENERIC_META_KEYWORDS.has(sanitized)) continue;
    if (AMBIGUOUS_WORDS.has(sanitized) && !hasIntent) continue;
    for (const item of TIER1_ICONS) {
      const idClean = item.id.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (idClean === sanitized || item.aliases.some(a => a.toLowerCase().replace(/[^a-z0-9]/g, '') === sanitized)) {
        return item;
      }
    }
  }

  // 3. Complete library exact word boundary match
  for (const item of ICON_LIBRARY) {
    for (const alias of item.aliases) {
      const aliasClean = alias.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (GENERIC_META_KEYWORDS.has(aliasClean)) continue;
      if (AMBIGUOUS_WORDS.has(aliasClean) && !hasIntent) continue;
      if (aliasClean.length >= 3) {
        const regex = new RegExp(`(^|\\s)${aliasClean.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}(\\s|$)`, 'i');
        if (regex.test(q)) {
          return item;
        }
      }
    }
  }

  // 4. Token match across complete library (min 3 characters, skipping noise words)
  for (const token of rawTokens) {
    const sanitized = token.replace(/'s$/i, '').replace(/[^a-z0-9]/g, '');
    if (!sanitized || sanitized.length < 3) continue;
    if (GENERIC_META_KEYWORDS.has(sanitized)) continue;
    if (AMBIGUOUS_WORDS.has(sanitized) && !hasIntent) continue;
    if (/^(the|and|for|with|make|create|this|that|animate|animation|look|logo|icon|followed|following)$/i.test(sanitized)) continue;
    for (const item of ICON_LIBRARY) {
      const idClean = item.id.replace(/^si-/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (idClean === sanitized || item.name.toLowerCase().replace(/[^a-z0-9]/g, '') === sanitized) {
        return item;
      }
    }
  }

  return null;
};

export interface ResolvedLogoItem {
  id: string;
  name: string;
  color: string;
  svgString: string;
  dataUri: string;
}

/**
 * Extracts and resolves one or multiple logos/icons/emblems mentioned in a prompt
 * (e.g. "show Google, Apple, and Microsoft logos inside USA" or "put Bluetooth, WiFi, and 5G logos inside India").
 */
export const findMultipleLogosFromText = (query: string, size = 64): ResolvedLogoItem[] => {
  if (!query) return [];
  const lower = query.toLowerCase();
  const results: ResolvedLogoItem[] = [];
  const seenIds = new Set<string>();

  // 1. Scan Tier 1 Icons in order of appearance in the prompt
  const matchedWithPos: Array<{ pos: number; item: BrandIconDef }> = [];
  for (const item of TIER1_ICONS) {
    let bestPos = Infinity;
    for (const alias of item.aliases) {
      const aliasClean = alias.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (!aliasClean || GENERIC_META_KEYWORDS.has(aliasClean) || AMBIGUOUS_WORDS.has(aliasClean)) continue;
      const regex = new RegExp(`(^|\\s|[,/&+])${aliasClean.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}(?=$|\\s|[,/&+.])`, 'i');
      const m = regex.exec(lower);
      if (m && m.index < bestPos) {
        bestPos = m.index;
      }
    }
    if (bestPos < Infinity) {
      matchedWithPos.push({ pos: bestPos, item });
    }
  }

  // 2. Scan ICON_LIBRARY for additional brands/tech icons (e.g. bluetooth, wifi, android, linux, bitcoin, etc.)
  const tokens = Array.from(lower.matchAll(/\b[a-z0-9+#.]{2,20}\b/g));
  for (const tokMatch of tokens) {
    const rawTok = tokMatch[0];
    const sanitized = rawTok.replace(/'s$/i, '').replace(/[^a-z0-9]/g, '');
    if (!sanitized || sanitized.length < 3) continue;
    if (GENERIC_META_KEYWORDS.has(sanitized) || AMBIGUOUS_WORDS.has(sanitized)) continue;
    if (/^(the|and|for|with|make|create|this|that|animate|animation|look|logo|logos|icon|icons|inside|within|into|boundary|border|country|state|map|highlight|highlighted|show|put|place|add|write|text|multiple|some|three|two|four|five|from|here|there|india|usa|japan|china|kerala|texas|california)$/i.test(sanitized)) {
      continue;
    }
    for (const item of ICON_LIBRARY) {
      const idClean = item.id.replace(/^si-/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const nameClean = item.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (idClean === sanitized || nameClean === sanitized) {
        matchedWithPos.push({ pos: tokMatch.index ?? 0, item });
        break;
      }
    }
  }

  matchedWithPos.sort((a, b) => a.pos - b.pos);

  for (const { item } of matchedWithPos) {
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    const color = item.color && item.color !== '#000000' ? item.color : '#38bdf8';
    const svgString = renderIconToSvgString(item.icon, color, size);
    const dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
    results.push({
      id: item.id,
      name: item.name,
      color,
      svgString,
      dataUri,
    });
  }

  // 3. Check for common non-SimpleIcon custom symbols/badges (e.g. "5G", "AI", "WiFi", "Bluetooth", "Army", "UN", "NATO", "ISRO")
  const customBadgeMatches = lower.matchAll(/\b(5g|4g|6g|wifi|wi-fi|bluetooth|isro|nato|un|who|eu|brics|ai)\b/gi);
  for (const cm of customBadgeMatches) {
    const label = cm[1].toUpperCase();
    const id = `custom-${label.toLowerCase()}`;
    if (seenIds.has(id) || results.some(r => r.name.toUpperCase() === label)) continue;
    seenIds.add(id);
    const svgString = createDynamicVectorEmblem(label, '#00f0ff', size);
    results.push({
      id,
      name: label,
      color: '#00f0ff',
      svgString,
      dataUri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`,
    });
  }

  // 4. If user asked for "multiple logos" or "logos inside" without naming specific brands, provide a clean trio of iconic tech/brand emblems
  if (results.length === 0 && /\b(multiple\s+logos?|these\s+multiple\s+logos?|logos?\s+inside|icons?\s+inside|put\s+logos?|show\s+logos?)\b/i.test(lower)) {
    const defaults = ['google', 'apple', 'chatgpt-openai'];
    for (const defId of defaults) {
      const found = TIER1_ICONS.find(i => i.id === defId);
      if (found) {
        const color = found.color || '#38bdf8';
        const svgString = renderIconToSvgString(found.icon, color, size);
        results.push({
          id: found.id,
          name: found.name,
          color,
          svgString,
          dataUri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`,
        });
      }
    }
  }

  return results.slice(0, 8);
};

