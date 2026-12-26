import type { ReactNode } from 'react'

import { EditorPicks } from '#/components/editor-picks.tsx'

/**
 * A listing page with the editor's picks deck in a right-hand aside from `90rem` up, where the
 * page has room for it beside the directory sidebar. Below that the aside is hidden and the
 * content keeps its usual `max-w-5xl` column.
 */
export function PageWithPicks({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-x-gutter min-[90rem]:max-w-none min-[90rem]:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="flex min-w-0 flex-col">{children}</div>
      <aside
        aria-label="Editor’s picks"
        data-slot="editor-picks"
        className="hidden self-start pt-1 min-[90rem]:sticky min-[90rem]:top-18 min-[90rem]:z-16 min-[90rem]:block"
      >
        <EditorPicks />
      </aside>
    </div>
  )
}
