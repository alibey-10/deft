import { ScrollFade } from '#/components/scroll-fade.tsx'

/**
 * The sheet of paper a skill is read on. It runs from the header to the bottom of the window and
 * sits a step above the page, which turns darker around it while a sheet is on screen (styles.css,
 * "Reading sheet"). On phones it fills the width, since there are no sides to stand out from.
 */
export function ReadingSheet({ children }: { children: React.ReactNode }) {
  return (
    <div className="@container -my-10 min-w-0 flex-1 max-md:-mx-4">
      <article data-slot="reading-sheet">
        <ScrollFade />
        {children}
      </article>
    </div>
  )
}
