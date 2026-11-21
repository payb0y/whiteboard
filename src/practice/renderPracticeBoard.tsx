/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom'

import PracticeBoard from './PracticeBoard'

export const renderPracticeBoard = (container: HTMLElement) => {
	createRoot(container).render(
		<StrictMode>
			<PracticeBoard />
		</StrictMode>,
	)
}
