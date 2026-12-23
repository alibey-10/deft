import { useEffect, useRef, useState } from 'react'
import { cn } from 'cn'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  fetchServerSentEvents,
  localStoragePersistence,
  useChat,
  type ChatClientPersistence,
  type UIMessage,
} from '@tanstack/ai-react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Alert02Icon,
  ArrowUp02Icon,
  Copy01Icon,
  PencilEdit02Icon,
  StopIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons'

import {
  ConversationMinimap,
  toPlainText,
  type MinimapTurn,
} from '#/components/assistant/conversation-minimap.tsx'
import { AssistantMarkdown } from '#/components/assistant/assistant-markdown.tsx'
import { AssistantTrace, AssistantWork } from '#/components/assistant/assistant-trace.tsx'
import { ModelPicker } from '#/components/assistant/model-picker.tsx'
import { PageIntro } from '#/components/site-header.tsx'
import { Alert, AlertAction, AlertDescription, AlertTitle } from '#/components/ui/alert.tsx'
import { Bubble, BubbleContent } from '#/components/ui/bubble.tsx'
import { Button } from '#/components/ui/button.tsx'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from '#/components/ui/input-group.tsx'
import { Message, MessageContent, MessageFooter } from '#/components/ui/message.tsx'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '#/components/ui/message-scroller.tsx'
import { useCopyToClipboard } from '#/hooks/use-copy-to-clipboard.ts'
import { getIsAdminServerFn } from '#/lib/admin.ts'
import { useDirectory } from '#/lib/directory.ts'
import { toBlocks, type MessageBlock } from '#/lib/assistant/blocks.ts'
import { DEFAULT_MODEL, isPresetModel, MODEL_ID_PATTERN } from '#/lib/assistant/models.ts'

export const Route = createFileRoute('/ask')({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = typeof search.q === 'string' ? search.q.trim() : ''
    return q ? { q } : {}
  },
  loader: async () => ({ isAdmin: await getIsAdminServerFn() }),
  head: () => ({
    meta: [
      { title: 'Ask - Deft' },
      { name: 'description', content: 'Ask an AI assistant which UI skills fit your task.' },
    ],
  }),
  component: AskPage,
})

const suggestions = [
  'My UI looks AI-made',
  'I’m building a landing page',
  'My animations feel off',
  'I’m starting a design system',
]

const MODEL_STORAGE_KEY = 'skilly-assistant-model'

/** The admin's chosen model, remembered in this browser. */
function useModel(isAdmin: boolean) {
  const [model, setModel] = useState(DEFAULT_MODEL as string)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(MODEL_STORAGE_KEY)
      if (saved && MODEL_ID_PATTERN.test(saved)) setModel(saved)
    } catch {
      // Storage unavailable (private mode, blocked site data): keep the default.
    }
  }, [])
  const update = (next: string) => {
    setModel(next)
    try {
      localStorage.setItem(MODEL_STORAGE_KEY, next)
    } catch {
      // Not remembered; still used for this session.
    }
  }
  // A custom id saved while signed in as admin falls back to the default once signed out.
  return [isAdmin || isPresetModel(model) ? model : DEFAULT_MODEL, update] as const
}

const CHAT_STORAGE_KEY = 'skilly-assistant-chat'

/**
 * Only one chat is kept in this browser: every thread reads and writes the same key, so a new
 * chat (whose `clear()` removes the stored one) overwrites the last. Only the transcript is
 * stored: a run cut off by a reload can't be rejoined over plain SSE, so no resume pointer.
 */
const chatStorage = localStoragePersistence({ keyPrefix: '' })
const chatPersistence: ChatClientPersistence = {
  getItem: () => chatStorage.getItem(CHAT_STORAGE_KEY),
  setItem: (_id, state) => chatStorage.setItem(CHAT_STORAGE_KEY, { messages: state.messages }),
  removeItem: () => chatStorage.removeItem(CHAT_STORAGE_KEY),
}

