/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * What the tour needs to know about the practice board, read from the scene
 * and the app state on every change. Pure, so it can be tested without a board.
 */

type SceneElement = {
	id: string
	type: string
	isDeleted?: boolean
	strokeColor?: string
	angle?: number
	groupIds?: readonly string[]
	containerId?: string | null
	text?: string
	/** a text bubble's tail tip */
	anchor?: { x: number, y: number }
	customData?: Record<string, unknown>
	trench?: { kind?: string, activation?: unknown } | null
}

type BoardState = {
	pdfImport?: { stage?: string } | null
	selectedElementIds: Readonly<Record<string, true>>
	activeTool: { type: string, customType?: string | null }
	openSidebar?: { name: string, tab?: string } | null
	editingTextElement?: unknown
}

export type PageInfo = {
	id: string
	cmPerPx: number | null
	/** the bundled sample plan, whose scale bar is known */
	isSample: boolean
}

export type LineSettings = {
	width: number | null
	reference: string
	/** null: the sleuf follows its page's zone settings */
	redSide: string | null
	workWidth: number | null
	workSide: string | null
}

export type BubbleInfo = {
	id: string
	/** the tail's tip, rounded, as "x,y": a step waits for it to change */
	anchor: string
	hasText: boolean
}

export type SymbolInfo = {
	ids: string[]
	groupId: string | null
	/** in radians, as its first part is turned */
	angle: number
}

export type Facts = {
	/** a PDF is being uploaded, converted or placed (not failed) */
	importing: boolean
	importFailed: boolean
	page: PageInfo | null
	/** the page, or something on it, is selected: Liniaal and Vrij Tracé can be used */
	pageSelected: boolean
	calibrated: boolean
	tool: 'ruler' | 'vrijtrace' | 'textbubble' | 'other'
	trenches: number
	trees: number
	zonesActive: boolean
	libraryOpen: boolean
	/** the first sleuf's own settings, which the bar changes while it is selected */
	line: LineSettings | null
	/** the ruler lines' colours, in order: a step waits for it to change */
	rulerColors: string
	/** the first text bubble */
	bubble: BubbleInfo | null
	/** text is being typed (in a bubble or anywhere) */
	editingText: boolean
	/** the first Gevelinvoer placed from the library */
	symbol: SymbolInfo | null
}

/** the In Zicht library's facade entry: the symbol the tour turns */
export const SYMBOL_ITEM_ID = 'inzicht-gevelinvoer'

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const str = (v: unknown) => (typeof v === 'string' ? v : null)

/** the share of the scale that may differ from the sample's scale bar */
export const SCALE_TOLERANCE = 0.1

export const isValidCmPerPx = (value: unknown): value is number =>
	typeof value === 'number' && Number.isFinite(value) && value > 0

const live = (el: SceneElement) => !el.isDeleted

const isPdfPage = (el: SceneElement) =>
	live(el) && el.type === 'image' && el.customData?.isPdf === true

export const factsOf = (
	elements: readonly SceneElement[],
	appState: BoardState,
): Facts => {
	const pageEl = elements.find(isPdfPage) ?? null
	const page: PageInfo | null = pageEl
		? {
			id: pageEl.id,
			cmPerPx: isValidCmPerPx(pageEl.customData?.pdfCmPerPx) ? pageEl.customData!.pdfCmPerPx as number : null,
			isSample: pageEl.customData?.practiceSample === true,
		}
		: null
	const selected = appState.selectedElementIds
	const pageSelected = !!page && elements.some((el) =>
		live(el) && selected[el.id] && (el.id === page.id || el.customData?.pdfParentId === page.id))
	const trench = elements.find((el) => live(el) && el.type === 'line' && el.customData?.tool === 'trench')
	const data = trench?.customData ?? {}
	const stage = appState.pdfImport?.stage
	const custom = appState.activeTool.type === 'custom' ? appState.activeTool.customType : null
	const bubbleEl = elements.find((el) => live(el) && el.type === 'textbubble' && !!el.anchor) ?? null
	const symbolParts = elements.filter((el) => live(el) && el.customData?.libraryItemId === SYMBOL_ITEM_ID)
	return {
		importing: !!appState.pdfImport && stage !== 'error',
		importFailed: stage === 'error',
		page,
		pageSelected,
		calibrated: !!page?.cmPerPx,
		tool: custom === 'ruler' || custom === 'vrijtrace' || custom === 'textbubble' ? custom : 'other',
		trenches: elements.filter((el) => live(el) && el.type === 'line' && el.customData?.tool === 'trench').length,
		trees: elements.filter((el) => live(el) && el.type === 'ellipse'
			&& typeof el.customData?.treeRing === 'object' && el.customData.treeRing !== null).length,
		zonesActive: elements.some((el) => live(el) && el.type === 'trench'
			&& el.trench?.kind === 'network' && !!el.trench.activation),
		libraryOpen: appState.openSidebar?.name === 'default' && appState.openSidebar.tab === 'library',
		line: trench
			? {
				width: num(data.widthM),
				reference: str(data.reference) ?? 'midden',
				redSide: str(data.redSide),
				workWidth: num(data.workWidthM),
				workSide: str(data.workSide),
			}
			: null,
		rulerColors: elements
			.filter((el) => live(el) && el.type === 'line' && el.customData?.tool === 'ruler')
			.map((el) => el.strokeColor ?? '')
			.join(','),
		bubble: bubbleEl
			? {
				id: bubbleEl.id,
				anchor: `${Math.round(bubbleEl.anchor!.x)},${Math.round(bubbleEl.anchor!.y)}`,
				hasText: elements.some((el) => live(el) && el.type === 'text'
					&& el.containerId === bubbleEl.id && !!el.text?.trim()),
			}
			: null,
		editingText: !!appState.editingTextElement,
		symbol: symbolParts.length
			? {
				ids: symbolParts.map((el) => el.id),
				groupId: symbolParts[0].groupIds?.[0] ?? null,
				angle: symbolParts[0].angle ?? 0,
			}
			: null,
	}
}

/**
 * How far a calibration is off from the expected scale, as a share
 * (0.08 = 8 %), or null when there is nothing to compare.
 */
export const scaleDeviation = (cmPerPx: number | null, expectedCmPerPx: number): number | null =>
	cmPerPx && expectedCmPerPx > 0 ? Math.abs(cmPerPx / expectedCmPerPx - 1) : null

/** the length the user's calibration gives the sample's 10 m bar, in metres */
export const barLengthM = (cmPerPx: number, expectedCmPerPx: number, barM: number) =>
	(barM * cmPerPx) / expectedCmPerPx
