import type { TopicSlug } from './registry.ts'
import type { DirectoryLink } from './directory-links'

export type Topic = {
  slug: TopicSlug
  label: string
  description: string
  isDesignCore: boolean
  relatedLinks?: DirectoryLink[]
  supportingSkillPaths?: string[]
}

export const topicsBySlug = {
  accessibility: {
    slug: 'accessibility',
    label: 'Accessibility',
    description:
      'Accessible UI with WCAG checks, screen reader support, ARIA labels, and keyboard navigation.',
    isDesignCore: true,
  },
  motion: {
    slug: 'motion',
    label: 'Motion',
    description: 'CSS and web animations, scroll effects, and page transitions that feel natural.',
    isDesignCore: true,
  },
  systems: {
    slug: 'systems',
    label: 'Systems',
    description: 'Design systems, design tokens, and reusable component libraries that scale.',
    isDesignCore: true,
    relatedLinks: [
      {
        label: 'Design systems',
        href: '/design-systems',
        description:
          'Browse public design systems from product companies, component libraries, and government services.',
      },
      {
        label: 'Component libraries',
        href: '/components',
        description: 'Compare React libraries, primitives, shadcn components, and UI systems.',
      },
    ],
  },
  visual: {
    slug: 'visual',
    label: 'Visual',
    description: 'UI design, layout, visual hierarchy, and art direction for polished interfaces.',
    isDesignCore: true,
  },
  'web-design': {
    slug: 'web-design',
    label: 'Web design',
    description:
      'Website and landing page design, with page layouts that look designed, not generated.',
    isDesignCore: true,
  },
  interaction: {
    slug: 'interaction',
    label: 'Interaction',
    description: 'Micro-interactions, hover effects, forms, and user flows that feel intuitive.',
    isDesignCore: true,
  },
  performance: {
    slug: 'performance',
    label: 'Performance',
    description: 'Page speed, Core Web Vitals, small bundles, and faster rendering on the web.',
    isDesignCore: true,
  },
  craft: {
    slug: 'craft',
    label: 'Craft',
    description:
      'Spacing, shadows, alignment, and pixel-perfect details that make an interface feel finished.',
    isDesignCore: true,
  },
  taste: {
    slug: 'taste',
    label: 'Taste',
    description:
      'Design taste and clear aesthetic direction for distinctive UI that avoids generic AI slop.',
    isDesignCore: true,
  },
  typography: {
    slug: 'typography',
    label: 'Typography',
    description: 'Font pairing, type scales, line height, and readable text on any screen.',
    isDesignCore: true,
  },
  color: {
    slug: 'color',
    label: 'Color',
    description: 'Color palettes, accessible contrast, dark mode, and theming for consistent UI.',
    isDesignCore: true,
  },
  illustrations: {
    slug: 'illustrations',
    label: 'Illustrations',
    description:
      'Hand-authored SVG spot illustrations, isometric figures, mascots, and line art for UI.',
    isDesignCore: true,
  },
  '3d': {
    slug: '3d',
    label: '3D',
    description:
      '3D websites, WebGL and WebGPU effects, shaders, and particles for immersive pages.',
    isDesignCore: true,
  },
  architecture: {
    slug: 'architecture',
    label: 'Architecture',
    description:
      'Project structure, routing, state management, and frontend code that scales with your app.',
    isDesignCore: true,
  },
  testing: {
    slug: 'testing',
    label: 'Testing',
    description: 'Playwright and end-to-end tests, UI reviews, and quality audits before you ship.',
    isDesignCore: true,
  },
  debugging: {
    slug: 'debugging',
    label: 'Debugging',
    description: 'Chrome DevTools, console errors, layout bugs, and fixes for broken UI.',
    isDesignCore: true,
  },
  'code-quality': {
    slug: 'code-quality',
    label: 'Code quality',
    description: 'Code reviews, refactoring, and reducing technical debt in frontend code.',
    isDesignCore: true,
  },
  tooling: {
    slug: 'tooling',
    label: 'Tooling',
    description: 'Build tools, CLIs, Vite setups, and browser automation for frontend projects.',
    isDesignCore: true,
  },
  video: {
    slug: 'video',
    label: 'Video',
    description: 'Product demos, explainer videos, captions, and HTML slide decks made with code.',
    isDesignCore: true,
  },
  react: {
    slug: 'react',
    label: 'React',
    description: 'Components, hooks, state, and rendering performance for web apps.',
    isDesignCore: false,
  },
  nextjs: {
    slug: 'nextjs',
    label: 'Next.js',
    description: 'App Router patterns, caching, and page transitions in production apps.',
    isDesignCore: false,
  },
  nuxt: {
    slug: 'nuxt',
    label: 'Nuxt',
    description:
      'Build full-stack Vue apps with server-side rendering and simple file-based routing.',
    isDesignCore: false,
  },
  vue: {
    slug: 'vue',
    label: 'Vue',
    description:
      'Components, composables, reactivity, and Pinia state management for growing apps.',
    isDesignCore: false,
  },
  'react-native': {
    slug: 'react-native',
    label: 'React Native',
    description:
      'Native mobile UI, smooth animations, gestures, and performance for iOS and Android.',
    isDesignCore: false,
  },
  expo: {
    slug: 'expo',
    label: 'Expo',
    description:
      'Expo Router navigation, polished native UI, animations, and app builds for iOS and Android.',
    isDesignCore: false,
  },
  threejs: {
    slug: 'threejs',
    label: 'Three.js',
    description: 'Scene setup, lighting, materials, 3D models, and React Three Fiber for the web.',
    isDesignCore: false,
  },
  remotion: {
    slug: 'remotion',
    label: 'Remotion',
    description: 'Create product launch videos in React, with animation, captions, and rendering.',
    isDesignCore: false,
  },
  swiftui: {
    slug: 'swiftui',
    label: 'SwiftUI',
    description:
      'Native iOS app views, Liquid Glass design, Figma-to-code handoff, and performance tuning.',
    isDesignCore: false,
  },
  css: {
    slug: 'css',
    label: 'CSS',
    description:
      'Design skills for CSS: modern native CSS features, Tailwind CSS and UnoCSS, design tokens in custom properties, and visual effects like masks and gradient borders.',
    isDesignCore: false,
  },
  frameworks: {
    slug: 'frameworks',
    label: 'Other frameworks',
    description:
      'Design skills for UI frameworks without their own topic, such as Svelte, Solid, and Angular.',
    isDesignCore: false,
  },
  'shadcn-ui-development': {
    slug: 'shadcn-ui-development',
    label: 'shadcn/ui',
    description:
      'Add and customize components, theme them with Tailwind CSS, and migrate from Radix to Base UI.',
    isDesignCore: false,
    supportingSkillPaths: [
      'millionco/tailwind-token-consolidation',
      'emilkowalski/ask-sonner',
      'ibelick/baseline-ui',
      'prototyperai/build-primitive',
    ],
    relatedLinks: [
      {
        label: 'shadcn components',
        href: '/components/shadcn',
        description:
          'Find component libraries and copy-paste building blocks for shadcn/ui projects.',
      },
      {
        label: 'Design system guidelines',
        href: '/collections/design-system-guidelines',
        description:
          'Explore skills for documenting tokens, components, and reusable interface patterns.',
      },
    ],
  },
} satisfies Record<TopicSlug, Topic>

export const topics: Topic[] = Object.values(topicsBySlug)

export const topicBySlug = new Map(topics.map((topic) => [topic.slug, topic]))

export const primaryDesignTopicSlugs: TopicSlug[] = [
  'accessibility',
  'motion',
  'systems',
  'visual',
  'web-design',
  'interaction',
  'performance',
  'craft',
  'taste',
]
