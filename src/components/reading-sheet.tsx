import { ScrollFade } from '#/components/scroll-fade.tsx'

/**
 * The sheet of paper a skill is read on. It sits a step above the page, which turns darker while a
 * sheet is on screen and shows on every side of it (styles.css, "Reading sheet"). On phones it
 * fills the width, so the page only shows above and below.
 */
export function ReadingSheet({ children }: { children: React.ReactNode }) {
  return (
    // The negative margins cancel the page's own padding, leaving just the sheet's gaps.
    <div className="@container -mt-[calc(var(--page-top)-var(--sheet-gap-top))] -mb-[calc(2.5rem-var(--sheet-gap-bottom))] min-w-0 flex-1 max-md:-mx-4">
      <article data-slot="reading-sheet">
        <ScrollFade />
        {children}
      </article>
    </div>
  )
}
