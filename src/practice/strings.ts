/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * Practice board and tour text. English for now (the practice board shows its
 * own UI in English to match); a Dutch version can replace these strings.
 * Vrij Tracé's own labels ("Activeer zones") are Dutch in the fork, so the
 * text quotes them as they appear.
 */
export const STR = {
	band: 'Practice board',
	bandNote: 'not saved, only you can see it',
	close: 'Close',
	start: {
		title: 'Guided tour',
		intro: 'Practise here without anything ending up in your project. Choose what you want to learn.',
		all: 'Everything',
		allNote: 'about 3 minutes',
		free: 'Try it yourself',
		freeNote: 'without the tour',
	},
	chapters: {
		1: 'Import a PDF',
		2: 'Calibrate the ruler',
		3: 'Vrij Tracé',
	} as Record<1 | 2 | 3, string>,
	welcome: {
		title: 'New to the whiteboard?',
		intro: 'In three minutes we show you how to:',
		items: [
			'import a PDF drawing,',
			'set its scale with the ruler,',
			'check trenches and trees with Vrij Tracé.',
		],
		start: 'Start the tour',
		later: 'Later',
		fine: 'You practise on a separate practice board: this board stays as it is. You can always find the tour in the menu.',
	},
	menu: 'Guided tour',
	loadFailed: 'The sample drawing could not be loaded.',
	buttons: { next: 'Next', prev: 'Back', done: 'Done', progress: '{{current}} of {{total}}' },
	steps: {
		pdf: {
			title: 'Start with a drawing',
			text: '<b>Import PDF</b> puts a drawing on the board, up to 30 MB. Practise with your own PDF, or use the sample drawing.',
			own: 'Choose your own PDF',
			ownNote: 'You see the real import. Large drawings take a while.',
			sample: 'Use the sample drawing',
			sampleNote: 'On the board straight away.',
		},
		converting: {
			title: 'The PDF is being converted',
			text: 'Each page is converted on the server and then placed on the board. A large drawing can take a few minutes. You can also cancel the import.',
		},
		page: {
			title: 'Your drawing is on the board',
			text: 'Each PDF page becomes a page of its own. Select a page to use the ruler and Vrij Tracé on it; without a selection those buttons are grey.',
		},
		ruler: {
			title: 'Set the scale',
			text: 'With the page selected, click <b>Ruler</b>. The first line you draw sets the scale for every page of this PDF.',
			selectFirst: 'First select the page by clicking it, then click <b>Ruler</b>.',
			doIt: 'Click Ruler',
		},
		measure: {
			title: 'Measure a known length',
			sample: 'Draw a line along the scale bar at the bottom of the drawing, from 0 to 10 m.',
			own: 'Draw a line along a length you are sure of, such as the scale bar or a dimension line.',
			doIt: 'Drag from start to end',
		},
		calibrate: {
			title: 'Enter the real length',
			text: 'Type how long the line is in reality, choose the unit (for example <b>m</b>) and click <b>Calibrate</b>. After that the ruler measures in metres everywhere on this PDF.',
			doIt: 'Enter the length and click Calibrate',
		},
		scale: {
			title: 'Scale set',
			good: 'That is right: at this scale the scale bar is 10 m. The ruler now measures in metres, and trees from the library are placed at their real size.',
			own: 'The ruler now measures in metres on every page of this PDF, and trees from the library are placed at their real size.',
			wrong: (m: string) => `At this scale the scale bar measures ${m} m, but it is 10 m. Draw the line again exactly from 0 to 10 m, and check the unit: 10 m, not 10 cm.`,
			redo: 'Measure again',
		},
		vt: {
			title: 'Trenches and trees',
			text: 'With <b>Vrij Tracé</b> you draw trenches (sleuven) and see straight away whether trees keep enough room.',
			doIt: 'Click Vrij Tracé',
		},
		bar: {
			title: 'The settings',
			text: 'In this bar you set the trench width, the drawing reference and the zones. What you change applies to the selected trench, or to the next one you draw.',
		},
		trench: {
			title: 'Draw a trench',
			text: 'Draw a trench freehand, for example along the street. At 90° or 45° the line is straightened when you let go.',
			doIt: 'Drag across the drawing',
		},
		library: {
			title: 'Add a tree',
			text: 'Trees come from the <b>Library</b>, group Bomen. They are drawn at their real size.',
			doIt: 'Open the Library',
		},
		tree: {
			title: 'Choose a tree',
			text: 'Click a tree, or drag it onto the drawing close to your trench. The distance is measured from its outer ring.',
			doIt: 'Click the tree',
		},
		zones: {
			title: 'Activate the zones',
			text: 'Move the tree closer to the trench if you like. Then switch on the zones: damage prevention (schadepreventie) and working space (werkruimte). A tree that falls inside turns red.',
			pickTool: 'First pick <b>Vrij Tracé</b> again; the bar then shows <b>Activeer zones</b>.',
			doIt: 'Click Activeer zones',
		},
		overview: {
			title: 'Everything in one overview',
			text: 'Here you find the trenches with their length, the trees that pass or conflict, and the other elements. The numbers match the labels on the drawing.',
		},
		final: {
			title: 'Close the practice board',
			text: 'Feel free to keep practising. When you close the practice board you are back on your own board, unchanged. You can find the tour again in the menu under <b>Guided tour</b>.',
			chapter: 'Done',
		},
	},
}
