/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { describe, expect, it } from 'vitest'

import { barLengthM, factsOf, scaleDeviation } from './facts'

const state = (over: Record<string, unknown> = {}) => ({
	selectedElementIds: {},
	activeTool: { type: 'selection' },
	pdfImport: null,
	openSidebar: null,
	...over,
}) as Parameters<typeof factsOf>[1]

const page = (customData: Record<string, unknown> = {}) => ({
	id: 'p1',
	type: 'image',
	customData: { isPdf: true, ...customData },
})

describe('factsOf', () => {
	it('knows nothing on an empty board', () => {
		expect(factsOf([], state())).toEqual({
			importing: false,
			importFailed: false,
			page: null,
			pageSelected: false,
			calibrated: false,
			tool: 'other',
			trenches: 0,
			trees: 0,
			zonesActive: false,
			libraryOpen: false,
			line: null,
			rulerColors: '',
			bubble: null,
			editingText: false,
			symbol: null,
		})
	})

	it('reads the first sleuf\'s own settings', () => {
		const line = { id: 's1', type: 'line', customData: { tool: 'trench', widthM: 1.5, reference: 'boven', redSide: 'onder', workWidthM: 2, workSide: 'beide' } }
		expect(factsOf([page(), line], state()).line).toEqual({ width: 1.5, reference: 'boven', redSide: 'onder', workWidth: 2, workSide: 'beide' })
		// a sleuf drawn without its own zone settings follows its page
		const bare = { id: 's2', type: 'line', customData: { tool: 'trench', widthM: 1 } }
		expect(factsOf([bare], state()).line).toEqual({ width: 1, reference: 'midden', redSide: null, workWidth: null, workSide: null })
	})

	it('sees an import in progress, and a failed one apart from it', () => {
		expect(factsOf([], state({ pdfImport: { stage: 'convert' } })).importing).toBe(true)
		const failed = factsOf([], state({ pdfImport: { stage: 'error' } }))
		expect([failed.importing, failed.importFailed]).toEqual([false, true])
	})

	it('finds the PDF page, its scale and whether it is the sample', () => {
		const f = factsOf([page({ pdfCmPerPx: 6, practiceSample: true })], state())
		expect(f.page).toEqual({ id: 'p1', cmPerPx: 6, isSample: true })
		expect(f.calibrated).toBe(true)
		expect(factsOf([page({ pdfCmPerPx: 0 })], state()).calibrated).toBe(false)
		expect(factsOf([{ ...page(), isDeleted: true }], state()).page).toBeNull()
	})

	it('counts the page as selected when it or something on it is selected', () => {
		const onPage = { id: 'r1', type: 'line', customData: { pdfParentId: 'p1' } }
		const elsewhere = { id: 'x', type: 'rectangle' }
		expect(factsOf([page(), onPage, elsewhere], state({ selectedElementIds: { p1: true } })).pageSelected).toBe(true)
		expect(factsOf([page(), onPage, elsewhere], state({ selectedElementIds: { r1: true } })).pageSelected).toBe(true)
		expect(factsOf([page(), onPage, elsewhere], state({ selectedElementIds: { x: true } })).pageSelected).toBe(false)
	})

	it('names the ruler and Vrij Tracé tools', () => {
		expect(factsOf([], state({ activeTool: { type: 'custom', customType: 'ruler' } })).tool).toBe('ruler')
		expect(factsOf([], state({ activeTool: { type: 'custom', customType: 'vrijtrace' } })).tool).toBe('vrijtrace')
		expect(factsOf([], state({ activeTool: { type: 'custom', customType: 'textbubble' } })).tool).toBe('textbubble')
		expect(factsOf([], state({ activeTool: { type: 'custom', customType: 'magnifier' } })).tool).toBe('other')
	})

	it('counts sleuven and trees, and sees the zones activated', () => {
		const els = [
			page(),
			{ id: 's1', type: 'line', customData: { tool: 'trench' } },
			{ id: 's2', type: 'line', customData: { tool: 'trench' }, isDeleted: true },
			{ id: 'ruler', type: 'line', customData: { tool: 'ruler' } },
			{ id: 't1', type: 'ellipse', customData: { treeRing: { klasse: 'C1' } } },
			{ id: 'n', type: 'trench', trench: { kind: 'network', activation: { fingerprint: 'x' } } },
		]
		const f = factsOf(els, state())
		expect([f.trenches, f.trees, f.zonesActive]).toEqual([1, 1, true])
		expect(factsOf([{ id: 'n', type: 'trench', trench: { kind: 'network', activation: null } }], state()).zonesActive).toBe(false)
	})

	it('sees the library tab open', () => {
		expect(factsOf([], state({ openSidebar: { name: 'default', tab: 'library' } })).libraryOpen).toBe(true)
		expect(factsOf([], state({ openSidebar: { name: 'default', tab: 'vrijtrace' } })).libraryOpen).toBe(false)
	})
})

