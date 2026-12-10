/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import axios from '@nextcloud/axios'
import { getCurrentUser } from '@nextcloud/auth'
import { showError } from '@nextcloud/dialogs'
import { loadState } from '@nextcloud/initial-state'
import { generateUrl } from '@nextcloud/router'
import { CaptureUpdateAction, Excalidraw as ExcalidrawComponent, newElementWith } from '@nextcloud/excalidraw'
import '@excalidraw/excalidraw/index.css'
import type { ExcalidrawImperativeAPI, LibraryItems } from '@nextcloud/excalidraw/dist/types/excalidraw/types'

import { MAX_PDF_IMPORT_MB } from '../constants/pdf'
import { libraryItemsFromFiles } from '../utils/libraryItems'
import logger from '../utils/logger'
import { EMBEDDED, EMBED_MESSAGE, tellParent } from './embed'
import { factsOf } from './facts'
import type { Facts } from './facts'
import { SAMPLE, placeSamplePlan } from './samplePlan'
import { STR } from './strings'
import { PracticeTour } from './tour'
import type { Chapter } from './tour'
import './practice.scss'

const Excalidraw = memo(ExcalidrawComponent)

export const PRACTICE_CLOSE_MESSAGE = 'whiteboard-practice-close'

type Box = { x: number, y: number, w: number, h: number }
type View = { zoom: { value: number }, scrollX: number, scrollY: number }

type Choice = 'all' | Chapter

const parseChoice = (value: string | null): Choice | null =>
	value === 'all' ? 'all' : value === '1' || value === '2' || value === '3' || value === '4' ? Number(value) as Chapter : null

const closePractice = () => {
	if (window.parent !== window) {
		window.parent.postMessage({ type: PRACTICE_CLOSE_MESSAGE }, window.location.origin)
	} else {
		window.location.href = generateUrl('/apps/files')
	}
}

