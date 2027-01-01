/**
 * How a site serves its guide. Most answer any request with Markdown; a few only do so when asked
 * for it (`accept`), and some turn curl's own user agent away (`user-agent`).
 */
type Serving = 'accept' | 'user-agent'

export type BrandGuide = {
  slug: string
  brand: string
  /** GitHub organization, for the logo. Left out when the brand has none; it needs a `logo` then. */
  github?: string
  /** Logo to use when the organization's is another brand's, or too detailed for a small circle. */
  logo?: string
  /** One line for lists. */
  description: string
  /** Short list of what's in the guide, for the page title. */
  covers: string
  /** What the guide holds, in Deft's words. Also the page's search description. */
  summary: string
  /** The page a person opens. */
  href: string
  /** The Markdown itself, when `href` is a page around it (GitHub). */
  rawUrl?: string
  serving?: Serving
}

/** Name of the saved guide. It carries the brand, so it never overwrites a project's own `DESIGN.md`. */
export const savedAs = (guide: Pick<BrandGuide, 'slug'>) =>
  getBrandGuideGroup(guide).kind === 'design-md'
    ? `${guide.slug}-design.md`
    : `${guide.slug}-brand-guidelines.md`

export type BrandGuideGroup = {
  /** A whole design system to learn from, or rules for using a brand's name and logo. */
  kind: 'design-md' | 'guidelines'
  /** What to tell an agent once the guide is saved. */
  prompt: (guide: BrandGuide) => string
  /** Said under the ways to use it, when there's something to watch out for. */
  caution?: (guide: BrandGuide) => string
  guides: BrandGuide[]
}

/** Learn from a guide without ending up with a copy of the brand. */
export const referencePrompt = (guide: Pick<BrandGuide, 'slug'>) =>
  `Read ${savedAs(guide)} as a reference, then help me write a DESIGN.md for my app. Ask about my colors, type and tone first.`

/**
 * Brand guides written and published by the brands themselves. Guides that others have recreated
 * from a brand's website don't belong here.
 */
