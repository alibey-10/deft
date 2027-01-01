import defaultLogo from '../../../public/brands/default.svg?raw'
import nvidia from '../../../public/brands/nvidia.svg?raw'
import { getBrandGuide, type BrandGuide } from '#/data/brand-guides.ts'
import { loadBrandGuideCopy } from '#/lib/brand-guide-source.server.ts'
import { drawPng, loadImage, type DrawnCard } from '#/lib/og/draw.server.ts'
import { guideOpening } from '#/lib/og/guide-card-text.ts'
import { guideCard, guideListCard, sheetSlugs, type GuideCard } from '#/lib/og/guide-card.tsx'
import { cardExcerpt } from '#/lib/og/skill-card-text.ts'
import { parseBrandGuide } from '#/lib/skill-content.ts'

/** Logos from `public`, which the Worker can't fetch from itself. */
const OWN_LOGOS: Record<string, string> = {
  '/brands/default.svg': defaultLogo,
  '/brands/nvidia.svg': nvidia,
}

const loadLogo = async ({ github, logo }: BrandGuide) =>
  logo && logo in OWN_LOGOS
    ? `data:image/svg+xml,${encodeURIComponent(OWN_LOGOS[logo])}`
    : loadImage(logo ?? `https://github.com/${github}.png`)

async function loadGuideCard(guide: BrandGuide): Promise<GuideCard & { complete: boolean }> {
  const [copy, logo] = await Promise.all([
    loadBrandGuideCopy(guide.slug).catch(() => null),
    loadLogo(guide),
  ])
  return {
    guide,
    logo,
    excerpt: cardExcerpt(
      copy ? guideOpening(parseBrandGuide(copy.text).body) : undefined,
      guide.summary,
    ),
    complete: copy !== null && logo !== undefined,
  }
}

/** Draws the link preview of a brand's guide. */
export async function renderGuideCard(guide: BrandGuide): Promise<DrawnCard> {
  const card = await loadGuideCard(guide)
  return { png: await drawPng(guideCard(card)), complete: card.complete }
}

/** Draws the link preview of the list of guides. */
export async function renderGuideListCard(): Promise<DrawnCard> {
  const guides = sheetSlugs.flatMap((slug) => getBrandGuide(slug) ?? [])
  const cards = await Promise.all(guides.map(loadGuideCard))
  return {
    png: await drawPng(guideListCard(cards)),
    complete: cards.every(({ complete }) => complete),
  }
}
