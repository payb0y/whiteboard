/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { driver } from 'driver.js'
import type { Driver, DriveStep, PopoverDOM } from 'driver.js'
import 'driver.js/dist/driver.css'

import { SCALE_TOLERANCE, barLengthM, scaleDeviation } from './facts'
import type { Facts } from './facts'
import { EMBEDDED } from './embed'
import { SAMPLE, sampleCmPerPx } from './samplePlan'
import { STR } from './strings'
import { backIndex, holdsForReview, moveOn, nextIndex } from './stepFlow'

export type Chapter = 1 | 2 | 3 | 4

export type TourContext = {
	placeSample: () => Promise<void>
	/** start again from an empty board: stop an import, remove the drawing and everything on it */
	clearBoard: () => void
	/** forget the scale and the ruler lines, and pick the ruler again */
	redoCalibration: () => void
	/** show the Vrij Tracé tab in the sidebar */
	showOverview: () => void
	/** pick Vrij Tracé again (placing a library item switches to selection) */
	pickVrijTrace: () => void
	/** the selection tool, to click a tree (Vrij Tracé would start a sleuf) */
	pickSelection: () => void
	/** select the first sleuf with Vrij Tracé on: the bar's settings change it */
	selectTrench: () => void
	/** select the first tree: its card shows in the sidebar */
	selectTree: () => void
	/** select the first ruler line, so its Stroke colours show in the panel */
	selectRuler: () => void
	/** close the sidebar, so the toolbar has room for the text bubble */
	closeSidebar: () => void
	/** select the first text bubble: its tail's dot shows */
	selectBubble: () => void
	/** the tour ended: Done on its last step, or Stop on a board inside another page */
	ended?: () => void
	/** open the library tab of the sidebar */
	openLibrary: () => void
	/** select the placed Gevelinvoer: its turn handle shows */
	selectSymbol: () => void
}

/** what a step's own buttons may do with the tour */
type TourHandle = {
	ctx: TourContext
	goTo: (id: string | undefined) => void
}

type Step = {
	id: string
	/** 0: the closing step, in every tour */
	ch: Chapter | 0
	target: () => Element | null
	title: string
	text: (f: Facts) => string
	/** shown under the text of a step the user has to do */
	doIt?: string
	side?: 'top' | 'right' | 'bottom' | 'left'
	align?: 'start' | 'center' | 'end'
	/**
	 * For steps the user has to do: where to go once the facts say it is
	 * done ('next', or a step id), or null to stay. `entry` is the facts as
	 * the step began, for steps that wait for a change. Steps without it have
	 * a Next button.
	 */
	advance?: (f: Facts, entry: Facts) => string | null
	/** changes when the step's text should be shown again */
	textKey?: (f: Facts) => string
	render?: (popover: PopoverDOM, f: Facts, tour: TourHandle) => void
	onEnter?: (ctx: TourContext) => void
	/** the overlay lets clicks and drags through (drop a tree on the drawing, move it) */
	free?: boolean
	/** it only shows while something happens (a conversion, a dialog): Back and Next skip it */
	transient?: true
}

const q = (selector: string) => () => document.querySelector(selector)
/**
 * A toolbar tool: Ruler and Vrij Tracé carry their test id on a hidden radio
 * input, so point at the label around it, which is the visible button.
 */
const toolButton = (testId: string) => () => {
	const el = document.querySelector(`[data-testid="${testId}"]`)
	return el?.closest('label') ?? el
}
const dialogOpen = () => !!document.querySelector('[data-testid="ruler-calibration"]')
/** a group of the Vrij Tracé bar, by its caption ("1 Uitlijnen") */
const barGroup = (caption: string) => q(`.vt-group[aria-label="${caption}"]`)
/** zones activated for the sleuven as they are now (not a concept) */
const zonesConfirmed = () => document.querySelector('[data-testid="vt-activate"]')?.getAttribute('aria-pressed') === 'true'
const snapped = () => !!document.querySelector('[data-testid="vt-snap-90"][aria-pressed="true"], [data-testid="vt-snap-45"][aria-pressed="true"]')
const treeCard = q('[data-testid="vt-selected-tree"]')

const AREA_CLASS = 'practice-tour__area'
/**
 * A width field opens its slider below itself when clicked. Point at an area
 * that takes in the field and the room its slider needs, so the slider is not
 * dimmed and the popover goes below it instead of over it.
 */
