import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import { cn } from 'cn'

/** A sheet that rises from the bottom edge, as tall as its content, and can be swiped back down. */
function Drawer(props: Omit<DrawerPrimitive.Root.Props, 'swipeDirection'>) {
  return <DrawerPrimitive.Root swipeDirection="down" {...props} />
}

function DrawerTrigger(props: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerClose(props: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerTitle(props: DrawerPrimitive.Title.Props) {
  return <DrawerPrimitive.Title data-slot="drawer-title" {...props} />
}

function DrawerContent({ className, children, ...props }: DrawerPrimitive.Content.Props) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop
        data-slot="drawer-overlay"
        className="fixed inset-0 z-50 bg-black/30 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-300 ease-out data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:opacity-0 data-swiping:duration-0 dark:bg-black/60"
      />
      <DrawerPrimitive.Viewport className="fixed inset-0 z-50 overflow-clip">
        {/* The strip below its edge covers the gap when it is pulled the wrong way. */}
        <DrawerPrimitive.Popup
          data-slot="drawer"
          className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[88svh] max-w-xl flex-col rounded-t-2xl bg-background text-foreground ring-1 ring-foreground/10 outline-none after:absolute after:inset-x-0 after:top-full after:h-24 after:bg-background"
        >
          <span aria-hidden className="mx-auto my-2.5 h-1 w-9 shrink-0 rounded-full bg-border" />
          <DrawerPrimitive.Content
            data-slot="drawer-content"
            className={cn('min-h-0 overflow-y-auto overscroll-contain', className)}
            {...props}
          >
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  )
}

export { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger }
