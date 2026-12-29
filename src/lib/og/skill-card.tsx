import { drawAvatar, drawCredit, drawFile, drawPaper, drawTitle } from '#/lib/og/card-parts.tsx'
import { fitName, type Block } from '#/lib/og/skill-card-text.ts'

export type SkillCard = {
  /** With its slash, as typed in an agent. */
  name: string
  author: string
  /** Data URL. Without one, the author's initial stands in. */
  avatar?: string
  fileName: string
  excerpt: Block[]
}

/** A skill's link preview: its name and author beside the opening of its file. */
export const skillCard = ({ name, author, avatar, fileName, excerpt }: SkillCard) =>
  drawPaper([
    drawTitle({
      ...fitName(name),
      credit: drawCredit(drawAvatar({ image: avatar, name: author, size: 60 }), author),
    }),
    drawFile(fileName, excerpt),
  ])
