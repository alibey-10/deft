---
name: Deft
description: Neutral paper, slate ink, and one designer's red line.
colors:
  paper: '#fafaf9'
  ink: '#1c2030'
  graphite: '#5b6273'
  rule: '#e5e4e2'
  redline: '#e0245e'
  redline-ink: '#c01d50'
  redline-field: '#e0245e'
  on-field: '#ffffff'
  field-tint: '#ffd9e4'
  card: '#ffffff'
  muted: '#f0f0ef'
  input: '#8f8d89'
  reading-text: '#3d4252'
  destructive: '#c8321f'
  slab: '#1c2030'
  slab-foreground: '#fafaf9'
  paper-dark: '#0f1013'
  ink-dark: '#e8e9ed'
  graphite-dark: '#a0a3ab'
  rule-dark: '#292a2d'
  redline-dark: '#fa4670'
  redline-ink-dark: '#ff748b'
  card-dark: '#17181c'
  muted-dark: '#202124'
  input-dark: '#686a70'
  reading-text-dark: '#c6c8cd'
  destructive-dark: '#f76a54'
  slab-dark: '#26282f'
typography:
  hero:
    fontFamily: "'Hanken Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: 'clamp(4.25rem, min(11.7vw, 19.5svh), 11.5rem)'
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: '-0.04em'
  statement:
    fontFamily: "'Hanken Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: 'clamp(2.5rem, 6.1vw, 6rem)'
    fontWeight: 500
    lineHeight: 0.98
    letterSpacing: '-0.04em'
  statement-large:
    fontFamily: "'Hanken Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: 'clamp(2.875rem, 9.2vw, 10rem)'
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: '-0.04em'
  statement-line:
    fontFamily: "'Hanken Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: 'clamp(3.75rem, 8.4vw, 8.375rem)'
    fontWeight: 500
    lineHeight: 0.98
    letterSpacing: '-0.04em'
  topic-wall:
    fontFamily: "'Hanken Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: 'clamp(3.5rem, 7.6vw, 7.75rem)'
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: '-0.04em'
  headline:
    fontFamily: "'Hanken Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: '2.625rem'
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: '-0.025em'
  lead:
    fontFamily: "'Hanken Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: 'clamp(1.0625rem, 1.5vw, 1.375rem)'
    fontWeight: 400
    lineHeight: 1.45
  reading:
    fontFamily: "'Hanken Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: '1.1875rem'
    fontWeight: 400
    lineHeight: 1.6
  row:
    fontFamily: "'Hanken Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: '0.9375rem'
    fontWeight: 400
  ui:
    fontFamily: "'Hanken Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: '0.875rem'
    fontWeight: 500
  command:
    fontFamily: "'Fragment Mono', ui-monospace, 'SF Mono', Menlo, monospace"
    fontSize: '0.8125rem'
    fontWeight: 400
rounded:
  sm: '4.8px'
  md: '6.4px'
  lg: '8px'
  xl: '11.2px'
  2xl: '14.4px'
  4xl: '20.8px'
  full: '9999px'
spacing:
  '1': '4px'
  '2': '8px'
  '3': '12px'
  '4': '16px'
  '6': '24px'
  '8': '32px'
