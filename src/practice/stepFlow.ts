/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * When the tour moves from step to step. Pure, so it can be tested without
 * driver.js or a board.
 */

/**
 * Where a step the user has to do goes now: its own answer (`done`), held
 * back while the mouse is still down (a turn or a drag counts once let go)
 * and on a step the user came back to that was already done (Next moves on).
 */
export const moveOn = ({ done, pressed, review }: { done: string | null, pressed: boolean, review: boolean }) =>
	done && !pressed && !review ? done : null

/**
 * A step the user came back to with Back, already done as it begins, waits
 * for Next instead of moving straight on, so it can be done again. On the way
 * forward, past where the user has been, steps move on by themselves as usual.
 */
export const holdsForReview = ({ index, furthest, wentBack, doneOnEntry }: {
	index: number
	furthest: number
	wentBack: boolean
	doneOnEntry: () => string | null
}) => wentBack && index <= furthest && !!doneOnEntry()

/** steps that only show while something happens (a conversion, a dialog): Back and Next skip them */
type Skippable = { transient?: boolean }

/** the step Back goes to: the one before, skipping transient steps; null on the first */
export const backIndex = <T extends Skippable>(steps: readonly T[], index: number): number | null => {
	for (let i = index - 1; i >= 0; i--) {
		if (!steps[i].transient) {
			return i
		}
	}
	return null
}

/** the step Next goes to: the one after, skipping transient steps; null on the last */
export const nextIndex = <T extends Skippable>(steps: readonly T[], index: number): number | null => {
	for (let i = index + 1; i < steps.length; i++) {
		if (!steps[i].transient) {
			return i
		}
	}
	return null
}