const withSlider = (base: Element | null | undefined, field: Element | null | undefined) => {
	if (!base) {
		return null
	}
	let area = document.querySelector<HTMLElement>(`.${AREA_CLASS}`)
	if (!area) {
		area = document.createElement('div')
		area.className = AREA_CLASS
		document.body.appendChild(area)
	}
	const r = base.getBoundingClientRect()
	const f = (field ?? base).getBoundingClientRect()
	const open = field?.querySelector('.vt-pop:not([hidden])')?.getBoundingClientRect()
	// where the slider opens (vrijtrace.scss .vt-pop: 8 px left of the field, 15rem wide, ~110 px high)
	const pop = open ?? { left: f.left - 8, right: f.left + 232, bottom: f.bottom + 120 }
	const left = Math.min(r.left, pop.left)
	const right = Math.max(r.right, pop.right)
	const bottom = Math.max(r.bottom, pop.bottom)
	Object.assign(area.style, { left: `${left}px`, top: `${r.top}px`, width: `${right - left}px`, height: `${bottom - r.top}px` })
	return area
}
const widthField = (testId: string) => document.querySelector(`[data-testid="${testId}"]`)?.closest('.vt-range')
const lineChanged = (f: Facts, entry: Facts, keys: (keyof NonNullable<Facts['line']>)[]) =>
	!!f.line && !!entry.line && keys.some((k) => f.line![k] !== entry.line![k])
const sidebarOpen = () => !!document.querySelector('.default-sidebar')
/** the colours above Stroke in the shape panel (the first row of its actions) */
const strokePicker = () => document.querySelector('.selected-shape-actions > div:first-child .color-picker-container')
	?? document.querySelector('.selected-shape-actions > div:first-child')
/** the text bubble tool, in the toolbar or (little room) under its More button */
const bubbleTool = () => toolButton('toolbar-text-bubble')() ?? document.querySelector('[data-testid="toolbar-more"]')

const button = (label: string, note: string, onClick: () => void, primary = false) => {
	const b = document.createElement('button')
	b.type = 'button'
	b.className = primary ? 'practice-tour__choice practice-tour__choice--primary' : 'practice-tour__choice'
	b.innerHTML = `${label}<small>${note}</small>`
	b.onclick = onClick
	return b
}

