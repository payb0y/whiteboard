/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { generateFilePath } from '@nextcloud/router'
import { convertToExcalidrawElements } from '@nextcloud/excalidraw'
import type { ExcalidrawImperativeAPI } from '@nextcloud/excalidraw/dist/types/excalidraw/types'

/**
 * The fictional sample plan (img/practice/voorbeeldtekening-kabels-leidingen.png,
 * the page image of the client's sample PDF, 2800 x 1980): A3 at 1:200 with a
 * 10 m scale bar, so a calibration on it can be checked. The bar's position is
 * a share of the drawing's size. A new drawing gets a new file name: the server
 * lets browsers cache images for six months.
 */
export const SAMPLE = {
	name: 'Voorbeeldtekening.pdf',
	fileId: 'practice-voorbeeldtekening',
	/** width of the placed page, in scene px */
	width: 1400,
	aspect: 1980 / 2800,
	scaleBar: { x0: 300 / 4200, x1: 800 / 4200, y0: 2700 / 2970, y1: 2734 / 2970, metres: 10 },
}

/** the scale a correct calibration gives a page of this width */
export const sampleCmPerPx = (pageWidth = SAMPLE.width) =>
	(SAMPLE.scaleBar.metres * 100) / ((SAMPLE.scaleBar.x1 - SAMPLE.scaleBar.x0) * pageWidth)

const loadDataUrl = async (): Promise<string> => {
	const response = await fetch(generateFilePath('whiteboard', 'img', 'practice/voorbeeldtekening-kabels-leidingen.png'))
	if (!response.ok) {
		throw new Error(`Voorbeeldtekening niet gevonden (${response.status})`)
	}
	const blob = await response.blob()
	return await new Promise((resolve, reject) => {
		const reader = new FileReader()
		reader.onload = () => resolve(reader.result as string)
		reader.onerror = () => reject(reader.error)
		reader.readAsDataURL(blob)
	})
}

/**
 * Places the sample plan as an imported PDF page, selected and in view, and
 * returns its id. `calibrated` gives it the correct scale straight away.
 */
export const placeSamplePlan = async (api: ExcalidrawImperativeAPI, calibrated = false): Promise<string> => {
	api.addFiles([{
		id: SAMPLE.fileId,
		dataURL: await loadDataUrl() as never,
		mimeType: 'image/png',
		created: Date.now(),
	}])
	const width = SAMPLE.width
	const [page] = convertToExcalidrawElements([{
		type: 'image',
		fileId: SAMPLE.fileId as never,
		status: 'saved',
		x: 0,
		y: 0,
		width,
		height: width * SAMPLE.aspect,
		customData: {
			isPdf: true,
			originalPdfName: SAMPLE.name,
			pdfDocId: `practice-${Date.now()}`,
			pageIndex: 1,
			practiceSample: true,
			// selectable, but a stray drag cannot move, resize or turn it
			pinned: true,
			...(calibrated ? { pdfCmPerPx: sampleCmPerPx(width) } : {}),
		},
	} as never])
	api.updateScene({
		elements: [...api.getSceneElements(), page],
		appState: { selectedElementIds: { [page.id]: true } },
	})
	api.scrollToContent(page, { fitToViewport: true, viewportZoomFactor: 0.9 })
	return page.id
}
