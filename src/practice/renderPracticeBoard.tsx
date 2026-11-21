/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom'

import PracticeBoard from './PracticeBoard'

/**
 * The practice board is light whatever the user's theme: Nextcloud applies its
 * themes through data-theme-* attributes on <body> (and the system preference
 * on :root, which a body attribute overrides for everything inside).
 */
const applyLightTheme = () => {
	for (const { name } of [...document.body.attributes]) {
		if (name.startsWith('data-theme-')) {
			document.body.removeAttribute(name)
		}
	}
	document.body.setAttribute('data-theme-light', '')
	document.body.dataset.themes = 'light'
}

export const renderPracticeBoard = (container: HTMLElement) => {
	applyLightTheme()
	createRoot(container).render(
		<StrictMode>
			<PracticeBoard />
		</StrictMode>,
	)
}