export const brandGuideGroups: BrandGuideGroup[] = [
  {
    kind: 'design-md',
    prompt: referencePrompt,
    caution: ({ brand }) =>
      `Use it as a model for your own. If your agent follows it to the letter, your app will look like ${brand}.`,
    guides: [
      {
        slug: 'ant-design',
        brand: 'Ant Design',
        github: 'ant-design',
        description: 'Enterprise console tokens, density, and one primary action per screen.',
        covers: 'tokens and components',
        summary:
          'Ant Design’s official design.md for enterprise consoles. Seed tokens, 14px type, a 4px grid, components, and one primary action per screen.',
        href: 'https://ant.design/design.md',
      },
      {
        slug: 'assistant-ui',
        brand: 'assistant-ui',
        github: 'assistant-ui',
        description: 'Every surface is a printed page: shape, ink, voice, line and motion.',
        covers: 'shape, ink and type',
        summary:
          'assistant-ui’s official design.md. Pages stay square, rounding follows what you press, and a live accent appears only when something is live.',
        href: 'https://www.assistant-ui.com/design.md',
      },
      {
        slug: 'atlassian',
        brand: 'Atlassian',
        github: 'atlassian',
        description: 'The system behind Jira and Bitbucket: color roles, type, layout and voice.',
        covers: 'color, type and layout rules',
        summary:
          'Atlassian’s official DESIGN.md, the system behind Jira and Bitbucket. It covers color roles, type scales, elevation, components, motion and voice.',
        href: 'https://atlassian.design/DESIGN.md',
      },
      {
        slug: 'axiom',
        brand: 'Axiom',
        github: 'axiomhq',
        description: 'A dense, dark docs site where one accent marks what you can act on.',
        covers: 'docs color and type',
        summary:
          'Axiom’s official DESIGN.md for its docs. Graphite layers, a scarce orange signal, a fixed reading column, tight corners, and shadows only on what floats.',
        href: 'https://github.com/axiomhq/docs/blob/main/DESIGN.md',
        rawUrl: 'https://raw.githubusercontent.com/axiomhq/docs/main/DESIGN.md',
      },
      {
        slug: 'clerk',
        brand: 'Clerk',
        github: 'clerk',
        description: 'Marketing tokens, type, motion, components and specific voice rules.',
        covers: 'color, type and motion',
        summary:
          'Clerk’s official design.md for its marketing site. Color, type, spacing, layered shadows, motion, components, auth appearance and voice rules.',
        href: 'https://clerk.com/design.md',
      },
      {
        slug: 'composio',
        brand: 'Composio',
        github: 'ComposioHQ',
        description: 'One identity on two surfaces: light for consumers, dark for developers.',
        covers: 'brand guidelines and colors',
        summary:
          'Composio’s official brand guidelines. One blue accent, two typefaces and two surfaces, light for consumers and dark for developers, plus logo and voice.',
        href: 'https://brand.composio.dev/guidelines.md',
      },
      {
        slug: 'default',
        brand: 'Default',
        logo: '/brands/default.svg',
        description: 'Dark marketing site where opacity, not color, sets the hierarchy.',
        covers: 'color, glass and motion',
        summary:
          'Default’s official design.md for its marketing site. White text at four opacities, a fixed blur scale for glass, section spacing, motion and voice rules.',
        href: 'https://www.default.com/design.md',
      },
      {
        slug: 'firecrawl',
        brand: 'Firecrawl',
        github: 'firecrawl',
        description: 'Light and dark tokens, one accent, type, motion and voice.',
        covers: 'tokens, type and voice',
        summary:
          'Firecrawl’s official design.md. Semantic light and dark tokens, one brand accent, type roles, spacing, components, motion and copy rules.',
        href: 'https://www.firecrawl.dev/design.md',
      },
      {
        slug: 'harness',
        brand: 'Harness',
        github: 'harness',
        description: 'Tokens and components for dense, multi-theme product screens.',
        covers: 'tokens and components',
        summary:
          'The official DESIGN.md for Canary, the Harness design system. Two-layer color tokens, type roles, borders before shadows, and rules for dense product UI.',
        href: 'https://github.com/harness/canary/blob/main/DESIGN.md',
        rawUrl: 'https://raw.githubusercontent.com/harness/canary/main/DESIGN.md',
      },
      {
        slug: 'infisical',
        brand: 'Infisical',
        github: 'Infisical',
        description: 'Sharp corners, hairlines, one accent, and habits to reject.',
        covers: 'tokens, type and voice',
        summary:
          'Infisical’s official design.md. Binary surfaces, hairlines, sharp corners, two type families, one accent, and habits that look generated to reject.',
        href: 'https://infisical.com/design.md',
      },
      {
        slug: 'langchain-macaw',
        brand: 'LangChain Macaw',
        github: 'langchain-ai',
        description: 'Component library rules, from chat and tables to tokens and spacing.',
        covers: 'chat and UI rules',
        summary:
          'The official DESIGN.md for Macaw, LangChain’s component library. It has rules for chat, data tables, tabs and popovers, plus tokens, icons and spacing.',
        href: 'https://github.com/langchain-ai/macaw-design-system/blob/main/packages/components/docs/DESIGN.md',
        rawUrl:
          'https://raw.githubusercontent.com/langchain-ai/macaw-design-system/main/packages/components/docs/DESIGN.md',
      },
      {
        slug: 'liveblocks',
        brand: 'Liveblocks',
        github: 'liveblocks',
        description: 'Agent rules: priority order, four passes, hard rejects and a ship check.',
        covers: 'tokens, copy and checks',
        summary:
          'Liveblocks’ official design.md for product UI. Priority order, four work passes, semantic tokens, hard rejects, copy rules and a checklist before you ship.',
        href: 'https://liveblocks.io/design.md',
      },
      {
        slug: 'mastra',
        brand: 'Mastra',
        github: 'mastra-ai',
        description: 'Near-black product UI where the accent shows state, not chrome.',
        covers: 'tokens, type and layout',
        summary:
          'Mastra’s official DESIGN.md. Dark product surfaces, type roles, components, layout rules, and an accent reserved for state, focus and positive feedback.',
        href: 'https://mastra.ai/design.md',
      },
      {
        slug: 'mintlify',
        brand: 'Mintlify',
        github: 'mintlify',
        description: 'Marketing site tokens, components, motion and brand voice.',
        covers: 'tokens, motion and voice',
        summary:
          'Mintlify’s official design.md for its marketing site: light and dark color tokens, type roles, motion, components, charts and the voice it writes in.',
        href: 'https://www.mintlify.com/design.md',
      },
      {
        slug: 'mixpanel',
        brand: 'Mixpanel',
        github: 'mixpanel',
        description: 'Full brand guide written as an agent skill, voice included.',
        covers: 'brand guidelines and voice',
        summary:
          'Mixpanel’s official brand guidelines, written as an agent skill. Color, type, grid and logo rules, plus the words it bans and the terms it prefers.',
        href: 'https://brand.mixpanel.com/skill.md',
      },
      {
        slug: 'morphic',
        brand: 'Morphic',
        logo: 'https://morphic.com/apple-touch-icon.png',
        description: 'Dark studio UI where media stays louder than the chrome.',
        covers: 'tokens and components',
        summary:
          'Morphic’s official DESIGN.md. Dark gray surfaces, one blue action, small type, translucent layers, and media kept louder than the chrome around it.',
        href: 'https://morphic.com/DESIGN.md',
      },
      {
        slug: 'neon',
        brand: 'Neon',
        github: 'neondatabase',
        description: 'How to match neon.com: colors, type, logo files and UI style.',
        covers: 'colors, logo and UI style',
        summary:
          'Neon’s official design.md for partners and integrations. Green accents on black, pill buttons with square panels, type, logo files and clear space.',
        href: 'https://neon.com/design.md',
      },
      {
        slug: 'nuxt',
        brand: 'Nuxt',
        github: 'nuxt',
        description: 'How to build an official Nuxt page, with a review checklist.',
        covers: 'colors, fonts and logos',
        summary:
          'The official DESIGN.md for Nuxt pages. Green is the only accent, headings use Outfit, and there are logo downloads and a checklist to run before shipping.',
        href: 'https://nuxt.com/design.md',
      },
      {
        slug: 'nvidia-elements',
        brand: 'NVIDIA Elements',
        github: 'NVIDIA',
        logo: '/brands/nvidia.svg',
        description: 'The design language for NVIDIA Elements interfaces.',
        covers: 'tokens and rules',
        summary:
          'The official DESIGN.md for NVIDIA Elements, a web component system for AI, robotics and vehicle tools. Color tokens, type, layout and component rules.',
        href: 'https://github.com/NVIDIA/elements/blob/main/DESIGN.md',
        rawUrl: 'https://raw.githubusercontent.com/NVIDIA/elements/main/DESIGN.md',
      },
      {
        slug: 'openstatus',
        brand: 'openstatus',
        github: 'openstatusHQ',
        description: 'Quiet hierarchy, hairlines, worst cases and checking by eye.',
        covers: 'hierarchy, type and checks',
        summary:
          'openstatus’s official DESIGN.md. One loud level per page, hairline chrome, type, color, worst-case content, and a check that someone looks at the screen.',
        href: 'https://github.com/openstatusHQ/openstatus/blob/main/docs/DESIGN.md',
        rawUrl: 'https://raw.githubusercontent.com/openstatusHQ/openstatus/main/docs/DESIGN.md',
      },
      {
        slug: 'oxide',
        brand: 'Oxide',
        github: 'oxidecomputer',
        description: 'Dark-first tokens, visible grids, ASCII art and tight geometry.',
        covers: 'tokens, type and ASCII',
        summary:
          'Oxide’s official design.md. Dark-first OKLCH tokens, semantic color roles, type, ASCII texture, layout, motion and rules for rationing the accent.',
        href: 'https://github.com/oxidecomputer/design-system/blob/master/design.md',
        rawUrl: 'https://raw.githubusercontent.com/oxidecomputer/design-system/master/design.md',
      },
      {
        slug: 'prisma',
        brand: 'Prisma',
        github: 'prisma',
        description: 'Type, color scales, spacing, buttons and badges.',
        covers: 'brand guidelines and type',
        summary:
          'Prisma’s official brand guidelines: Sora and Inter type scales, brand color scales, spacing, corner radius, icons, buttons, badges and logos to download.',
        href: 'https://www.prisma.io/brand.md',
        serving: 'user-agent',
      },
      {
        slug: 'resend',
        brand: 'Resend',
        github: 'resend',
        description: 'A short brand system: color, type, logo, gradients and textures.',
        covers: 'colors, type and textures',
        summary:
          'Resend’s official design.md. Core and semantic colors, type rules, logo spacing and minimum size, the cube element, gradients and background textures.',
        href: 'https://resend.com/design.md',
      },
      {
        slug: 'revenuecat',
        brand: 'RevenueCat',
        github: 'RevenueCat',
        description: 'Marketing pages with pill buttons, earned cards and honest proof.',
        covers: 'pages, type and checks',
        summary:
          'RevenueCat’s official design.md. How to plan a page, set type and color, earn cards, keep charts honest, and reject generated-looking habits.',
        href: 'https://www.revenuecat.com/design.md',
      },
      {
        slug: 'scale',
        brand: 'Scale',
        github: 'scaleapi',
        description: 'Flat marketing pages with cream surfaces and filled icons.',
        covers: 'layout, type and icons',
        summary:
          'Scale’s official design.md for its website. Cream canvas, flat surfaces, a simple spacing rhythm, filled icons, and no shadows or glow.',
        href: 'https://scale.com/design.md',
      },
      {
        slug: 'trigger',
        brand: 'Trigger.dev',
        github: 'triggerdotdev',
        description: 'Dark pages with logo files, a short palette and three typefaces.',
        covers: 'logo, color and type',
        summary:
          'Trigger.dev’s official design.md. Logo files for light and dark, a dark palette, heading and body fonts, and a fixed content width.',
        href: 'https://trigger.dev/design.md',
      },
      {
        slug: 'twenty',
        brand: 'Twenty',
        github: 'twentyhq',
        description: 'Dense, keyboard-first CRM rules, with reasons behind each one.',
        covers: 'dense CRM UI rules',
        summary:
          'Twenty’s official DESIGN.md for its CRM. Dense 13px UI, a 4px grid, keyboard commands, reuse of sibling screens, copy rules and what not to invent.',
        href: 'https://github.com/twentyhq/twenty/blob/main/DESIGN.md',
        rawUrl: 'https://raw.githubusercontent.com/twentyhq/twenty/main/DESIGN.md',
      },
      {
        slug: 'vercel',
        brand: 'Vercel',
        github: 'vercel',
        description: 'Reports, launch pages, slide decks and social cards in the Vercel style.',
        covers: 'pages, decks and reports',
        summary:
          'Vercel’s official DESIGN.md for reports, launch pages, slide decks and social cards. It says how to plan each one and which AI-looking habits to drop.',
        href: 'https://vercel.com/design.md',
      },
      {
        slug: 'voltagent',
        brand: 'VoltAgent',
        github: 'VoltAgent',
        description: 'Square cells, hairlines, black panels and one volt green.',
        covers: 'colors, type and components',
        summary:
          'VoltAgent’s official DESIGN.md. Square cells, hairlines, black panels and one green accent, with specs for buttons, navigation, pricing pages and docs.',
        href: 'https://github.com/VoltAgent/voltagent/blob/main/DESIGN.md',
        rawUrl: 'https://raw.githubusercontent.com/VoltAgent/voltagent/main/DESIGN.md',
      },
    ],
  },
  {
    kind: 'guidelines',
    prompt: (guide) => `Follow ${savedAs(guide)} wherever the ${guide.brand} name or logo appears.`,
    guides: [
      {
        slug: 'asana',
        brand: 'Asana',
        github: 'Asana',
        description: 'Logo lockups, clear space, color rules and partner pairing.',
        covers: 'logo, color and partners',
        summary:
          'Asana’s official brand guidelines. Horizontal and vertical lockups, clear space, approved colors, logo don’ts, and how to pair with a partner.',
        href: 'https://asana.com/brand.md',
      },
      {
        slug: 'browserbase',
        brand: 'Browserbase',
        github: 'browserbase',
        description: 'Logo, symbol, wordmark, colors, type and what not to do.',
        covers: 'logo, colors and type',
        summary:
          'Browserbase’s official brand guidelines. Full logo, symbol and wordmark, approved colors, type, and the lockups and recolors to avoid.',
        href: 'https://www.browserbase.com/brand',
        serving: 'accept',
      },
      {
        slug: 'cal',
        brand: 'Cal.com',
        github: 'calcom',
        logo: 'https://cal.com/apple-touch-icon.png',
        description: 'Brand kit download and an index of its UI components.',
        covers: 'brand kit and icons',
        summary:
          'Cal.com’s official brand guidelines: a brand kit to download, the Lucide icons it uses and a list of its coss.com UI components with what each one does.',
        href: 'https://cal.com/brand.md',
      },
      {
        slug: 'convex',
        brand: 'Convex',
        github: 'convex',
        description: 'Logo, symbol construction, brand colors and don’ts.',
        covers: 'logo, symbol and colors',
        summary:
          'Convex’s official brand guidelines. Logo downloads, how the symbol is built, the three brand colors, and the changes the logo must not get.',
        href: 'https://www.convex.dev/brand',
        serving: 'accept',
      },
      {
        slug: 'elevenlabs',
        brand: 'ElevenLabs',
        github: 'elevenlabs',
        description: 'Logo, symbol, clearance and what to avoid.',
        covers: 'logo and what to avoid',
        summary:
          'ElevenLabs’ official brand guidelines and press kit. Logo downloads, the 11 symbol, how much clear space to leave, what to avoid and a logo per product.',
        href: 'https://elevenlabs.io/brand',
        serving: 'accept',
      },
      {
        slug: 'flora',
        brand: 'FLORA',
        github: 'florafauna-ai',
        description: 'How to write the name, size the logo and leave clear space.',
        covers: 'name, logo and spacing',
        summary:
          'FLORA’s official brand guidelines. The name in all caps, minimum sizes, clear space, lockup rules, and how to place partner logos beside it.',
        href: 'https://flora.ai/brand.md',
      },
      {
        slug: 'framer',
        brand: 'Framer',
        github: 'framer',
        description: 'Trademark rules, product shots and logo pairing.',
        covers: 'logo, colors and press',
        summary:
          'Framer’s official brand and trademark guidelines. Logo and app icon, the two brand blues, product shots for press and how to pair its logo with yours.',
        href: 'https://www.framer.com/brand',
        serving: 'accept',
      },
      {
        slug: 'hashnode',
        brand: 'Hashnode',
        github: 'Hashnode',
        description: 'Graphite palette, logo files and why the accents stay rare.',
        covers: 'logo, colors and type',
        summary:
          'Hashnode’s official brand guide. Graphite neutrals, a monochrome primary, rare accent colors, logo files, and dark mode designed first.',
        href: 'https://hashnode.com/brand.md',
      },
      {
        slug: 'linear',
        brand: 'Linear',
        github: 'linear',
        description: 'Naming, wordmark, logo and icon usage.',
        covers: 'name, wordmark and icon',
        summary:
          'Linear’s official brand guidelines: how to write the name, when to use the wordmark, the logo or the icon, and a download with every brand asset.',
        href: 'https://linear.app/brand.md',
      },
      {
        slug: 'modal',
        brand: 'Modal',
        github: 'modal-labs',
        description: 'Logo lockups, three brand colors and press photography.',
        covers: 'logo, colors and photos',
        summary:
          'Modal’s official brand kit. Lockup and mark for light and dark, three brand colors, a download, and founder photos for press use.',
        href: 'https://modal.com/brand.md',
      },
      {
        slug: 'opencode',
        brand: 'OpenCode',
        github: 'anomalyco',
        logo: 'https://opencode.ai/apple-touch-icon-v3.png',
        description: 'Naming, wordmarks, colors, clear space and partner lockups.',
        covers: 'logo, colors and naming',
        summary:
          'OpenCode’s official brand guidelines. Logos and wordmarks to download, light and dark colors, minimum sizes, and how to name a project that works with it.',
        href: 'https://opencode.ai/brand.md',
      },
      {
        slug: 'planetscale',
        brand: 'PlanetScale',
        github: 'planetscale',
        description: 'Logos, brand colors and typefaces.',
        covers: 'logo, colors and fonts',
        summary:
          'PlanetScale’s official brand assets. The full logo and the mark as SVG, PNG and EPS, exact values for black, white and orange, and its two typefaces.',
        href: 'https://planetscale.com/brand',
        serving: 'accept',
      },
      {
        slug: 'posthog',
        brand: 'PostHog',
        github: 'PostHog',
        description: 'Logo versions, third-party naming and mascot limits.',
        covers: 'logo, colors and usage',
        summary:
          'PostHog’s official brand guidelines. Which logo to use where, how others may name the product, and why the mascot needs permission.',
        href: 'https://posthog.com/handbook/brand/assets',
        serving: 'accept',
      },
      {
        slug: 'rootly',
        brand: 'Rootly',
        github: 'rootlyhq',
        description: 'Logo files, palette, type scale and illustration style.',
        covers: 'logo, color and type',
        summary:
          'Rootly’s official brand book. Logo, glyph and word mark downloads, the brand color, a type scale, and the illustration style.',
        href: 'https://rootly.com/brand.md',
      },
      {
        slug: 'seline',
        brand: 'Seline',
        github: 'getseline',
        description: 'Wide logo, mark, avatars, colors and the two typefaces.',
        covers: 'logo, colors and type',
        summary:
          'Seline’s official brand assets. Wide logo and mark for light and dark, avatars, brand colors, and the heading and body typefaces.',
        href: 'https://seline.com/brand',
        serving: 'accept',
      },
      {
        slug: 'sparkles',
        brand: 'Sparkles',
        github: 'sparkles-dev',
        description: 'Wordmark, logomark, mascots and how to keep the mark intact.',
        covers: 'logo, mascot and usage',
        summary:
          'Sparkles’ official brand assets. When to use the wordmark or logomark, contrast on light and dark, and the rule against altering files.',
        href: 'https://sparkles.dev/brand',
        serving: 'accept',
      },
      {
        slug: 'substack',
        brand: 'Substack',
        github: 'substackinc',
        description: 'Logo downloads, credit rules and trademark limits.',
        covers: 'logo, credit and rules',
        summary:
          'Substack’s official brand guidelines. Logo and wordmark downloads, how to credit a publication, and the trademark uses that are not allowed.',
        href: 'https://substack.com/brand.md',
      },
      {
        slug: 'supabase',
        brand: 'Supabase',
        github: 'supabase',
        description: 'Which logo to use where, plus brand colors.',
        covers: 'logos and colors',
        summary:
          'Supabase’s official brand guidelines: which logo suits which background, exact values for its green and grays, downloads and how to write the name.',
        href: 'https://supabase.com/brand.md',
      },
      {
        slug: 'together-ai',
        brand: 'Together AI',
        github: 'togethercomputer',
        description: 'Logo, colors and typography.',
        covers: 'logo, colors and font',
        summary:
          'Together AI’s official brand guidelines. The logo package to download, and the story of The Future, the typeface it uses for headlines and body text.',
        href: 'https://www.together.ai/brand',
        serving: 'accept',
      },
      {
        slug: 'vapi',
        brand: 'Vapi',
        github: 'VapiAI',
        description: 'How to write the name, space the logo and use three colors.',
        covers: 'name, logo and colors',
        summary:
          'Vapi’s official brand guidelines. How to spell and say the name, when to use the wordmark or mark, clear space, and three brand colors.',
        href: 'https://vapi.ai/brand',
        serving: 'accept',
      },
    ],
  },
]

