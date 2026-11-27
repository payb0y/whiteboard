/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { describe, expect, it } from 'vitest'

import { backIndex, holdsForReview, moveOn, nextIndex } from './stepFlow'

describe('moveOn', () => {
	it('moves on once the step is done', () => {
		expect(moveOn({ done: 'next', pressed: false, review: false })).toBe('next')
	})

	it('waits while the mouse is still down: a turn or a drag counts once let go', () => {
		expect(moveOn({ done: 'next', pressed: true, review: false })).toBeNull()
	})

	it('stays when the step is not done', () => {
		expect(moveOn({ done: null, pressed: false, review: false })).toBeNull()
	})

	it('stays on a step revisited with Back that was already done: Next moves on', () => {
		expect(moveOn({ done: 'next', pressed: false, review: true })).toBeNull()
	})
})

describe('holdsForReview', () => {
	const done = () => 'next'
	const notYet = () => null

	it('holds a step that is already done when the user comes back to it', () => {
		expect(holdsForReview({ index: 3, furthest: 5, wentBack: true, doneOnEntry: done })).toBe(true)
	})

	it('lets a revisited step that is not done yet wait for the user, as usual', () => {
		expect(holdsForReview({ index: 3, furthest: 5, wentBack: true, doneOnEntry: notYet })).toBe(false)
	})

	it('never holds on the way forward, past where the user has been', () => {
		expect(holdsForReview({ index: 6, furthest: 5, wentBack: true, doneOnEntry: done })).toBe(false)
		expect(holdsForReview({ index: 3, furthest: 5, wentBack: false, doneOnEntry: done })).toBe(false)
	})
})

const steps = [{ id: 'pdf' }, { id: 'converting', transient: true }, { id: 'page' }, { id: 'ruler' }, { id: 'measure' }, { id: 'calibrate', transient: true }, { id: 'scale' }]

describe('nextIndex', () => {
	it('goes to the step after', () => {
		expect(nextIndex(steps, 2)).toBe(3)
	})

	it('skips steps that only show while something happens: Next on a revisited step goes past them', () => {
		expect(nextIndex(steps, 4)).toBe(6)
	})

	it('has nowhere to go from the last step', () => {
		expect(nextIndex(steps, 6)).toBeNull()
	})
})

describe('backIndex', () => {
	it('goes to the step before', () => {
		expect(backIndex(steps, 4)).toBe(3)
	})

	it('skips steps that only show while something happens (a conversion, a dialog)', () => {
		expect(backIndex(steps, 2)).toBe(0)
		expect(backIndex(steps, 6)).toBe(4)
	})

	it('has nowhere to go from the first step', () => {
		expect(backIndex(steps, 0)).toBeNull()
		expect(backIndex([{ id: 'a', transient: true }, { id: 'b' }], 1)).toBeNull()
	})
})
