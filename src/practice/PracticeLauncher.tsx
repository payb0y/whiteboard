/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import axios from '@nextcloud/axios'
import { loadState } from '@nextcloud/initial-state'
import { generateUrl } from '@nextcloud/router'

import logger from '../utils/logger'
import { STR } from './strings'
import './practice.scss'

// the same message PracticeBoard posts; not imported, so the board stays in its own chunk
const CLOSE_MESSAGE = 'whiteboard-practice-close'

const markTourSeen = () => {
	axios.post(generateUrl('/apps/whiteboard/settings/personal'), { tourSeen: true })
		.catch((error) => logger.error('[Practice] could not remember the welcome card', error))
}

/**
 * On the user's own board: the welcome card (once per user), and the practice
 * board in a frame over everything, opened from it or from the menu.
 */
export function usePracticeTour(enabled: boolean) {
	const [frameUrl, setFrameUrl] = useState<string | null>(null)
	const [welcome, setWelcome] = useState(() => enabled && loadState<boolean>('whiteboard', 'tourSeen', true) === false)

	const openTour = useCallback((chapter?: 'all') => {
		const url = generateUrl('/apps/whiteboard/practice')
		setFrameUrl(chapter ? `${url}?chapter=${chapter}` : url)
	}, [])

	useEffect(() => {
		if (!frameUrl) {
			return
		}
		const onMessage = (event: MessageEvent) => {
			if (event.origin === window.location.origin && event.data?.type === CLOSE_MESSAGE) {
				setFrameUrl(null)
			}
		}
		window.addEventListener('message', onMessage)
		return () => window.removeEventListener('message', onMessage)
	}, [frameUrl])

	const answerWelcome = (start: boolean) => {
		setWelcome(false)
		markTourSeen()
		if (start) {
			openTour('all')
		}
	}

	const elements = (
		<>
			{welcome && (
				<div className="practice-welcome" role="dialog" aria-labelledby="practice-welcome-title">
					<h2 id="practice-welcome-title">{STR.welcome.title}</h2>
					<p>{STR.welcome.intro}</p>
					<ol>{STR.welcome.items.map((item) => <li key={item}>{item}</li>)}</ol>
					<div className="practice-welcome__actions">
						<button type="button" className="practice-welcome__go" onClick={() => answerWelcome(true)}>{STR.welcome.start}</button>
						<button type="button" onClick={() => answerWelcome(false)}>{STR.welcome.later}</button>
					</div>
					<div className="practice-welcome__fine">{STR.welcome.fine}</div>
				</div>
			)}
			{frameUrl && createPortal(
				<iframe className="practice-overlay" src={frameUrl} title={STR.band} />,
				document.body,
			)}
		</>
	)

	return { openTour, elements }
}