describe('notes and symbols', () => {
	it('lists the ruler lines\' colours, so a new colour shows as a change', () => {
		const els = [
			{ id: 'r1', type: 'line', strokeColor: '#1e1e1e', customData: { tool: 'ruler' } },
			{ id: 'r2', type: 'line', strokeColor: '#e03131', customData: { tool: 'ruler' } },
			{ id: 'r3', type: 'line', strokeColor: '#2f9e44', customData: { tool: 'ruler' }, isDeleted: true },
			{ id: 's1', type: 'line', strokeColor: '#1971c2', customData: { tool: 'trench' } },
		]
		expect(factsOf(els, state()).rulerColors).toBe('#1e1e1e,#e03131')
	})

	it('reads the first text bubble: its anchor and whether it holds text', () => {
		const bubble = { id: 'b1', type: 'textbubble', anchor: { x: 10.4, y: 20.6 } }
		expect(factsOf([bubble], state()).bubble).toEqual({ id: 'b1', anchor: '10,21', hasText: false })
		const blank = { id: 't0', type: 'text', containerId: 'b1', text: '  ' }
		expect(factsOf([bubble, blank], state()).bubble?.hasText).toBe(false)
		const text = { id: 't1', type: 'text', containerId: 'b1', text: 'Boom sparen' }
		expect(factsOf([bubble, text], state()).bubble?.hasText).toBe(true)
		expect(factsOf([{ ...bubble, isDeleted: true }], state()).bubble).toBeNull()
	})

	it('sees text being typed', () => {
		expect(factsOf([], state({ editingTextElement: { id: 't1' } })).editingText).toBe(true)
	})

	it('finds a placed Gevelinvoer and how far it is turned', () => {
		const part = (id: string, angle: number) => ({ id, type: 'line', angle, groupIds: ['g1'], customData: { libraryItemId: 'inzicht-gevelinvoer' } })
		expect(factsOf([part('a', 0), part('b', 0)], state()).symbol).toEqual({ ids: ['a', 'b'], groupId: 'g1', angle: 0 })
		expect(factsOf([part('a', 1.5708), part('b', 1.5708)], state()).symbol?.angle).toBeCloseTo(1.5708, 4)
		const tree = { id: 't', type: 'ellipse', angle: 1, customData: { libraryItemId: 'inzicht-boom-c1-zonder' } }
		expect(factsOf([tree], state()).symbol).toBeNull()
	})
})

describe('scale check', () => {
	it('measures how far a calibration is off', () => {
		expect(scaleDeviation(6, 6)).toBe(0)
		expect(scaleDeviation(6.6, 6)).toBeCloseTo(0.1, 6)
		expect(scaleDeviation(null, 6)).toBeNull()
	})

	it('says what the 10 m bar measures with the user\'s scale', () => {
		// a line drawn along the bar but entered as 8 m
		expect(barLengthM(4.8, 6, 10)).toBeCloseTo(8, 6)
	})
})
