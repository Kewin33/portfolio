/** Names of the files in public/tech, where the file name alone does not read well. */
const LABELS: Record<string, string> = {
  next: 'Next.js',
  nextdotjs: 'Next.js',
  nodejs: 'Node.js',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  numpy: 'NumPy',
  pytorch: 'PyTorch',
  github: 'GitHub',
  gitlab: 'GitLab',
  esp32: 'ESP32',
  csharp: 'C#',
  cplusplus: 'C++',
  raspberrypi: 'Raspberry Pi',
  googledrive: 'Google Drive',
  googlecolab: 'Google Colab',
  threedotjs: 'three.js',
  tailwindcss: 'Tailwind CSS',
  fastapi: 'FastAPI',
  webgpu: 'WebGPU',
  postgresql: 'PostgreSQL',
  maplibre: 'MapLibre',
  openstreetmap: 'OpenStreetMap',
  ffmpeg: 'ffmpeg',
  huggingface: 'Hugging Face',
  mistralai: 'Mistral AI',
  nvidia: 'NVIDIA',
  pytest: 'pytest',
  ros: 'ROS',
  opencv: 'OpenCV',
  irobot: 'iRobot',
  modelcontextprotocol: 'MCP',
  jsonwebtokens: 'JWT',
  openapiinitiative: 'OpenAPI',
};

/** Tools stored by name that have a logo in public/tech. A version behind the name does not matter. */
const LOGOS: Record<string, string> = {
  React: 'react',
  'three.js': 'threedotjs',
  'Tailwind CSS': 'tailwindcss',
  FastAPI: 'fastapi',
  'Turso (libSQL)': 'turso',
  Qwen: 'qwen',
  WebGPU: 'webgpu',
  'Firebase Auth': 'firebase',
  Vercel: 'vercel',
  Render: 'render',
  PostgreSQL: 'postgresql',
  MapLibre: 'maplibre',
  OpenStreetMap: 'openstreetmap',
  ffmpeg: 'ffmpeg',
  Docker: 'docker',
  Caddy: 'caddy',
  NumPy: 'numpy',
  'Hugging Face': 'huggingface',
  Llama: 'meta',
  Ministral: 'mistralai',
  Rust: 'rust',
  CUDA: 'nvidia',
  'NVIDIA Jetson': 'nvidia',
  pytest: 'pytest',
  'ROS 2 Humble': 'ros',
  OpenCV: 'opencv',
  'iRobot Create': 'irobot',
  RealSense: 'intel',
  MCP: 'modelcontextprotocol',
  Arduino: 'arduino',
  Prisma: 'prisma',
  Supabase: 'supabase',
  'JWT / JWE': 'jsonwebtokens',
  Zod: 'zod',
  OpenAPI: 'openapiinitiative',
};

/** Tools with a path are files, all others are simply their name. */
export const isLogo = (skill: string) => skill.startsWith('/');

/** The picture of a tool, or nothing if it has none. */
export function techLogo(skill: string) {
  if (skill === '/next.svg') return '/tech/nextdotjs.svg'; // the other file is a word, too wide for an icon
  if (isLogo(skill)) return skill;
  const file = LOGOS[skill] ?? LOGOS[skill.replace(/ [\d.]+$/, '')];
  return file && `/tech/${file}.svg`;
}

export function techLabel(skill: string) {
  if (!isLogo(skill)) return skill;
  const name = skill.split('/').pop()?.split('.')[0]?.toLowerCase() || 'skill';
  return LABELS[name] || name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
}

/** In dark mode black logos turn white and dark coloured ones get brighter. */
export function techTone(src: string) {
  if (/next|github|esp32|threedotjs|vercel|render|rust|modelcontext|jsonwebtokens|\/ros|prisma/.test(src)) return 'dark:brightness-0 dark:invert';
  return /webgpu|cplusplus|ffmpeg|qwen|opencv|intel|maplibre|arduino|postgresql|firebase/.test(src) ? 'dark:brightness-150' : '';
}