const STEPS: Step[] = [
	{
		id: 'pdf',
		ch: 1,
		target: q('[data-testid="toolbar-pdf-import"]'),
		side: 'bottom',
		align: 'start',
		title: STR.steps.pdf.title,
		text: () => STR.steps.pdf.text,
		advance: (f) => (f.page && !f.importing ? 'page' : f.importing ? 'converting' : null),
		// back here (Back, or a cancelled import): an empty board, so choosing again does not add a second drawing
		onEnter: (ctx) => ctx.clearBoard(),
		render: (popover, _f, tour) => {
			const box = document.createElement('div')
			box.className = 'practice-tour__choices'
			box.append(
				button(STR.steps.pdf.own, STR.steps.pdf.ownNote, () => {
					(document.querySelector('[data-testid="toolbar-pdf-import"]') as HTMLElement | null)?.click()
				}, true),
				button(STR.steps.pdf.sample, STR.steps.pdf.sampleNote, () => { tour.ctx.placeSample() }),
			)
			popover.description.appendChild(box)
		},
	},
	{
		id: 'converting',
		ch: 1,
		transient: true,
		target: q('.PdfImportPlaceholder'),
		side: 'right',
		title: STR.steps.converting.title,
		text: () => STR.steps.converting.text,
		// cancelled: back to the start of the chapter
		advance: (f) => (f.page && !f.importing ? 'next' : !f.importing && !f.importFailed && !f.page ? 'pdf' : null),
	},
	{
		id: 'page',
		ch: 1,
		target: q('[data-practice-ghost="page"]'),
		side: 'right',
		title: STR.steps.page.title,
		text: () => STR.steps.page.text,
	},
	{
		id: 'ruler',
		ch: 2,
		target: toolButton('toolbar-ruler'),
		side: 'bottom',
		title: STR.steps.ruler.title,
		text: (f) => (f.pageSelected ? STR.steps.ruler.text : STR.steps.ruler.selectFirst),
		textKey: (f) => String(f.pageSelected),
		doIt: STR.steps.ruler.doIt,
		advance: (f) => (f.tool === 'ruler' ? 'next' : null),
	},
	{
		id: 'measure',
		ch: 2,
		target: () => document.querySelector('[data-practice-ghost="bar"]:not([hidden])')
			?? document.querySelector('[data-practice-ghost="page"]'),
		side: 'top',
		align: 'start',
		title: STR.steps.measure.title,
		text: (f) => (f.page?.isSample ? STR.steps.measure.sample : STR.steps.measure.own),
		doIt: STR.steps.measure.doIt,
		advance: (f) => (f.calibrated ? 'scale' : dialogOpen() ? 'next' : null),
	},
	{
		id: 'calibrate',
		ch: 2,
		transient: true,
		target: q('[data-testid="ruler-calibration"]'),
		side: 'right',
		title: STR.steps.calibrate.title,
		text: () => STR.steps.calibrate.text,
		doIt: STR.steps.calibrate.doIt,
		// "Niet nu" closes the dialog without a scale: measure again
		advance: (f) => (f.calibrated ? 'next' : dialogOpen() ? null : 'ruler'),
	},
	{
		id: 'scale',
		ch: 2,
		target: q('[data-practice-ghost="page"]'),
		side: 'right',
		title: STR.steps.scale.title,
		text: (f) => {
			if (!f.page?.isSample) {
				return STR.steps.scale.own
			}
			const off = scaleDeviation(f.page.cmPerPx, sampleCmPerPx())
			return off !== null && off > SCALE_TOLERANCE
				? STR.steps.scale.wrong(barLengthM(f.page.cmPerPx!, sampleCmPerPx(), SAMPLE.scaleBar.metres).toFixed(1))
				: STR.steps.scale.good
		},
		render: (popover, f, tour) => {
			const off = f.page?.isSample ? scaleDeviation(f.page.cmPerPx, sampleCmPerPx()) : null
			if (off === null || off <= SCALE_TOLERANCE) {
				return
			}
			// a wrong scale on the sample: measure again before going on
			popover.nextButton.style.display = 'none'
			const box = document.createElement('div')
			box.className = 'practice-tour__choices'
			box.append(button(STR.steps.scale.redo, '', () => {
				tour.ctx.redoCalibration()
				tour.goTo('measure')
			}, true))
			popover.description.appendChild(box)
		},
	},
	{
		id: 'colour',
		ch: 2,
		target: () => strokePicker() ?? document.querySelector('[data-practice-ghost="page"]'),
		// the custom colour opens a picker beside the panel
		free: true,
		side: 'right',
		align: 'start',
		title: STR.steps.colour.title,
		text: () => (strokePicker() ? STR.steps.colour.text : STR.steps.colour.selectFirst),
		textKey: () => String(!!strokePicker()),
		doIt: STR.steps.colour.doIt,
		advance: (f, entry) => (f.rulerColors && entry.rulerColors && f.rulerColors !== entry.rulerColors ? 'next' : null),
		onEnter: (ctx) => ctx.selectRuler(),
	},
	{
		id: 'vt',
		ch: 3,
		target: toolButton('toolbar-vrijtrace'),
		side: 'bottom',
		title: STR.steps.vt.title,
		text: (f) => (f.pageSelected ? STR.steps.vt.text : STR.steps.ruler.selectFirst.replace('<b>Ruler</b>', '<b>Vrij Tracé</b>')),
		textKey: (f) => String(f.pageSelected),
		doIt: STR.steps.vt.doIt,
		advance: (f) => (f.tool === 'vrijtrace' ? 'next' : null),
	},
	{
		id: 'snap',
		ch: 3,
		target: barGroup('1 Uitlijnen'),
		side: 'bottom',
		align: 'start',
		title: STR.steps.snap.title,
		text: () => STR.steps.snap.text,
		doIt: STR.steps.snap.doIt,
		advance: () => (snapped() ? 'next' : null),
	},
	{
		id: 'trench',
		ch: 3,
		target: q('[data-practice-ghost="page"]'),
		side: 'left',
		title: STR.steps.trench.title,
		text: () => STR.steps.trench.text,
		doIt: STR.steps.trench.doIt,
		advance: (f) => (f.trenches > 0 ? 'next' : null),
	},
	{
		id: 'wider',
		ch: 3,
		target: () => withSlider(widthField('vt-width-input'), widthField('vt-width-input')),
		free: true,
		side: 'bottom',
		align: 'start',
		title: STR.steps.wider.title,
		text: () => STR.steps.wider.text,
		doIt: STR.steps.wider.doIt,
		advance: (f, entry) => (lineChanged(f, entry, ['width']) ? 'next' : null),
	},
	{
		id: 'reference',
		ch: 3,
		target: q('[data-testid="vt-reference"]'),
		side: 'bottom',
		title: STR.steps.reference.title,
		text: () => STR.steps.reference.text,
		doIt: STR.steps.reference.doIt,
		advance: (f, entry) => (lineChanged(f, entry, ['reference']) ? 'next' : null),
	},
	{
		id: 'library',
		ch: 3,
		// with the sidebar open (Vrij Tracé shows it), its library tab
		target: () => (sidebarOpen()
			? document.querySelector('[data-testid="sidebar-tab-library"]')
			: document.querySelector('.default-sidebar-trigger')),
		textKey: () => String(sidebarOpen()),
		side: 'left',
		title: STR.steps.library.title,
		text: () => STR.steps.library.text,
		doIt: STR.steps.library.doIt,
		advance: (f) => (f.libraryOpen ? 'next' : null),
	},
	{
		id: 'tree',
		ch: 3,
		target: q('[data-item-id="inzicht-boom-c1-zonder"]'),
		free: true,
		side: 'left',
		title: STR.steps.tree.title,
		text: () => STR.steps.tree.text,
		doIt: STR.steps.tree.doIt,
		advance: (f) => (f.trees > 0 ? 'next' : null),
	},
	{
		id: 'zones',
		ch: 3,
		target: () => document.querySelector('[data-testid="vt-activate"]') ?? toolButton('toolbar-vrijtrace')(),
		textKey: () => String(!!document.querySelector('[data-testid="vt-activate"]')),
		free: true,
		side: 'bottom',
		align: 'end',
		title: STR.steps.zones.title,
		text: () => (document.querySelector('[data-testid="vt-activate"]') ? STR.steps.zones.text : STR.steps.zones.pickTool),
		doIt: STR.steps.zones.doIt,
		advance: () => (zonesConfirmed() ? 'next' : null),
		onEnter: (ctx) => ctx.pickVrijTrace(),
	},
	{
		id: 'treeClick',
		ch: 3,
		target: q('[data-practice-ghost="tree"]:not([hidden])'),
		side: 'right',
		title: STR.steps.treeClick.title,
		text: () => STR.steps.treeClick.text,
		doIt: STR.steps.treeClick.doIt,
		advance: () => (treeCard() ? 'next' : null),
		onEnter: (ctx) => ctx.pickSelection(),
	},
	{
		id: 'card',
		ch: 3,
		target: treeCard,
		side: 'left',
		title: STR.steps.card.title,
		text: () => STR.steps.card.text,
	},
	{
		id: 'redSide',
		ch: 3,
		target: q('[data-testid="vt-red-side"]'),
		side: 'bottom',
		title: STR.steps.redSide.title,
		text: () => STR.steps.redSide.text,
		doIt: STR.steps.redSide.doIt,
		advance: (f, entry) => (lineChanged(f, entry, ['redSide']) ? 'next' : null),
		onEnter: (ctx) => ctx.selectTrench(),
	},
	{
		id: 'work',
		ch: 3,
		target: () => withSlider(barGroup('4 Werkruimte')(), widthField('vt-work-width-input')),
		free: true,
		side: 'bottom',
		align: 'end',
		title: STR.steps.work.title,
		text: () => STR.steps.work.text,
		doIt: STR.steps.work.doIt,
		advance: (f, entry) => (lineChanged(f, entry, ['workWidth', 'workSide']) ? 'next' : null),
		onEnter: (ctx) => ctx.selectTrench(),
	},
	{
		id: 'reactivate',
		ch: 3,
		target: q('[data-testid="vt-activate"]'),
		side: 'bottom',
		align: 'end',
		title: STR.steps.reactivate.title,
		text: () => STR.steps.reactivate.text,
		doIt: STR.steps.reactivate.doIt,
		advance: () => (zonesConfirmed() ? 'next' : null),
	},
	{
		id: 'treeAgain',
		ch: 3,
		target: treeCard,
		side: 'left',
		title: STR.steps.treeAgain.title,
		text: () => STR.steps.treeAgain.text,
		onEnter: (ctx) => ctx.selectTree(),
	},
	{
		id: 'overview',
		ch: 3,
		target: q('[data-testid="vt-overview"]'),
		side: 'left',
		title: STR.steps.overview.title,
		text: () => STR.steps.overview.text,
		onEnter: (ctx) => ctx.showOverview(),
	},
	{
		id: 'bubbleTool',
		ch: 4,
		target: bubbleTool,
		// under the More button the tool sits in a menu beside the highlight
		free: true,
		side: 'bottom',
		title: STR.steps.bubbleTool.title,
		text: () => STR.steps.bubbleTool.text,
		doIt: STR.steps.bubbleTool.doIt,
		advance: (f) => (f.tool === 'textbubble' || f.bubble ? 'next' : null),
		onEnter: (ctx) => ctx.closeSidebar(),
	},
	{
		id: 'bubbleWrite',
		ch: 4,
		target: q('[data-practice-ghost="page"]'),
		// the bubble opens beside the spot, maybe outside the highlight; click anywhere to finish
		free: true,
		side: 'left',
		title: STR.steps.bubbleWrite.title,
		// one text, no textKey: showing the step again would take the focus from the text being typed
		text: () => STR.steps.bubbleWrite.text,
		doIt: STR.steps.bubbleWrite.doIt,
		advance: (f) => (f.bubble?.hasText && !f.editingText ? 'next' : null),
	},
	{
		id: 'bubbleTail',
		ch: 4,
		target: q('[data-practice-ghost="anchor"]:not([hidden])'),
		free: true,
		side: 'bottom',
		title: STR.steps.bubbleTail.title,
		text: () => STR.steps.bubbleTail.text,
		doIt: STR.steps.bubbleTail.doIt,
		advance: (f, entry) => (f.bubble && entry.bubble && f.bubble.anchor !== entry.bubble.anchor ? 'next' : null),
		onEnter: (ctx) => ctx.selectBubble(),
	},
	{
		id: 'symbol',
		ch: 4,
		target: () => document.querySelector('[data-item-id="inzicht-gevelinvoer"]')
			?? document.querySelector('[data-testid="sidebar-tab-library"]'),
		free: true,
		side: 'left',
		title: STR.steps.symbol.title,
		text: () => STR.steps.symbol.text,
		doIt: STR.steps.symbol.doIt,
		advance: (f) => (f.symbol ? 'next' : null),
		onEnter: (ctx) => ctx.openLibrary(),
	},
	{
		id: 'turn',
		ch: 4,
		target: q('[data-practice-ghost="symbol"]:not([hidden])'),
		free: true,
		side: 'right',
		title: STR.steps.turn.title,
		text: () => STR.steps.turn.text,
		doIt: STR.steps.turn.doIt,
		advance: (f, entry) => (f.symbol && entry.symbol && Math.abs(f.symbol.angle - entry.symbol.angle) > 0.01 ? 'next' : null),
		onEnter: (ctx) => ctx.selectSymbol(),
	},
	{
		id: 'final',
		ch: 0,
		target: q('[data-practice-close]'),
		side: 'bottom',
		align: 'end',
		title: EMBEDDED ? STR.steps.final.embeddedTitle : STR.steps.final.title,
		text: () => (EMBEDDED ? STR.steps.final.embeddedText : STR.steps.final.text),
	},
]

