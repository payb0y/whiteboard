/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * The practice board inside another page, opened with ?embedded=1 (the
 * Projects app's practice project shows it on its Whiteboard tab): no band or
 * start card of its own, the sample drawing on the board straight away, and
 * the tour started and stopped by the page around it.
 */
export const EMBEDDED = new URLSearchParams(window.location.search).has('embedded')

/** messages between the embedded board and the page around it (same origin only) */
export const EMBED_MESSAGE = {
	/** board → page: the board is ready to start a tour */
	ready: 'whiteboard-practice-ready',
	/** board → page, with running: whether the tour is on now */
	tour: 'whiteboard-practice-tour',
	/** page → board, with chapter ('all', 1–4): start the tour */
	start: 'whiteboard-practice-start',
	/** page → board: stop the tour */
	stop: 'whiteboard-practice-stop',
} as const

export const tellParent = (message: Record<string, unknown>) => {
	if (EMBEDDED && window.parent !== window) {
		window.parent.postMessage(message, window.location.origin)
	}
}
