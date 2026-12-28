const WORD_CASING: Record<string, string> = {
  '2d': '2D',
  '3d': '3D',
  '3dicon': '3D Icon',
  '60fps': '60fps',
  adhd: 'ADHD',
  ai: 'AI',
  api: 'API',
  arpg: 'ARPG',
  ascii: 'ASCII',
  cc: 'CC',
  cli: 'CLI',
  cobejs: 'Cobe.js',
  css: 'CSS',
  daisyui: 'daisyUI',
  devtools: 'DevTools',
  dom: 'DOM',
  dxe: 'DXE',
  elevenlabs: 'ElevenLabs',
  eli5: 'ELI5',
  figjam: 'FigJam',
  fps: 'FPS',
  gc: 'GC',
  gh: 'GH',
  github: 'GitHub',
  gl: 'GL',
  glsl: 'GLSL',
  gpt: 'GPT',
  gsap: 'GSAP',
  hig: 'HIG',
  html: 'HTML',
  ios: 'iOS',
  javascript: 'JavaScript',
  js: 'JS',
  json: 'JSON',
  jsx: 'JSX',
  llm: 'LLM',
  macos: 'macOS',
  matterjs: 'Matter.js',
  mcp: 'MCP',
  md: 'MD',
  nextjs: 'Next.js',
  nodejs: 'Node.js',
  oklch: 'OKLCH',
  openai: 'OpenAI',
  pdf: 'PDF',
  pnpm: 'pnpm',
  pr: 'PR',
  prd: 'PRD',
  rpi: 'RPI',
  saas: 'SaaS',
  scrolltrigger: 'ScrollTrigger',
  seo: 'SEO',
  shadcn: 'shadcn',
  shiftnudge: 'Shift Nudge',
  svg: 'SVG',
  swiftui: 'SwiftUI',
  tailwindcss: 'Tailwind CSS',
  tdd: 'TDD',
  threejs: 'Three.js',
  ts: 'TS',
  tsdown: 'tsdown',
  tsx: 'TSX',
  tts: 'TTS',
  typescript: 'TypeScript',
  ui: 'UI',
  unocss: 'UnoCSS',
  ux: 'UX',
  vantajs: 'Vanta.js',
  vfx: 'VFX',
  vitepress: 'VitePress',
  vueuse: 'VueUse',
  wcag: 'WCAG',
  webgl: 'WebGL',
  webgpu: 'WebGPU',
}

const MD_FILES = new Set(['design', 'claude', 'skill', 'agents', 'readme'])

const MINOR_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'by',
  'for',
  'from',
  'in',
  'of',
  'on',
  'or',
  'the',
  'to',
  'with',
])

export function formatSkillName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed || /[A-Z]/.test(trimmed)) return trimmed

  const parts = trimmed.split(/[-_\s]+/).filter(Boolean)
  const words: string[] = []
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]
    if (parts[i + 1] === 'md' && MD_FILES.has(part)) {
      words.push(`${part.toUpperCase()}.md`)
      i++
      continue
    }
    if (part in WORD_CASING) {
      words.push(WORD_CASING[part])
    } else if (/^v\d+$/.test(part)) {
      words.push(part)
    } else if (i > 0 && i < parts.length - 1 && MINOR_WORDS.has(part)) {
      words.push(part)
    } else {
      words.push(part[0].toUpperCase() + part.slice(1))
    }
  }
  return words.join(' ')
}

export function getSkillHeading(name: string): string {
  const display = formatSkillName(name)
  if (!display) return 'Skill'
  return /\bskills?$/i.test(display) ? display : `${display} Skill`
}

export function formatAuthorName(author: string): string {
  const trimmed = author.trim()
  if (!trimmed) return ''
  return trimmed[0].toUpperCase() + trimmed.slice(1)
}

export function getSkillTitle(name: string, author: string): string {
  const heading = getSkillHeading(name)
  const formattedAuthor = formatAuthorName(author)
  return formattedAuthor ? `${heading} - ${formattedAuthor}` : heading
}