components:
  button-primary:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.paper}'
    typography: '{typography.ui}'
    rounded: '{rounded.lg}'
    padding: '0 10px'
    height: '32px'
  button-outline:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    typography: '{typography.ui}'
    rounded: '{rounded.lg}'
    padding: '0 10px'
    height: '32px'
  button-outline-hover:
    backgroundColor: '{colors.muted}'
  button-ghost-hover:
    backgroundColor: '{colors.muted}'
    textColor: '{colors.ink}'
  button-field:
    backgroundColor: '{colors.on-field}'
    textColor: '{colors.ink}'
    rounded: '{rounded.lg}'
    padding: '0 20px'
    height: '48px'
  search-field:
    backgroundColor: '{colors.card}'
    textColor: '{colors.ink}'
    rounded: '{rounded.lg}'
    padding: '0 16px'
    height: '48px'
  install-command:
    backgroundColor: '{colors.slab}'
    textColor: '{colors.slab-foreground}'
    typography: '{typography.command}'
    rounded: '{rounded.lg}'
    padding: '0 6px 0 16px'
    height: '48px'
  skill-row:
    textColor: '{colors.ink}'
    typography: '{typography.row}'
    rounded: '{rounded.lg}'
    padding: '0 12px'
    height: '64px'
  skill-row-hover:
    backgroundColor: '{colors.card}'
  agent-session:
    backgroundColor: '{colors.slab}'
    textColor: '{colors.slab-foreground}'
    rounded: '{rounded.2xl}'
    padding: '40px'
---

# Design System: Deft

## Overview

**Creative North Star: "Redline"**

Deft looks like a design spec that someone has marked up. The page is neutral paper. The text is blue-slate ink. The red is the pen a designer uses to point at things. The name comes from the code: `src/styles.css` calls this palette Redline.

The site has two registers. The directory pages are quiet and dense: 14 to 15px text, hairline rules, rows instead of cards. The homepage is the same world at full scale. Type grows to 208px, one red line crosses the page, and at the end the red fills the screen.

The homepage also shows two specimens: a generic AI hero and a booking form. They stand for someone else's product. Their colours, gradients, emoji and shadows are exhibits, not part of this system.

**Key Characteristics:**

- Cool paper and slate ink, in light and dark themes.
- One accent. Red marks annotation, focus and the active item.
- One type family at every size, with a mono for code and counts.
- Hairlines and tone separate things. Shadows are rare and small.
- Skills are listed as rows, not cards.

## Colors

Neutral greys with a trace of warmth in light mode and a trace of the ink's blue in dark mode, blue-slate ink, and one red. In dark mode Rule and Muted are translucent tints, so the values here are how they look on paper. The frontmatter lists light values. Names ending in `-dark` are the dark theme's values for the same CSS variable.

### Primary

