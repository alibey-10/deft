import { createContext, use, type ReactNode } from 'react'
import { code } from '@streamdown/code'
import { defaultComponents, defaultRehypePlugins, Streamdown, type Components } from 'streamdown'

import { headingIds, nodeText, slugify } from '#/lib/skill-content.ts'

/** True for paths that only make sense next to the file they're written in. */
export const isRelative = (url: string) => !/^([a-z][a-z\d+.-]*:|\/\/|#|\/)/i.test(url)

const HeadingIds = createContext<ReadonlyMap<number, string>>(new Map())

const withAnchor = (Tag: 'h2' | 'h3' | 'h4') => {
  const Base = defaultComponents[Tag]
  const Heading: NonNullable<Components[typeof Tag]> = (props) => {
    const line = props.node?.position?.start.line
    const id = use(HeadingIds).get(line ?? 0) ?? slugify(nodeText(props.children))
    return <Base {...props} id={id} className="scroll-mt-32" />
  }
  return Heading
}

type Paragraph = NonNullable<Components['p']>
type HastNode = NonNullable<Parameters<Extract<Paragraph, (props: never) => unknown>>[0]['node']>

const hasImage = (node: HastNode | HastNode['children'][number]): boolean =>
  node.type === 'element' && (node.tagName === 'img' || node.children.some(hasImage))

/**
 * Images are drawn as blocks, which HTML doesn't allow inside a `<p>`: the browser would split the
 * paragraph and hydration would fail. A paragraph with an image among its text is a `<div>` instead.
 */
const Paragraph: Paragraph = (props) => {
  const { node, children } = props
  if (node && node.children.length > 1 && hasImage(node)) {
    return <div className="mb-4">{children}</div>
  }
  const Base = defaultComponents.p
  return <Base {...props} />
}

/** The page already has its `<h1>`, so the file's own title keeps its look but sits a level below. */
const FileTitle: NonNullable<Components['h1']> = ({ children }) => (
  <h2 data-streamdown="heading-1">{children}</h2>
)

const headings = {
  h1: FileTitle,
  h2: withAnchor('h2'),
  h3: withAnchor('h3'),
  h4: withAnchor('h4'),
}

/**
 * Streamdown's own list also ends in a link check (`harden`), which runs before `resolve`: it
 * replaces `references/a.md` with "[blocked]" and turns `./a.md` into `/a.md`. Sanitizing already
 * drops every link and image with an unsafe protocol, so the check is left out.
 */
const rehypePlugins = [defaultRehypePlugins.raw, defaultRehypePlugins.sanitize]

/**
 * Renders a Markdown file fetched from its source, with headings the table of contents can link
 * to. Goes inside a `data-slot="skill-body"` element, which carries the reading styles.
 */
export function SourceMarkdown({
  markdown,
  resolve,
  renderLink,
}: {
  markdown: string
  /** Turns the file's own links (`href`) and images (`src`) into absolute URLs. */
  resolve: (url: string, key: string) => string
  /** Takes over links that stay in the app. Return null for an ordinary link. */
  renderLink?: (href: string, children: ReactNode) => ReactNode
}) {
  const components: Components = {
    ...headings,
    p: Paragraph,
    a: (props) => {
      const href = typeof props.href === 'string' ? props.href : ''
      if (href.startsWith('#')) {
        return (
          <a href={href} className="font-medium text-primary underline underline-offset-4">
            {props.children}
          </a>
        )
      }
      const Base = defaultComponents.a
      return renderLink?.(href, props.children) ?? <Base {...props} />
    },
  }

  return (
    <HeadingIds value={headingIds(markdown)}>
      <Streamdown
        mode="static"
        plugins={{ code }}
        components={components}
        rehypePlugins={rehypePlugins}
        urlTransform={(url, key) => resolve(url, key)}
        linkSafety={{ enabled: false }}
        codeBlockMaxHeight={0}
        tableMaxHeight={0}
      >
        {markdown}
      </Streamdown>
    </HeadingIds>
  )
}