const FREE_CLASS = 'practice-tour--free'
/**
 * The mouse let go (a drag from the library ends with dragend or drop, not
 * pointerup). Not blur: caught on the way down it fires for every element
 * losing the focus, and the board moves the focus on pointerdown.
 */
const RELEASE_EVENTS = ['pointerup', 'pointercancel', 'dragend', 'drop']

const chapterLabel = (ch: Chapter | 0) => (ch ? STR.chapters[ch] : STR.steps.final.chapter)

export class PracticeTour {

	private drv: Driver | null = null
	private steps: Step[] = []
	private facts: Facts
	private moving = false
	private shownKey = ''
	/** the facts as the current step began */
	private entry: Facts
	private keeper: MutationObserver | null = null
	/** the furthest step the user has reached, and whether they have gone back since */
	private furthest = 0
	private wentBack = false
	/** the current step was done already when the user came back to it: it waits for Next */
	private review = false
	/** the mouse is down: a turn or a drag counts once it is let go */
	private pressed = false
	private readonly onPress = () => { this.pressed = true }
	private readonly onRelease = () => {
		if (!this.pressed) {
			return
		}
		this.pressed = false
		// the board's last change lands with the release: look again just after it
		setTimeout(() => this.update(this.facts), 60)
	}

	/** the window lost the focus (another app): a release may never come */
	private readonly onWindowBlur = (event: FocusEvent) => {
		if (event.target === window) {
			this.onRelease()
		}
	}