/** keeps a div over a part of the page, in screen px, so the tour can point at it */
const place = (ghost: HTMLElement | null, box: { x: number, y: number, w: number, h: number } | null) => {
	if (!ghost) {
		return false
	}
	if (!box) {
		ghost.hidden = true
		return false
	}
	const next = `${Math.round(box.x)},${Math.round(box.y)},${Math.round(box.w)},${Math.round(box.h)}`
	const moved = ghost.dataset.box !== next || ghost.hidden
	ghost.hidden = false
	ghost.dataset.box = next
	Object.assign(ghost.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` })
	return moved
}

/** a tree's outer ring (what Vrij Tracé measures from) */
const isTreeRing = (el: { type: string, isDeleted?: boolean, customData?: Record<string, unknown> }) =>
	!el.isDeleted && el.type === 'ellipse' && typeof el.customData?.treeRing === 'object' && el.customData.treeRing !== null

/** a bubble's tail tip as a scene box of no size */
const bubbleTip = (elements: readonly { id: string, anchor?: { x: number, y: number } }[], id: string | undefined): Box | null => {
	const anchor = id ? elements.find((el) => el.id === id)?.anchor : undefined
	return anchor ? { x: anchor.x, y: anchor.y, w: 0, h: 0 } : null
}

/** an element's box on screen, in the board's own px */
const ringBox = (
	el: { x: number, y: number, width: number, height: number } | undefined,
	appState: { zoom: { value: number }, scrollX: number, scrollY: number },
) => (el
	? {
		x: (el.x + appState.scrollX) * appState.zoom.value,
		y: (el.y + appState.scrollY) * appState.zoom.value,
		w: el.width * appState.zoom.value,
		h: el.height * appState.zoom.value,
	}
	: null)

/** elements' box in scene units, points included (a line's points can run left of or above its x, y) */
const sceneBounds = (els: readonly { x: number, y: number, width: number, height: number, points?: readonly (readonly number[])[] }[]) => {
	if (!els.length) {
		return null
	}
	let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
	for (const el of els) {
		const pts = el.points?.length ? el.points.map(([px, py]) => [el.x + px, el.y + py]) : [[el.x, el.y], [el.x + el.width, el.y + el.height]]
		for (const [px, py] of pts) {
			x0 = Math.min(x0, px)
			y0 = Math.min(y0, py)
			x1 = Math.max(x1, px)
			y1 = Math.max(y1, py)
		}
	}
	return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}

/** a scene box on screen, grown by a margin in screen px (more on top: a turn handle sits above) */
const toScreen = (b: Box | null, view: View, pad = 0, padTop = pad): Box | null => (b
	? {
		x: (b.x + view.scrollX) * view.zoom.value - pad,
		y: (b.y + view.scrollY) * view.zoom.value - padTop,
		w: b.w * view.zoom.value + 2 * pad,
		h: b.h * view.zoom.value + pad + padTop,
	}
	: null)

export default function PracticeBoard() {
	const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null)
	const initialChoice = useMemo(() => parseChoice(new URLSearchParams(window.location.search).get('chapter')), [])
	// inside another page there is no start card: that page starts the tour
	const [choosing, setChoosing] = useState(initialChoice === null && !EMBEDDED)
	const pdfApiUrl = useMemo(() => loadState('whiteboard', 'pdfApiUrl', '') || undefined, [])
	const vrijTraceEnabled = useMemo(() => loadState<boolean>('whiteboard', 'vrijTraceEnabled', false) === true, [])
	const vrijTraceUser = useMemo(() => {
		const user = getCurrentUser()
		return { uid: user?.uid ?? '', name: user?.displayName || user?.uid || '' }
	}, [])

	const pageGhost = useRef<HTMLDivElement>(null)
	const barGhost = useRef<HTMLDivElement>(null)
	const treeGhost = useRef<HTMLDivElement>(null)
	const anchorGhost = useRef<HTMLDivElement>(null)
	const symbolGhost = useRef<HTMLDivElement>(null)
	const factsRef = useRef<Facts>(factsOf([], { selectedElementIds: {}, activeTool: { type: 'selection' } }))
	const tourRef = useRef<PracticeTour | null>(null)
	const startedRef = useRef(false)

	// the user's library (bundled In Zicht items first), read only
	useEffect(() => {
		if (!api) {
			return
		}
		axios.get(generateUrl('/apps/whiteboard/practice/library'))
			.then(({ data }) => api.updateLibrary({ libraryItems: libraryItemsFromFiles(data.data) as LibraryItems }))
			.catch((error) => logger.error('[Practice] library could not be loaded', error))
	}, [api])

	const tourContext = useMemo(() => ({
		ended: () => tellParent({ type: EMBED_MESSAGE.tour, running: false }),
		placeSample: async () => {
			if (!api) {
				return
			}
			try {
				await placeSamplePlan(api)
			} catch (error) {
				logger.error('[Practice] sample plan', error)
				showError(STR.loadFailed)
			}
		},
		clearBoard: () => {
			if (!api) {
				return
			}
			// an import still uploading or converting would add its pages later
			document.querySelector<HTMLButtonElement>('.PdfImportPlaceholder__cancel')?.click()
			api.setActiveTool({ type: 'selection' })
			api.updateScene({
				elements: api.getSceneElementsIncludingDeleted().map((el) => (el.isDeleted ? el : newElementWith(el, { isDeleted: true }))),
				appState: { selectedElementIds: {}, selectedGroupIds: {}, openSidebar: null },
				// not undoable: Ctrl+Z must not bring the old drawing back under the new one
				captureUpdate: CaptureUpdateAction.NEVER,
			})
		},
		redoCalibration: () => {
			if (!api) {
				return
			}
			api.updateScene({
				elements: api.getSceneElementsIncludingDeleted().map((el) => {
					if (el.customData?.isPdf && el.customData.pdfCmPerPx) {
						const customData = { ...el.customData }
						delete customData.pdfCmPerPx
						return newElementWith(el, { customData })
					}
					return el.customData?.tool === 'ruler' && !el.isDeleted ? newElementWith(el, { isDeleted: true }) : el
				}),
			})
			api.setActiveTool({ type: 'custom', customType: 'ruler' })
		},
		showOverview: () => {
			api?.updateScene({ appState: { openSidebar: { name: 'default', tab: 'vrijtrace' } } })
		},
		pickVrijTrace: () => {
			if (api && factsRef.current.tool !== 'vrijtrace') {
				api.setActiveTool({ type: 'custom', customType: 'vrijtrace' })
			}
		},
		pickSelection: () => {
			api?.setActiveTool({ type: 'selection' })
		},
		selectTrench: () => {
			if (!api) {
				return
			}
			if (factsRef.current.tool !== 'vrijtrace') {
				api.setActiveTool({ type: 'custom', customType: 'vrijtrace' })
			}
			const line = api.getSceneElements().find((el) => el.type === 'line' && el.customData?.tool === 'trench')
			if (line) {
				api.updateScene({ appState: { selectedElementIds: { [line.id]: true } } })
			}
		},
		selectTree: () => {
			if (!api) {
				return
			}
			api.setActiveTool({ type: 'selection' })
			const ring = api.getSceneElements().find(isTreeRing)
			if (ring) {
				api.updateScene({ appState: { selectedElementIds: { [ring.id]: true } } })
			}
		},
		selectRuler: () => {
			if (!api) {
				return
			}
			const ruler = api.getSceneElements().find((el) => el.type === 'line' && el.customData?.tool === 'ruler')
			api.setActiveTool({ type: 'selection' })
			if (ruler) {
				api.updateScene({ appState: { selectedElementIds: { [ruler.id]: true } } })
			}
		},
		closeSidebar: () => {
			api?.updateScene({ appState: { openSidebar: null } })
		},
		selectBubble: () => {
			const bubble = factsRef.current.bubble
			if (!api || !bubble) {
				return
			}
			api.setActiveTool({ type: 'selection' })
			api.updateScene({ appState: { selectedElementIds: { [bubble.id]: true } } })
		},
		openLibrary: () => {
			api?.updateScene({ appState: { openSidebar: { name: 'default', tab: 'library' } } })
		},
		selectSymbol: () => {
			const symbol = factsRef.current.symbol
			if (!api || !symbol) {
				return
			}
			api.setActiveTool({ type: 'selection' })
			api.updateScene({
				appState: {
					selectedElementIds: Object.fromEntries(symbol.ids.map((id) => [id, true])),
					selectedGroupIds: symbol.groupId ? { [symbol.groupId]: true } : {},
				},
			})
		},
	}), [api])

	const start = useCallback(async (choice: Choice) => {
		if (!api) {
			return
		}
		setChoosing(false)
		const chapters = (choice === 'all' ? [1, 2, 3, 4] as Chapter[] : [choice])
			.filter((ch) => ch !== 3 || vrijTraceEnabled)
		if (!chapters.length) {
			return
		}
		// a later chapter starts from the sample plan, as if the earlier ones were done
		if (chapters[0] >= 2) {
			try {
				await placeSamplePlan(api, chapters[0] >= 3)
			} catch (error) {
				logger.error('[Practice] sample plan', error)
				showError(STR.loadFailed)
				return
			}
		} else {
			// chapter 1 starts from an empty board (inside another page the sample drawing is already on it)
			tourContext.clearBoard()
		}
		tourRef.current?.destroy()
		tourRef.current = new PracticeTour(tourContext, factsRef.current)
		tellParent({ type: EMBED_MESSAGE.tour, running: true })
		// let the scene settle before the first highlight
		setTimeout(() => tourRef.current?.start(chapters), 300)
	}, [api, tourContext, vrijTraceEnabled])

	// opened with a chapter (from the welcome card): start straight away
	useEffect(() => {
		if (api && initialChoice && !startedRef.current) {
			startedRef.current = true
			start(initialChoice)
		}
	}, [api, initialChoice, start])

	// inside another page: the sample drawing on the board straight away, calibrated,
	// so drawing and measuring work without the tour; then the page may start one
	useEffect(() => {
		if (!EMBEDDED || !api || initialChoice || startedRef.current) {
			return
		}
		startedRef.current = true
		placeSamplePlan(api, true)
			// nothing selected: a quiet board, without the selection's panel and hints
			.then(() => api.updateScene({ appState: { selectedElementIds: {} } }))
			.catch((error) => logger.error('[Practice] sample plan', error))
			.finally(() => tellParent({ type: EMBED_MESSAGE.ready }))
	}, [api, initialChoice])

	// inside another page: that page starts and stops the tour
	useEffect(() => {
		if (!EMBEDDED) {
			return
		}
		const onMessage = (event: MessageEvent) => {
			if (event.origin !== window.location.origin || event.source !== window.parent) {
				return
			}
			if (event.data?.type === EMBED_MESSAGE.start) {
				start(parseChoice(String(event.data.chapter ?? 'all')) ?? 'all')
			} else if (event.data?.type === EMBED_MESSAGE.stop) {
				tourRef.current?.destroy()
				tellParent({ type: EMBED_MESSAGE.tour, running: false })
			}
		}
		window.addEventListener('message', onMessage)
		return () => window.removeEventListener('message', onMessage)
	}, [start])

	// dialogs come and go without a change of the scene
	useEffect(() => {
		const timer = setInterval(() => tourRef.current?.update(factsRef.current), 400)
		return () => {
			clearInterval(timer)
			tourRef.current?.destroy()
		}
	}, [])

	/**
	 * Every PDF page on the practice board stays where it landed: still
	 * selectable for the ruler and Vrij Tracé, but a stray drag cannot move,
	 * resize or turn it (that would throw the tour off). Pages of the user's
	 * own PDF are pinned once the import is over: while it runs it still sizes
	 * the pages it placed, and a copy made in between would lose that size.
	 */
	const pinPages = useCallback((elements: ReturnType<ExcalidrawImperativeAPI['getSceneElementsIncludingDeleted']>, importing: boolean) => {
		const loose = elements.filter((el) => !el.isDeleted && el.type === 'image' && el.customData?.isPdf && !el.customData?.pinned)
		if (!api || importing || loose.length === 0) {
			return
		}
		const ids = new Set(loose.map((el) => el.id))
		// not from inside onChange itself
		queueMicrotask(() => api.updateScene({
			elements: api.getSceneElementsIncludingDeleted().map((el) => (ids.has(el.id) && !el.customData?.pinned
				? newElementWith(el, { customData: { ...el.customData, pinned: true } })
				: el)),
			captureUpdate: CaptureUpdateAction.NEVER,
		}))
	}, [api])

	const onChange = useCallback((elements, appState) => {
		const facts = factsOf(elements, appState)
		factsRef.current = facts
		pinPages(elements, facts.importing)
		const page = facts.page && elements.find((el) => el.id === facts.page!.id)
		const zoom = appState.zoom.value
		const box = page
			? {
				x: (page.x + appState.scrollX) * zoom,
				y: (page.y + appState.scrollY) * zoom,
				w: page.width * zoom,
				h: page.height * zoom,
			}
			: null
		const bar = SAMPLE.scaleBar
		const moved = [
			place(pageGhost.current, box),
			// the scale bar and its numbers, with a little room around them
			place(barGhost.current, box && facts.page?.isSample
				? {
					x: box.x + (bar.x0 - 0.02) * box.w,
					y: box.y + (bar.y0 - 0.02) * box.h,
					w: (bar.x1 - bar.x0 + 0.04) * box.w,
					h: (bar.y1 - bar.y0 + 0.07) * box.h,
				}
				: null),
			place(treeGhost.current, ringBox(elements.find(isTreeRing), appState)),
			// the dot at the tip of the first bubble's tail
			place(anchorGhost.current, toScreen(bubbleTip(elements, facts.bubble?.id), appState, 14)),
			// the Gevelinvoer, with room above it for its turn handle
			place(symbolGhost.current, toScreen(sceneBounds(elements.filter((el) => facts.symbol?.ids.includes(el.id))), appState, 12, 34)),
		].some(Boolean)
		tourRef.current?.update(facts)
		if (moved) {
			tourRef.current?.refresh()
		}
	}, [pinPages])

	const chapters: Chapter[] = vrijTraceEnabled ? [1, 2, 3, 4] : [1, 2, 4]

	return (
		<div className="practice">
			{/* on <body>, above the tour's overlay, so Close always works; a spacer keeps its room.
			    Inside another page that page has the band and the way out. */}
			{!EMBEDDED && <div className="practice__band-space" />}
			{!EMBEDDED && createPortal(
				<div className="practice__band">
					<span><b>{STR.band}</b> · {STR.bandNote}</span>
					<button type="button" className="practice__close" data-practice-close onClick={closePractice}>
						{STR.close}
					</button>
				</div>,
				document.body,
			)}
			<div className="practice__board">
				<Excalidraw
					excalidrawAPI={setApi}
					onChange={onChange}
					pdfApiUrl={pdfApiUrl}
					maxPdfFileSizeMB={MAX_PDF_IMPORT_MB}
					vrijTraceEnabled={vrijTraceEnabled}
					personalLibrary={false}
					// one page is enough to practise on, and keeps the tour simple
					pdfMaxPages={1}
					vrijTraceUser={vrijTraceUser}
					// light and English for now, whatever the user's theme and language: the tour's text is English
					theme="light"
					name={STR.band}
					langCode="en"
					UIOptions={{
						canvasActions: {
							loadScene: false,
							saveToActiveFile: false,
							export: false,
							saveAsImage: false,
						},
					}}
				/>
				<div className="practice__ghost" data-practice-ghost="page" ref={pageGhost} hidden />
				<div className="practice__ghost" data-practice-ghost="bar" ref={barGhost} hidden />
				<div className="practice__ghost" data-practice-ghost="tree" ref={treeGhost} hidden />
				<div className="practice__ghost" data-practice-ghost="anchor" ref={anchorGhost} hidden />
				<div className="practice__ghost" data-practice-ghost="symbol" ref={symbolGhost} hidden />
				{choosing && (
					<div className="practice__start" role="dialog" aria-labelledby="practice-start-title">
						<h2 id="practice-start-title">{STR.start.title}</h2>
						<p>{STR.start.intro}</p>
						<div className="practice__choices">
							<button type="button" className="practice__choice practice__choice--primary" disabled={!api} onClick={() => start('all')}>
								{STR.start.all}<small>{STR.start.allNote}</small>
							</button>
							{chapters.map((ch) => (
								<button key={ch} type="button" className="practice__choice" disabled={!api} onClick={() => start(ch)}>
									<span className="practice__num">{ch}</span>{STR.chapters[ch]}
								</button>
							))}
							<button type="button" className="practice__choice practice__choice--quiet" onClick={() => setChoosing(false)}>
								{STR.start.free}<small>{STR.start.freeNote}</small>
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	)
}