- **Redline** (#e0245e, dark #fa4670): the markup pen. Used for the selection frame, the active bar, focus rings, search match highlights, the `$` prompt and the loading line.
- **Redline Ink** (#c01d50, dark #ff748b): Redline for small text. It is 5.7:1 on paper. Redline itself is 4.4:1 there, just under the limit for body-size text.
- **Redline Field** (#e0245e in both themes): red as a surface or a 3px line. Used on the homepage for the wipe line, its grip, the markup badges and the closing section, and around the key takeaways on a brand's page. White on it is 4.58:1.

### Neutral

- **Paper** (#fafaf9, dark #0f1013): the page.
- **Ink** (#1c2030, dark #e8e9ed): headings, main text and the primary button.
- **Graphite** (#5b6273, dark #a0a3ab): secondary text. 5.8:1 on paper.
- **Reading Text** (#3d4252, dark #c6c8cd): long skill text and row descriptions. It sits between ink and graphite, so headings stay stronger.
- **Rule** (#e5e4e2, dark #292a2d): hairlines and borders.
- **Input** (#8f8d89, dark #686a70): field edges. At least 3:1, so an empty field can be found.
- **Card** (#ffffff, dark #17181c): popovers, search fields, and rows on hover.
- **Muted** (#f0f0ef, dark #202124): hover fills, tab tracks and small chips.
- **Slab** (#1c2030, dark #26282f): the surface for code to copy or read. Dark in both themes.
- **Destructive** (#c8321f, dark #f76a54): errors and destructive actions. It is a different red from Redline, and it carries a tint, not a solid fill.

### Scoped colours

- **Closing field:** white text and rules, with #ffd9e4 for the large placeholder. The placeholder turns white below 48rem, because the tint is only 3.6:1.
- **Agent session:** sits on the slab in light mode and on the card in dark mode, where the slab is too close to the form's side. It always uses the dark theme's Redline (#fa4670).
- **Ask Deft answers:** `/ask` has its own set for answer text: headings #36454f, accents #708090, rules #d3d3d3. In dark mode they use the theme's own ink, graphite and rule. Use them only inside `assistant-answer`.

### Specimen colours: not part of the system

These values belong to exhibits. The homepage ones do not change with the theme. They are left out of the frontmatter on purpose.

- **Generic hero** (`generic-hero`, and the first booking panel): the #4f46e5, #9333ea, #db2777 gradient, the cyan, violet and pink fills, glass panels, glow, emoji and Inter. It shows what a skill removes.
- **Booking form** (`booking`): button green #17603f, text #16211c and #4a5560, edges #87918c, and the #e8ece9 panel behind it. It is a restaurant's form, not Deft's. Its paler greys (#a9b0bb, #b4bac4, #e4e7ec) are deliberate contrast failures.
- **The exception:** the red outlines and badges drawn over the form are Deft's. They use Redline Field.

- **Night train** (`vesper`): the three screens on `/design-md`: booking, ticket and on board. Undesigned, they have the gradients, emoji, mixed fonts and clashing blues an agent reaches for, and no two match. Designed, they share a night blue, sky strip and yellow. The scene behind them (`vesper-backdrop`) takes the same two looks. Neither set is Deft's.

### Named Rules

**The Red Pen Rule.** Red points at something: a match, a selection, a focus, a prompt, an edge. It is never the fill of an ordinary button, or the underline of an ordinary link.

**The Specimen Rule.** Colours inside `generic-hero`, `booking`, `vesper` and `vesper-backdrop` stay there. Never copy them into the site.

**The One Field Rule.** Red fills a whole section once, at the end of the homepage, as the red line opened out.

## Typography

**Display and Body Font:** Hanken Grotesk, falling back to `ui-sans-serif, system-ui, sans-serif`.
**Mono Font:** Fragment Mono, falling back to `ui-monospace, 'SF Mono', Menlo, monospace`.

One sans does everything. Size and tight tracking carry the voice, not extra weight. Mono is for commands, code, counts and small headings inside skill text.

### Hierarchy

- **Hero** (500, line-height 0.95, -0.04em): the homepage title only. Up to 11.5rem. Below 48rem it is `clamp(3.25rem, 16vw, 6.5rem)`.
- **Statement Large** (500, line-height 0.95, -0.04em): one homepage sentence at full width. Up to 10rem.
- **Statement Line** (500, line-height 0.98, -0.04em): the closing question on a single line, from 48rem up. Up to 8.375rem.
- **Statement** (500, line-height 0.98, -0.04em, 15ch maximum): homepage section headings. Up to 6rem.
- **Rule Quote** (500, `clamp(1.4375rem, 3.2vw, 3.25rem)`, line-height 1.06, -0.035em): the rule at each step of the five rules, with its quote mark hung. Under the active one sit a one-line note, the skill and its author.
- **Topic Wall** (500, line-height 1.04, -0.04em): 12 chosen topics as one block of display type. Up to 7.75rem. Below 48rem it is `clamp(2.5rem, 11.6vw, 4.5rem)`. The letters are set one by one, so the pairs Ta, Ty and Pe are kerned by hand.
- **Index Title** (500, 3.75rem, 2.75rem on phones, line-height 1.04, -0.035em): the title on `/skills`, `/topics` and `/authors`, and on `/ask` before the first question.
- **Headline** (600, 2.625rem, 2.25rem on phones, line-height 1.08, -0.025em): other page titles. Skill pages use weight 500.
- **Lead** (400, line-height 1.45): the paragraph under a homepage heading, 30 to 34rem wide. Directory pages use 1.0625rem and a 62ch measure.
- **Reading** (400, 1.1875rem, line-height 1.6): full skill text in a 49rem column. Its headings are 2rem and 1.5rem at weight 500. Smaller ones switch to mono at 1.0625rem.
- **Row** (0.9375rem) and **UI** (0.875rem, 500): list rows, buttons and tabs.
- **Command** (mono, 0.8125rem): install commands. Counts use mono with tabular figures.

### Named Rules

**The Medium Weight Rule.** Display type is weight 500 with tight tracking. Bigger, not bolder.

**The Mono Means Machine Rule.** Mono is for things a machine reads or counts: commands, code, tool calls, numbers and file headings.

## Layout

Directory pages sit in a 112rem container (`max-w-page`) with a side margin of 1rem, or 1.5rem from 64rem. The homepage has its own: a 100rem container with `--gutter`, `clamp(1rem, 2.8vw, 2.5rem)`. Its sections run edge to edge, but their text keeps to that container. The header lines up with whichever page is under it.

- **Header:** sticky, 56px plus a hairline. It holds the same links on every page: Design Skills, DESIGN.md, MCP and UI Tools beside the wordmark, search in the middle of the page, and the actions on the right. Search shrinks to its icon and shortcut below 75rem. Below 64rem it holds only the wordmark and a menu button.
- **Directory pages:** a sticky 16rem sidebar beside the content, from 64rem. The gap is 32px, then `gutter` from 80rem: 48px, growing to 80px past 90rem. The lists of all topics and all authors have no sidebar, since it would repeat them. Both are centered at 64rem in up to three columns. Authors have a search field as wide as the list. Listing pages add a 16rem picks column from 90rem. Before that their content stops at 64rem wide.
- **Reading sheet and contents:** from 80rem the contents sit 40px from the sheet, growing to 64px past 90rem. That is always closer than the sidebar, since they belong to the sheet. The two are centered as a pair, so spare width falls outside them.
- **Top line:** from 64rem, the columns of a page start on one line, 24px under the header: the top of the sidebar's tabs, the reading sheet's edge, the capitals of the page's title, and the capitals of the picks or contents heading. The sidebar stays put from page to page.
- **DESIGN.md pages:** no sidebar, since its topics and authors are for finding skills. The list page opens on a scene that runs edge to edge, with its content centered at 80rem. The page title, the list and the notes follow at 64rem. A brand's page centers its sheet, together with the contents from 80rem.
- **MCP page:** no sidebar, for the same reason. Its content is centered at 64rem, in three sections under hairlines: setup, prompts to copy, then the tools as rows. From 48rem each section's heading sits in a 14rem column on the left.
- **Footer:** closes a skill, topic, author or brand's DESIGN.md page, the lists of topics, authors and DESIGN.md files, and the MCP page. It runs the full page width, under the sidebar as well as the content.
- **Homepage:** no sidebar. The hero fills the screen under the header. The red line rests at 68%, with the crafted page on the left. The directory list sits under the generic page, from 68% to the margin. Below 48rem the line is horizontal.
- **Five rules:** a sticky stage split 43 to 57 from 64rem. Below that, the form is above and the caption below.
- **Agent section:** two equal columns from 64rem.

Spacing uses Tailwind's 4px steps. Inside components, gaps are mostly 4, 8, 12 and 16px. Homepage sections use fluid vertical padding, such as `clamp(6rem, 18svh, 12rem)`, so the space follows screen height.

Breakpoints in use: 40rem, 48rem, 64rem, 80rem and 90rem.

## Elevation & Depth

The system is mostly flat. Hairlines, a 1px ring and a change of tone do the work. Only things that float over the page get a visible shadow.

### Shadow Vocabulary

- **Field** (`0 1px 2px 0 rgb(0 0 0 / 0.05)`): search fields and the active tab. Removed in the dark theme.
- **Popover** (`0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`): hover cards and selects, with a 1px ring of 10% ink.
- **Menu** (`0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`): dropdown menus, with the same ring.

Dialogs have the ring but no shadow. A light blur and a 10% black layer separate them from the page. On directory pages, content fades under the header through a progressive blur (`scroll-fade`).

The large soft shadows on the booking form and generic hero belong to the specimens.

### Named Rules

**The Hairline First Rule.** Separate with a rule, a ring or a tone. Save shadows for things that float.

## Shapes

Corners are gently rounded and scale from one 8px base (`--radius: 0.5rem`). Buttons, fields, rows and the install command use 8px. Tabs and small chips use 6.4px. Menus and dialogs use 11.2px. The agent session uses 14.4px. Avatars and the hero grip are round.

Markup is square. The selection frame, its corner handles, the red outlines and their badges have no radius, because they are drawn on top of the interface.

Lines have set weights. Borders are 1px. The active bar and loading line are 2px. The homepage red line and the closing input's underline are 3px.

Icons are Hugeicons outlines, usually 16px in controls. The wordmark is drawn, not typed: one stroke weight, and one crossbar shared by the f and the t.

### Named Rules

**The Square Markup Rule.** Interface corners are round. Red markup corners are square.

## Components

### Buttons

Compact and plain. Most are 32px high with 14px text and an 8px radius.

- **Primary:** ink fill, paper text. Hover drops the fill to 80%.
- **Outline:** paper fill, hairline border. Hover fills with Muted.
- **Hero actions:** the same buttons, 48px high with 16px text. _Browse all skills_ is Primary. _View on GitHub_ is Ghost, with the GitHub mark. No decoration.
- **Ghost:** no fill until hover. Used for header actions, except _Star on GitHub_, which is Primary with the GitHub mark at its left.
- **Secondary, destructive, link:** also available. Destructive is a 10% tint with destructive text.
- **Closing button:** white fill and ink text on the red field, 48px high. It scales to 0.97 on press.
- **States:** focus turns the border Redline and adds a 3px ring at 50%. Press moves the button down 1px. Disabled is 50% opacity.

### Inputs and search

Fields have a visible edge and turn red on focus.

- **Input:** 32px high, 8px radius, Input-coloured border, same focus ring as buttons. Errors use Destructive.
- **Search:** 48px high with 16px text, on Card, with a hairline and the Field shadow. Focus gives a Redline border and a thin ring. A mono hint sits at the right. On `/skills` it sticks 16px below the header as the bar of a scroll-under list, and from 48rem it is as wide as a row's hover.
- **Sidebar filter:** one underline instead of a box. It thickens to 2px of Redline on focus.
- **Closing input:** display-size type on a 3px white underline. The underline doubles on focus.

### Install command

The one thing to copy, so it is the darkest thing on the page. A 48px slab with a red `$`, mono text that scrolls sideways, and a copy button that turns into a tick. In the dark theme it gains a hairline ring.

### Skill row

The main unit of the directory. One 64px row from 48rem up: avatar, name, a description of up to two lines, date and stars. The name column is 15rem, and 17rem from 80rem up, so the description gets the spare width. Topic and author pages show 30 rows, then a _Show more_ button. Inset hairlines separate rows. On hover or focus the row gains a Card fill, a hairline ring and a 2px Redline bar on the left, and the hairlines beside it fade.

### Pencil headline

The homepage's headline looks drawn in pencil (`pencil-text.tsx`): its edges wander and paper grain shows through. From 48rem the hand is broader and the grain coarser, so it looks like the same pencil at every size. It is live text in Hanken Grotesk under an SVG filter, so it takes the theme's Ink. Only the homepage's title has it. Never use it on text under 44px. With more contrast requested, in forced colours and in print, the type is clean.

### Scroll-under list

A list that passes under a stuck bar with some depth (`ui/scroll-under.tsx`). The bar casts a soft shadow once the list goes under it. The effect follows the scroll and has two variants:

- **Wheel:** used on `/skills`. Over the last 96px rows roll back over a drum, like a picker's, and fade towards 25% as they turn out of sight.
- **Sink:** over the last 56px rows shrink to 93%, dim to 40% and blur by just under 1px.

### Navigation

- **Header links:** Graphite, turning Ink on hover. The active link is Ink at weight 500, and stays active on the pages under it.
- **Text links:** underlined in Ink at 30%, 4px below the text, and full Ink on hover (`lib/link-class.ts`).
- **UI Tools menu:** opens from the header on hover, click or Enter, as a frosted popover: 55% of the popover colour over a 12px blur, so shapes behind it still show. Each row is a link out: the name over a short description, and an arrow at the right. There are no logos. The mobile menu lists only the names.
- **Mobile menu:** below 64rem, a drawer that rises from the bottom over a dimmed page, as tall as its links and at most 36rem wide. It has 16px top corners and a small handle, slides in over 300ms, and can be swiped down. The close button has the top row to itself. Every link has one style, 1.25rem at weight 500: the sections, Ask Deft and Submit a skill in one list, then the UI Tools under the only hairline. The icons are at the bottom.
- **Sidebar groups:** a title in ink at weight 600 and 0.8125rem, in sentence case, with 24px above it and no hairline. The only lines in the column are the border of the panel and the rule under the filter.
- **Sidebar row:** 30px high for topics and 48px for authors, who lead with a 32px avatar, with a mono count at the right. The active row gets the selection frame and a Redline Ink count.
- **Tabs:** a Muted track with a raised thumb that slides in 150ms.
- **Sidebar tabs:** _Topics_ and _Authors_, over a panel that holds the filter and the list. The open tab and the panel are one block: one 1px border (Tint at 13%, 14% in dark, a neutral grey) with 10px corners inside and out, no line between them, and no fill, so the page shows through. The open tab is flush with the panel's side and flares into its top edge; the closed tab is a bare label on the page above that edge. Switching hands the height over: the edge comes down under one label while it rises over the other, on a spring with no bounce, in about a quarter of a second, and it can turn around halfway. It breaks around the labels as it passes them. Under the pointer, or with keyboard focus, it lifts 3.5px below the closed tab and the label turns Ink. The tabs have no focus ring. With reduced motion it changes at once. The border is grey, not red, so the selection frame stays the only red mark in the column.
- **Tooltip:** ink fill, paper text, 6.4px radius.

### Footer

The wordmark as a construction drawing, with three short columns of links at the right, or under it on phones: _Browse_ (the directory), _Deft_ (Ask Deft, MCP, GitHub) and _UI Tools_. Headings are weight 600 and links 400, at Row size, or 0.875rem on phones, 28px apart. It takes the color of the text around it: white on the homepage's red closing section, ink under a hairline on every other page that has it. Links are underlined only on hover and focus.

The drawing (`components/deft-construction.tsx`) is the logo's outline in 1px lines at every size, in one color. The crossbar shared by the f and the t is hatched, and dashed circles finish the curves of both letters. Opacity sets the order: the outline in full, circles at 32%, hatching at 18%, guides at 14%. It is 74px tall on phones, 92px from 48rem and 138px from 64rem. On screens at least 80rem wide and 49rem tall it is 184px, and adds the axes, two radii, the stem width and one label at 11px. The header keeps the solid wordmark.

### Selection frame

The signature. The active item is marked the way a design tool marks a selection: a red outline with square corner handles. The sidebar uses a 1px line, 5px hollow handles and a 6% red fill. The file wall uses a 2px line and 9px solid handles to pick out five sheets. The topic wall uses the same frame for keyboard focus. In the sidebar the frame slides from the old row to the new one.

### The red line

One device joins the homepage, and appears once more on `/design-md`. It is always 3px of Redline Field, and always the edge between generic and crafted.

- **Hero wipe:** a slider with a round grip (64px, 56px on phones). It can be dragged or moved with arrow keys, Home and End. Once per visit the page loads as the generic one, holds for a second, then the line crosses it and leaves Deft behind. The line can be caught at any moment, stays under the pointer where it was grabbed, and carries on when thrown. From 48rem, scrolling pushes it the rest of the way, over the directory, and it fades out.
- **Five-rule scan:** the line scans down the booking form as you scroll, and runs backwards too. A badge on the line names the skill at work. The five rules scroll beside the form like lyrics: the active one is ink, its neighbours fade back. After each scan, red outlines name what changed.
- **DESIGN.md scan:** the same scan on `/design-md`, once for each rule in the example file.
- **Agent fix:** the same scan, played once, when the agent in the terminal has read its skill.
- **Closing field:** the section is pinned and drawn twice, in ink on paper and in white on red. The line opens at 68% through the words until the page is red, and the header joins it. Short screens and reduced motion get the red version alone.

### Corrected text

The top of `/design-md` is one full-width scene that compares working without and with a DESIGN.md. Its headline fills the column, up to 143px. The text is corrected in red pen, with strokes that look drawn by hand: one pass each, uneven in line and width, climbing a little, no two the same: striking "out" turns "Without" into "With", then each line loses its old ending and gains a new one, so both can be read at once. All of it is white; only the pen is red (#ff4d76 here, to read on both backdrops). The red line sweeps the whole scene four times, once for each rule in a small example DESIGN.md: layout, type, color and voice. The color sweep changes the backdrop with the screen, from a purple gradient to the train's night, with the hours of the trip as blocks along the bottom. Each pass also corrects one of the four lines, and a line loses its correction when its rule is crossed out. It plays once, when half of the screen is in view. The file is a sheet of the reading sheet's cotton paper, light in both themes. On phones it sits above the screen, so the file is seen going in. Its corner says that a rule can be crossed out. From 64rem it has room around every rule and stretches so that the button under it ends level with the screen. A white 48px button takes it away or puts it back, and clicking a rule crosses out that rule alone, with a plain straight line: the pen is only for the headline and the lines under it. A click while the line is moving waits for it to arrive. Under the screen, the three screens are stops on a line. A small train of three cars stands at the current one and follows a swipe to the next. All three follow the same rules. With reduced motion it opens without the file, and the button puts it in at once.

### Key takeaways

A brand's page under `/design-md` opens with what its file can teach any brand, for people who won't read all of it. Ten lines at most, one short sentence each. A line never names the brand, its colors or its typefaces: "Choose one accent color and stop there", not "Green is the only accent".

The rest of the sheet is the brand's, so these lines are set as Deft's markup on top of it, like the badges on the homepage's booking form: a square 1.5px outline, a 4% red fill, and a badge on its top left corner that says "Added by Deft". The outline and badge are quieter than the homepage's: Redline Field at 40%, mixed into the sheet, with the badge's text in Ink, so the brand's file stays the main thing on the page. A line under the heading says the words aren't part of the file. Text is Row size, with the numbers in small mono Redline Ink. More than four lines split into two columns when the sheet is at least 42rem wide.

### Using a file

Under the takeaways, a brand's page says how to use the file, in two tabs at the left, 8px above their card. They need no heading. _Prompt_ comes first and holds one message that has the agent save the file and work from it. _Manual_ lists three ways to get the file yourself, as rows on one bordered card: copy the text, download it, or run a command. Each tab has one line of small text under it at most.

### File wall

What a skill is, shown instead of explained. One sentence fills the screen, then scrolling pulls back until it is a line on a `SKILL.md` sheet, on a wall of real ones. The sheets are the page's own paper on a slightly different desk. The zoom shrinks by the same share at every step, so it moves at an even speed. At the end the selection frame picks out the five skills the next section uses.

### Topic wall

Each topic is a word that acts out its own meaning, once, on hover or focus: Motion moves, Typography shows its guides, Craft straightens a crooked letter, React flashes its re-renders. Every act ends on the plain word. The other topics dim to 24%. Left alone and in view, the wall plays them in turn. A new topic without an act gets the selection frame.

### Agent session

A terminal-like panel on the slab, in mono, joined to the booking form it is fixing. On phones the form sits under it and waits until it is in view. Tool names and the prompt mark are red. Quieter text is 65% opacity. It shows real search results, and a caption says which part is an example.

### Motion

Movement uses `cubic-bezier(0.2, 0, 0, 1)`. Fades use plain `ease-out`. Pages leave in 100ms, then enter with an 8px rise over 250ms. Small state changes take about 150ms. On `/skills` two things move by themselves: the headline's last word, and the picks deck, which turns to the next card every 7 seconds. One small bar marks the current dot. It stretches until it reaches the next dot, then its tail catches up as the card changes. It has no track. The stack moves up behind the front card, which then dissolves in place, one second in all. Nothing slides sideways, and the old name is gone before the new one shows. The deck and the bar hold while they're pointed at or focused, and stop for good once the deck is used. Its clips still play only while they're pointed at or focused. The intro folds away while a search is on. With reduced motion, the deck's turning, the hero opening, pull-back, topic acts, typed examples, closing reveal and page rise are turned off. The file wall is shown as it ends up. The wipe and scan still follow scrolling, because the reader drives them. Rows on `/skills` stop turning under the search field, which keeps its shadow.

### Link previews

A 1200 × 630 card on the reading sheet's cotton paper, always light. A skill's card has its name with a slash, as typed in an agent, over its author, halfway between the wordmark and the domain. Beside them the opening of the skill's own file sits in the selection frame. The frame's label is its top left corner, so that corner has no handle. The name goes from 96px down to 48px as it gets longer and breaks after hyphens. `/og/skills/` draws the card on request.

A brand's card under `/design-md` has the same layout. The title is always two lines, the brand over “DESIGN.md” or “brand guidelines”, at 96px or the largest size both fit. Under it are the logo and the site the file is from, such as “From vercel.com”. Only the logo has the brand's colors, so the card never looks like the brand made it. White logos get a faint ring. The label is the name the file is saved under, and the text starts at its first heading. The list page's card is a wall of real files beside “DESIGN.md examples”, with Clerk's framed. It shows files, not a grid of logos, which would look like a list of customers. `/og/design-md/` and `/og/design-md.png` draw them on request.

The card of `/skills` has the page's headline beside its list, turned like the wheel the rows roll on, but seen whole. `/frontend-design` faces the reader in the frame, which has no label because it would cover the row above, so all four corners have handles. The rows are real skills, each by a different author, with spares for any that leave the directory. `/og/skills.png` draws it on request.

Every other page shares `public/og.png`: the homepage's headline beside a wall of skill sheets, one of them framed.

## Do's and Don'ts

### Do:

- **Do** use Redline for annotation, focus and active states.
- **Do** use Redline Ink (#c01d50, dark #ff7aa2) for small red text on the page.
- **Do** use Redline Field with white when red is the background.
- **Do** set display type at weight 500 with tracking of -0.035em or -0.04em.
- **Do** put commands on the slab, in mono, with a copy button.
- **Do** list skills as rows with hairlines between them.
- **Do** keep field edges on the Input colour when a field has no other surface behind it.
- **Do** give moving parts a reduced-motion version.
- **Do** say in a caption when something on screen is an example.

### Don't:

- **Don't** take colours, gradients, glows, emoji or Inter from the specimens.
- **Don't** fill an ordinary button with red.
- **Don't** use Redline Field as small text. It does not change with the theme.
- **Don't** add a second accent colour to the site.
- **Don't** use mono for ordinary sentences outside the agent session.
- **Don't** round the corners of red markup.
- **Don't** put shadows on rows or page sections.