	constructor(public readonly ctx: TourContext, initial: Facts) {
		this.facts = initial
		this.entry = initial
	}

	get active() {
		return !!this.drv?.isActive()
	}

	start(chapters: Chapter[]) {
		this.destroy()
		this.steps = STEPS.filter((s) => s.ch === 0 || chapters.includes(s.ch as Chapter))
		const steps: DriveStep[] = this.steps.map((s, i) => {
			const step: DriveStep = {
				popover: {
					// driver.js hides an empty title or text; fill() writes the real ones
					title: s.title,
					description: ' ',
					side: s.side,
					align: s.align,
					// Back on every step but the first; fill() hides Next on a step the user has to do
					showButtons: i === 0 ? ['next'] : ['next', 'previous'],
				},
			}
			// driver.js 1.3.1 takes an element, not a function: look it up when the step is shown
			Object.defineProperty(step, 'element', { get: () => s.target() ?? undefined, enumerable: true })
			return step
		})
		this.drv = driver({
			steps,
			showProgress: true,
			progressText: STR.buttons.progress,
			nextBtnText: STR.buttons.next,
			prevBtnText: STR.buttons.prev,
			doneBtnText: STR.buttons.done,
			popoverClass: 'practice-tour',
			overlayColor: '#17162a',
			overlayOpacity: 0.45,
			// 36 px tool buttons + 4 px stays inside the 44 px toolbar instead of poking out of it
			stagePadding: 4,
			stageRadius: 8,
			// arrow keys would skip the steps the user has to do
			allowKeyboardControl: false,
			// no ×, no Escape, no click beside the highlight ending the tour by accident:
			// the practice board's Close is the way out, Done ends it
			allowClose: false,
			onPopoverRender: (popover, { state }) => this.fill(popover, state.activeIndex ?? 0),
			onPrevClick: () => this.back(),
			// Next goes the same way as a done step: prepare, then wait for the target
			onNextClick: (_el, _step, { state }) => {
				const next = nextIndex(this.steps, state.activeIndex ?? 0)
				if (next !== null) {
					this.goTo(this.steps[next].id)
				} else {
					this.destroy()
					this.ctx.ended?.()
				}
			},
			// a jump between steps can leave the old element marked (and clickable)
			// driver.js is about to move its mark: stop keeping it on the old element
			onHighlightStarted: () => this.keepMarked(null),
			onHighlighted: (el) => {
				document.querySelectorAll('.driver-active-element').forEach((other) => {
					if (other !== el) {
						other.classList.remove('driver-active-element', 'driver-no-interaction')
						;['aria-haspopup', 'aria-expanded', 'aria-controls'].forEach((a) => other.removeAttribute(a))
					}
				})
				this.keepMarked(el ?? null)
			},
		})
		this.furthest = 0
		this.wentBack = false
		this.enter(0)
		window.addEventListener('pointerdown', this.onPress, true)
		for (const type of RELEASE_EVENTS) {
			window.addEventListener(type, this.onRelease, true)
		}
		window.addEventListener('blur', this.onWindowBlur)
		this.drv.drive()
	}

