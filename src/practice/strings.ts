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
		allNote: 'about 4 minutes',
		free: 'Try it yourself',
		freeNote: 'without the tour',
	},
	chapters: {
		1: 'Import a PDF',
		2: 'Calibrate the ruler',
		3: 'Vrij Tracé',
		4: 'Notes and symbols',
	} as Record<1 | 2 | 3 | 4, string>,
	welcome: {
		title: 'New to the whiteboard?',
		intro: 'In four minutes we show you how to:',
		items: [
			'import a PDF drawing,',
			'set its scale with the ruler,',
			'check trenches and trees with Vrij Tracé,',
			'add notes and turn symbols.',
		],
		start: 'Start the tour',
		later: 'Later',
		fine: 'You practise on a separate practice board: this board stays as it is. You can always find the tour in the menu.',
	},
	menu: 'Guided tour',
	loadFailed: 'The sample drawing could not be loaded.',
	buttons: { next: 'Next', prev: 'Back', done: 'Done', progress: '{{current}} of {{total}}', review: 'Done already: do it again, or click Next', stop: 'Stop the tour' },
	steps: {
		pdf: {
			title: 'Start with a drawing',
			text: '<b>Import PDF</b> puts a drawing on the board, up to 30 MB. Practise with your own PDF, or use the sample drawing.',
			own: 'Choose your own PDF',
			ownNote: 'You see the real import; only its first page is placed. Large drawings take a while.',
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
		colour: {
			title: 'Give the line a colour',
			text: 'Your ruler line is selected. Pick a colour under <b>Stroke</b>. A colour helps tell measurements apart, for example red for the scale and blue for a cable route.',
			selectFirst: 'Click your ruler line to select it, then pick a colour under <b>Stroke</b>.',
			doIt: 'Pick a colour',
		},
		vt: {
			title: 'Trenches and trees',
			text: 'With <b>Vrij Tracé</b> you draw trenches (sleuven) and see straight away whether trees keep enough room.',
			doIt: 'Click Vrij Tracé',
		},
		snap: {
			title: 'Straight or free',
			text: '<b>1 Uitlijnen</b> sets how a trench snaps while you draw. With <b>90°</b> or <b>45°</b> your line is straightened when you let go; <b>Vrij</b> keeps it as you drew it.',
			doIt: 'Click 90°',
		},
		trench: {
			title: 'Draw a trench',
			text: 'Draw a trench freehand, for example along the street. It snaps straight when you let go.',
			doIt: 'Drag across the drawing',
		},
		wider: {
			title: 'Make it wider',
			text: 'The trench you drew is selected, so <b>2 Sleuf</b> changes it. Make it wider, for example 1,50 m, and watch it grow.',
			doIt: 'Change the width',
		},
		reference: {
			title: 'Which line did you draw?',
			text: 'The <b>Tekenreferentie</b> says whether the line you drew is the middle of the trench or one of its edges. Choose an edge, for example <b>Bovenrand</b>: your line becomes that edge and the trench moves.',
			doIt: 'Choose an edge',
		},
		library: {
			title: 'Add a tree',
			text: 'Trees come from the <b>Library</b>, group Bomen. They are drawn at their real size.',
			doIt: 'Open the Library',
		},
		tree: {
			title: 'Choose a tree',
			text: 'Drag a tree onto the drawing next to your trench, above or below it but not on it. (Clicking a tree puts it in the middle of the view.) The distance is measured from its outer ring.',
			doIt: 'Click the tree',
		},
		zones: {
			title: 'Activate the zones',
			text: 'If the tree landed on the trench, drag it beside it first. Then switch on the zones: <b>3 Schadepreventie</b> (always 2,00 m from the trench edge) and <b>4 Werkruimte</b>. A tree inside damage prevention turns red.',
			pickTool: 'First pick <b>Vrij Tracé</b> again; the bar then shows <b>Activeer zones</b>.',
			doIt: 'Click Activeer zones',
		},
		treeClick: {
			title: 'Click the tree',
			text: 'Click the tree on the drawing to see how it is doing.',
			doIt: 'Click the tree',
		},
		card: {
			title: 'Read its card',
			text: 'The card shows the distance from the tree\'s outer ring to the trench, and which zones it touches. Red means a conflict with damage prevention.',
		},
		redSide: {
			title: 'Damage prevention on one side',
			text: 'Damage prevention can count on both sides of the trench or on one. Choose the side away from your tree, for example <b>Onder</b> if the tree is above the trench. The zones turn dashed: a <b>concept</b>, not yet confirmed.',
			doIt: 'Choose a side',
		},
		work: {
			title: 'Working space',
			text: '<b>4 Werkruimte</b> is the room needed beside the trench, measured from its edge. Change its width, or choose its side.',
			doIt: 'Change the width or the side',
		},
		reactivate: {
			title: 'Confirm again',
			text: 'Dashed zones and <b>CONCEPT</b> on the drawing mean: not confirmed. After every change, activate the zones again.',
			doIt: 'Click Activeer zones',
		},
		treeAgain: {
			title: 'Check the tree again',
			text: 'The card follows the confirmed zones. Is the tree clear of damage prevention now? If not, try the other side, or move the tree away from the trench.',
		},
		overview: {
			title: 'Everything in one overview',
			text: 'Here you find the trenches with their length, the trees that pass or conflict, and the other elements. The numbers match the labels on the drawing.',
		},
		bubbleTool: {
			title: 'Notes on the drawing',
			text: 'A <b>text bubble</b> is a note with a tail that points at something on the drawing: a tree to keep, a kerb to avoid, a question for the client. It moves along with the PDF page.',
			doIt: 'Click Text Bubble',
		},
		bubbleWrite: {
			title: 'Point and write',
			text: 'Click the spot your note is about, for example a tree. The bubble opens beside it: type your note, then click an empty spot to finish. Bubble still empty? Double-click it to type.',
			doIt: 'Click a spot, then type',
		},
		bubbleTail: {
			title: 'Move the tail',
			text: 'With the bubble selected, the round dot at the tip of the tail sets what it points at. Drag the dot to another spot, for example another tree.',
			doIt: 'Drag the dot',
		},
		symbol: {
			title: 'Place a facade entry',
			text: 'In the <b>Library</b>, group <b>Gevelinvoer</b>: drag the symbol to the wall of a building where the connection goes in, for example the <b>Nieuwbouw</b> facing Plantsoenlaan.',
			doIt: 'Drag Gevelinvoer onto the drawing',
		},
		turn: {
			title: 'Turn it',
			text: 'Drag the <b>round handle</b> just outside the selection to turn the symbol, until its line lies along the wall and the triangle points at it. Hold <b>Shift</b> to turn in steps of 15°. Text, bubbles and every other element turn the same way.',
			doIt: 'Drag the round handle',
		},
		final: {
			title: 'Close the practice board',
			text: 'Feel free to keep practising. When you close the practice board you are back on your own board, unchanged. You can find the tour again in the menu under <b>Guided tour</b>.',
			chapter: 'Done',
			// on a practice board shown inside another page (embed.ts): no Close of its own
			embeddedTitle: 'That was the whiteboard',
			embeddedText: 'Feel free to keep practising on this board. On your own boards you find this tour in the menu, under <b>Guided tour</b>.',
		},
	},
}