function AskPage() {
  const { isAdmin } = Route.useLoaderData()
  const { q } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [model, setModel] = useModel(isAdmin)
  const [draft, setDraft] = useState(q ?? '')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const shouldFocusInput = useRef(Boolean(q))
  const [threadId, setThreadId] = useState(() => crypto.randomUUID())
  // The SSE adapter only reports "HTTP error! status: …", so keep the route's own message.
  const [serverError, setServerError] = useState<string>()
  // How long each finished reply took, by its last message's id (kept for this session only).
  // Timed from the question, since one reply can span several requests (one per tool round).
  const [durations, setDurations] = useState<Record<string, number>>({})
  const turnStart = useRef(0)

  useEffect(() => {
    if (!q) return
    setDraft(q)
    shouldFocusInput.current = true
    void navigate({ search: {}, replace: true })
  }, [q, navigate])

  // Focus after `?q=` is stripped from the URL so that navigation does not cancel the frame.
  useEffect(() => {
    if (!shouldFocusInput.current || q) return
    shouldFocusInput.current = false
    const frame = requestAnimationFrame(() => {
      const el = textareaRef.current
      if (!el) return
      el.focus()
      el.setSelectionRange(el.value.length, el.value.length)
    })
    return () => cancelAnimationFrame(frame)
  }, [q])

  const { messages, sendMessage, isLoading, isHydrating, error, stop, reload, clear } = useChat({
    connection: fetchServerSentEvents('/api/chat', {
      fetchClient: async (input, init) => {
        setServerError(undefined)
        const response = await fetch(input, init)
        if (!response.ok) setServerError(await readErrorMessage(response))
        return response
      },
    }),
    threadId,
    persistence: chatPersistence,
    onFinish: (message) => {
      const elapsed = Date.now() - turnStart.current
      setDurations((current) => ({ ...current, [message.id]: elapsed }))
    },
    // The server ignores anything but the default model unless the admin cookie is valid.
    forwardedProps: { model },
  })

  const ask = (text: string) => {
    turnStart.current = Date.now()
    void sendMessage(text)
  }
  const retry = () => {
    turnStart.current = Date.now()
    void reload()
  }

  const newChat = () => {
    stop()
    clear()
    setThreadId(crypto.randomUUID())
  }

  const lastMessage = messages.at(-1)
  // The reply hasn't produced a message yet: show the waiting state in its place.
  const awaitingReply = isLoading && lastMessage?.role !== 'assistant'
  const isEmpty = isHydrating || messages.length === 0
  const groups = groupMessages(messages)
  const turns = toTurns(groups)

  return (
    // Fills the screen under the header (3.5rem and its 1px rule) and inside the page's 5rem of
    // padding, so the prompt is always in view.
    <div className="mx-auto flex h-[calc(100svh-8.5rem-1px)] min-h-96 w-full max-w-4xl flex-col gap-6">
      {isEmpty ? (
        // On a short screen the welcome scrolls, rather than pushing the prompt off the page. While
        // a saved chat is being restored it holds its space unseen, rather than flash.
        <div
          className={cn('flex min-h-0 flex-1 flex-col overflow-y-auto', isHydrating && 'invisible')}
        >
          <Welcome onAsk={ask} />
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.02em]">
            Ask Deft
          </h1>
          <Button variant="outline" size="sm" onClick={newChat}>
            <HugeiconsIcon icon={PencilEdit02Icon} data-icon="inline-start" />
            New chat
          </Button>
        </div>
      )}

      {!isEmpty && (
        // Follow the bottom only while a reply streams in: once it's done, opening or closing its
        // "Worked for" section must not yank the view to the end.
        <MessageScrollerProvider autoScroll={isLoading}>
          <MessageScroller className="flex-1">
            {turns.length > 1 && (
              <ConversationMinimap
                turns={turns}
                className="absolute inset-y-0 left-0 z-10 hidden md:flex"
              />
            )}
            <MessageScrollerViewport onClickCapture={releaseScrollOnToggle}>
              <MessageScrollerContent className={turns.length > 1 ? 'md:ml-12' : undefined}>
                {groups.map((group) =>
                  group.role === 'user' ? (
                    <MessageScrollerItem key={group.id} messageId={group.id} scrollAnchor>
                      <UserMessage message={group.messages[0]} />
                    </MessageScrollerItem>
                  ) : (
                    <MessageScrollerItem key={group.id} messageId={group.id}>
                      <AssistantReply
                        messages={group.messages}
                        live={isLoading && group.messages.at(-1)?.id === lastMessage?.id}
                        duration={durations[group.messages.at(-1)?.id ?? '']}
                      />
                    </MessageScrollerItem>
                  ),
                )}
                {awaitingReply && (
                  <MessageScrollerItem messageId="pending-reply">
                    <AssistantReply messages={[]} live />
                  </MessageScrollerItem>
                )}
                {error && !isLoading && (
                  <MessageScrollerItem messageId="error">
                    <Alert variant="destructive">
                      <HugeiconsIcon icon={Alert02Icon} />
                      <AlertTitle>The assistant couldn't answer</AlertTitle>
                      <AlertDescription>{serverError ?? error.message}</AlertDescription>
                      <AlertAction>
                        <Button variant="outline" size="xs" onClick={retry}>
                          Try again
                        </Button>
                      </AlertAction>
                    </Alert>
                  </MessageScrollerItem>
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      )}

      {isEmpty && <AgentNote className={cn('-mb-2 shrink-0', isHydrating && 'invisible')} />}

      <PromptForm
        value={draft}
        onValueChange={setDraft}
        placeholder={isEmpty ? 'e.g. My pricing page looks generic' : 'Ask a follow-up…'}
        textareaRef={textareaRef}
        isLoading={isLoading}
        onSubmit={ask}
        onStop={stop}
        footer={<ModelPicker value={model} onValueChange={setModel} isAdmin={isAdmin} />}
      />
    </div>
  )
}

const count = new Intl.NumberFormat('en')

/** The page before the first question: what to ask for, and four ways to say it. */
function Welcome({ onAsk }: { onAsk: (text: string) => void }) {
  const { allSkills } = useDirectory()
  return (
    // Auto margins center it, and unlike `justify-center` they let a short screen scroll to the top.
    <div className="my-auto flex flex-col gap-7 sm:gap-10">
      <PageIntro
        hero
        className="pt-0 pb-0"
        title="Not sure which skills to pick?"
        description={`Tell Deft what you’re building or what looks off. It searches all ${count.format(allSkills.length)} skills and suggests the few that fit.`}
      />
      <section aria-labelledby="ask-examples" className="flex flex-col gap-3">
        <h2 id="ask-examples" className="text-sm text-muted-foreground">
          Try one of these, or write your own below
        </h2>
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {suggestions.map((text) => (
            <li key={text}>
              <button
                type="button"
                onClick={() => onAsk(text)}
                className="group/ask relative flex w-full items-center justify-between gap-4 border-t py-3.5 text-left text-base outline-none before:absolute before:inset-x-0 before:-top-px before:h-px before:origin-left before:scale-x-0 before:bg-redline before:transition-transform before:duration-300 before:ease-out hover:before:scale-x-100 focus-visible:underline focus-visible:decoration-redline focus-visible:underline-offset-4 focus-visible:before:scale-x-100 motion-reduce:before:transition-none"
              >
                {text}
                <HugeiconsIcon
                  icon={ArrowUp02Icon}
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-colors group-hover/ask:text-foreground group-focus-visible/ask:text-foreground"
                />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

/** The other way to ask: from your own agent, on its model. Kept by the prompt, so it never scrolls away. */
function AgentNote({ className }: { className?: string }) {
  return (
    <p className={cn('text-sm leading-relaxed text-pretty text-muted-foreground', className)}>
      <span className="font-medium text-foreground">Connected to Deft MCP?</span> Mention Deft to
      your agent to use your own frontier model instead.{' '}
      <Link
        to="/docs/mcp"
        className="rounded-sm whitespace-nowrap text-foreground underline decoration-redline/60 underline-offset-4 outline-none hover:decoration-redline focus-visible:ring-2 focus-visible:ring-redline focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Set up Deft MCP
      </Link>
    </p>
  )
}

function textOf(message: UIMessage) {
  return message.parts.flatMap((p) => (p.type === 'text' ? [p.content] : [])).join('\n')
}

/**
 * Opening or closing a collapsible step changes the conversation's height. The scroller treats
 * that like streamed content and snaps back to the bottom or to the latest question, hiding what
 * the reader just opened. It lets go only on wheel, touch or keyboard scrolling, so a click on a
 * toggle stands in for one (a zero-distance wheel event) before the toggle changes height.
 */
function releaseScrollOnToggle(event: React.MouseEvent<HTMLElement>) {
  if (!(event.target instanceof Element)) return
  if (!event.target.closest('[data-slot=trace-collapsible-trigger]')) return
  event.currentTarget.dispatchEvent(new WheelEvent('wheel', { bubbles: true }))
}

type MessageGroup = { id: string; role: 'user' | 'assistant'; messages: UIMessage[] }

/**
 * Each question on its own, and the assistant messages after it as one reply: a reply that
 * calls tools arrives as several messages, one per round.
 */
function groupMessages(messages: readonly UIMessage[]): MessageGroup[] {
  const groups: MessageGroup[] = []
  for (const message of messages) {
    if (message.role !== 'user' && message.role !== 'assistant') continue
    const last = groups.at(-1)
    if (message.role === 'assistant' && last?.role === 'assistant') last.messages.push(message)
    else groups.push({ id: message.id, role: message.role, messages: [message] })
  }
  return groups
}

/** One minimap entry per question, with the start of the reply that follows it. */
function toTurns(groups: MessageGroup[]): MinimapTurn[] {
  return groups.flatMap((group, index) => {
    if (group.role !== 'user') return []
    const reply = groups[index + 1]
    const answer =
      reply?.role === 'assistant'
        ? toPlainText(reply.messages.map(textOf).join('\n')).slice(0, 280)
        : ''
    return [{ id: group.id, question: textOf(group.messages[0]), answer: answer || undefined }]
  })
}

/** The `{ error }` message `/api/chat` sends with a failed response, if any. */
async function readErrorMessage(response: Response) {
  try {
    const body: unknown = await response.clone().json()
    if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
      return body.error
    }
  } catch {
    // Not JSON (e.g. a proxy error page): fall back to the adapter's message.
  }
  return undefined
}

function UserMessage({ message }: { message: UIMessage }) {
  const text = textOf(message)
  const { copied, copy } = useCopyToClipboard()
  return (
    <Message align="end">
      <MessageContent>
        <Bubble align="end" variant="secondary">
          <BubbleContent className="whitespace-pre-wrap">{text}</BubbleContent>
        </Bubble>
        <MessageFooter reveal data-pinned={copied || undefined}>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => copy(text)}
            aria-label={copied ? 'Message copied' : 'Copy message'}
          >
            <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} aria-hidden />
          </Button>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Copied to clipboard' : ''}
          </span>
        </MessageFooter>
      </MessageContent>
    </Message>
  )
}

/**
 * The assistant's reply to one question, across all its messages. With none yet, the waiting
 * state. Once done, everything through its last activity folds behind one "Worked for" toggle,
 * leaving the answer.
 */
function AssistantReply({
  messages,
  live,
  duration,
}: {
  messages: UIMessage[]
  live: boolean
  duration?: number
}) {
  const blocks: MessageBlock[] = messages.length
    ? messages.flatMap((message, index) =>
        toBlocks(message, live && index === messages.length - 1).map((block) => ({
          ...block,
          key: `${message.id}-${block.key}`,
        })),
      )
    : toBlocks(undefined, live)
  const renderBlock = (block: MessageBlock) =>
    block.kind === 'trace' ? (
      <AssistantTrace key={block.key} steps={block.steps} />
    ) : (
      <AssistantMarkdown key={block.key} text={block.text} streaming={block.streaming} />
    )
  // Everything through the last activity block is "work"; the text after it is the answer.
  const lastTrace = blocks.map((block) => block.kind).lastIndexOf('trace')
  const workEnd = live ? 0 : lastTrace + 1

  return (
    <Message align="start">
      <MessageContent>
        {workEnd > 0 && (
          <AssistantWork duration={duration}>
            {blocks.slice(0, workEnd).map(renderBlock)}
          </AssistantWork>
        )}
        {blocks.slice(workEnd).map(renderBlock)}
      </MessageContent>
    </Message>
  )
}

function PromptForm({
  value,
  onValueChange,
  placeholder,
  textareaRef,
  isLoading,
  onSubmit,
  onStop,
  footer,
}: {
  value: string
  onValueChange: (value: string) => void
  placeholder: string
  textareaRef?: React.Ref<HTMLTextAreaElement>
  isLoading: boolean
  onSubmit: (text: string) => void
  onStop: () => void
  footer?: React.ReactNode
}) {
  const text = value.trim()

  const submit = () => {
    if (!text || isLoading) return
    onSubmit(text)
    onValueChange('')
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <InputGroup variant="prompt">
        <InputGroupTextarea
          ref={textareaRef}
          aria-label="Ask about UI skills"
          placeholder={placeholder}
          value={value}
          rows={1}
          className="max-h-48"
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              submit()
            }
          }}
        />
        <InputGroupAddon align="block-end" className="justify-between">
          <div className="flex items-center gap-1">{footer}</div>
          {isLoading ? (
            <InputGroupButton
              size="icon-sm"
              variant="default"
              aria-label="Stop generating"
              onClick={onStop}
            >
              <HugeiconsIcon icon={StopIcon} strokeWidth={2} />
            </InputGroupButton>
          ) : (
            <InputGroupButton
              type="submit"
              size="icon-sm"
              variant="send"
              aria-label="Send"
              disabled={!text}
            >
              <HugeiconsIcon icon={ArrowUp02Icon} strokeWidth={2} />
            </InputGroupButton>
          )}
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}