export const brandGuides = brandGuideGroups.flatMap((group) => group.guides)

export const getBrandGuide = (slug: string) => brandGuides.find((guide) => guide.slug === slug)

export const getBrandGuideGroup = (guide: Pick<BrandGuide, 'slug'>) =>
  brandGuideGroups.find((group) => group.guides.some((f) => f.slug === guide.slug))!

/** Guides to read next: the ones after this in its group, starting over at the end. */
export function relatedBrandGuides(guide: BrandGuide, count = 4): BrandGuide[] {
  const { guides } = getBrandGuideGroup(guide)
  const index = guides.findIndex((f) => f.slug === guide.slug)
  return [...guides.slice(index + 1), ...guides.slice(0, index)].slice(0, count)
}

/** What a guide is called: a DESIGN.md, or brand guidelines when it's only about name and logo. */
export const brandGuideTitle = (guide: BrandGuide) =>
  `${guide.brand} ${getBrandGuideGroup(guide).kind === 'design-md' ? 'DESIGN.md' : 'brand guidelines'}`

const curlFlags: Record<Serving, string> = {
  accept: `-H 'Accept: text/markdown' `,
  'user-agent': '-A Mozilla/5.0 ',
}

/** Shell command that saves the guide. */
export function downloadCommand({ slug, href, rawUrl, serving }: BrandGuide): string {
  return `curl -fsSL ${serving ? curlFlags[serving] : ''}${rawUrl ?? href} -o ${savedAs({ slug })}`
}