	/** a step begins: remember the facts as they are, and whether it is a step revisited */
	private enter(index: number) {
		const s = this.steps[index]
		this.entry = this.facts
		this.review = !!s?.advance && holdsForReview({
			index,
			furthest: this.furthest,
			wentBack: this.wentBack,
			doneOnEntry: () => s.advance!(this.facts, this.facts),
		})
		if (index > this.furthest) {
			this.furthest = index
			this.wentBack = false
		}
	}

	/** Back: the step before, to do it again */
	private back() {
		const index = backIndex(this.steps, this.drv?.getActiveIndex() ?? 0)
		if (index === null) {
			return
		}
		this.wentBack = true
		this.goTo(this.steps[index].id)
	}

	/** fills a step's popover from the current facts (only the tour's own fixed text goes in as HTML) */
	private fill(popover: PopoverDOM, index: number) {
		const s = this.steps[index]
		if (!s) {
			return
		}
		this.shownKey = s.textKey?.(this.facts) ?? ''
		popover.title.innerHTML = `<span class="practice-tour__chapter">${chapterLabel(s.ch)}</span>${s.title}`
		const doIt = this.review ? STR.buttons.review : s.doIt
		popover.description.innerHTML = s.text(this.facts)
			+ (doIt ? `<span class="practice-tour__do">${doIt}</span>` : '')
		popover.footer.style.display = 'flex'
		// a step the user has to do moves on by itself; Next only on one done already
		if (s.advance && !this.review) {
			popover.nextButton.style.display = 'none'
		}
		document.documentElement.classList.toggle(FREE_CLASS, !!s.free)
		if (s.advance) {
			// driver.js focuses the first button in the popover, else the highlighted
			// element; a focused sidebar tab switches itself (Radix), skipping the step.
			// Steps without buttons get a focus target of their own.
			const focus = document.createElement('button')
			focus.type = 'button'
			focus.className = 'practice-tour__focus'
			focus.setAttribute('aria-label', s.title)
			popover.title.before(focus)
		}
		// inside another page the board has no Close of its own: the tour stops here
		if (EMBEDDED && s.ch) {
			const stop = document.createElement('button')
			stop.type = 'button'
			stop.className = 'practice-tour__stop'
			stop.textContent = STR.buttons.stop
			stop.addEventListener('click', () => {
				this.destroy()
				this.ctx.ended?.()
			})
			popover.footerButtons.prepend(stop)
		}
		s.render?.(popover, this.facts, this)
	}

	/**
	 * React rewrites a component's whole class list when it re-renders (a
	 * library tile does on hover), dropping driver.js's mark; unmarked, the
	 * element gets driver.js's pointer-events: none and clicks fall through.
	 * Put the mark back whenever it goes.
	 */
	private keepMarked(el: Element | null) {
		this.keeper?.disconnect()
		this.keeper = null
		if (!el || el.id === 'driver-dummy-element') {
			return
		}
		this.keeper = new MutationObserver(() => {
			if (!el.classList.contains('driver-active-element')) {
				el.classList.add('driver-active-element')
			}
		})
		this.keeper.observe(el, { attributes: true, attributeFilter: ['class'] })
	}

	/** called on every change of the board, and every so often for the dialogs */
	update(facts: Facts) {
		this.facts = facts
		if (!this.drv?.isActive() || this.moving) {
			return
		}
		const index = this.drv.getActiveIndex() ?? 0
		const s = this.steps[index]
		const next = moveOn({ done: s?.advance?.(facts, this.entry) ?? null, pressed: this.pressed, review: this.review })
		if (next) {
			this.goTo(next === 'next' ? this.steps[index + 1]?.id : next)
		} else if (s?.textKey && s.textKey(facts) !== this.shownKey) {
			this.drv.moveTo(index)
		}
	}

	/** moves to a step once its target is on the page (or after a short wait) */
	goTo(id: string | undefined) {
		const index = this.steps.findIndex((s) => s.id === id)
		if (index < 0 || !this.drv) {
			return
		}
		this.moving = true
		// e.g. open the sidebar tab the step points at, before looking for it
		this.steps[index].onEnter?.(this.ctx)
		const started = Date.now()
		const tick = () => {
			if (!this.drv?.isActive()) {
				this.moving = false
				return
			}
			if (this.steps[index].target() || Date.now() - started > 2500) {
				this.moving = false
				this.enter(index)
				this.drv.moveTo(index)
				return
			}
			setTimeout(tick, 100)
		}
		setTimeout(tick, 150)
	}

	/** the highlighted thing moved (zoom, scroll) */
	refresh() {
		if (this.drv?.isActive() && !this.moving) {
			this.drv.refresh()
		}
	}

	destroy() {
		const d = this.drv
		this.drv = null
		this.keepMarked(null)
		window.removeEventListener('pointerdown', this.onPress, true)
		for (const type of RELEASE_EVENTS) {
			window.removeEventListener(type, this.onRelease, true)
		}
		window.removeEventListener('blur', this.onWindowBlur)
		this.pressed = false
		d?.destroy()
		document.documentElement.classList.remove(FREE_CLASS)
		document.querySelector(`.${AREA_CLASS}`)?.remove()
	}

}