/** One message that has an agent save the guide and put it to use. */
export const setupPrompt = (guide: BrandGuide) =>
  `Run this in my project folder:\n${downloadCommand(guide)}\n\n${getBrandGuideGroup(guide).prompt(guide)}`

/** Where the guide lives, short enough for a list: `vercel.com/design.md`, `github.com/NVIDIA/elements`. */
export function sourceLabel({ href }: BrandGuide): string {
  const { hostname, pathname } = new URL(href)
  const host = hostname.replace(/^www\./, '')
  return host === 'github.com'
    ? `${host}${pathname.split('/').slice(0, 3).join('/')}`
    : `${host}${pathname}`
}

/** Whose site the guide is on: `vercel.com`, `github.com/NVIDIA`. */
export const guideOrigin = (guide: BrandGuide) =>
  sourceLabel(guide)
    .split('/')
    .slice(0, sourceLabel(guide).startsWith('github.com/') ? 2 : 1)
    .join('/')

/**
 * Makes a link (`href`) or image (`src`) inside the guide absolute, against the brand's site.
 * Anchors stay on the page, in the lower case its heading ids use.
 */
export function resolveGuideUrl({ href, rawUrl }: BrandGuide, url: string, key: string): string {
  if (url.startsWith('#')) return url.toLowerCase()
  const base = key === 'src' ? (rawUrl ?? href) : href
  return URL.canParse(url, base) ? new URL(url, base).toString() : url
}
