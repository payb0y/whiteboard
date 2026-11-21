/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/** Practice board and tour text — Dutch, like the Vrij Tracé strings in the fork. */
export const STR = {
	band: 'Oefenbord',
	bandNote: 'wordt niet opgeslagen, alleen jij ziet het',
	close: 'Sluiten',
	start: {
		title: 'Rondleiding',
		intro: 'Oefen hier zonder dat er iets in je project terechtkomt. Kies wat je wilt leren.',
		all: 'Alles',
		allNote: 'ongeveer 3 minuten',
		free: 'Zelf proberen',
		freeNote: 'zonder rondleiding',
	},
	chapters: {
		1: 'PDF importeren',
		2: 'Liniaal kalibreren',
		3: 'Vrij Tracé',
	} as Record<1 | 2 | 3, string>,
	welcome: {
		title: 'Nieuw in het whiteboard?',
		intro: 'In drie minuten laten we zien hoe je:',
		items: [
			'een PDF-tekening importeert,',
			'de schaal instelt met de liniaal,',
			'sleuven en bomen controleert met Vrij Tracé.',
		],
		start: 'Rondleiding starten',
		later: 'Later',
		fine: 'Je oefent op een apart oefenbord: dit bord blijft zoals het is. Je vindt de rondleiding altijd terug in het menu.',
	},
	menu: 'Rondleiding',
	loadFailed: 'De voorbeeldtekening kon niet worden geladen.',
	buttons: { next: 'Volgende', prev: 'Vorige', done: 'Klaar', progress: '{{current}} van {{total}}' },
	steps: {
		pdf: {
			title: 'Begin met een tekening',
			text: 'Met <b>PDF importeren</b> zet je een tekening op het bord, tot 30 MB. Oefen met je eigen PDF, of gebruik de voorbeeldtekening.',
			own: 'Kies je eigen PDF',
			ownNote: 'Zo zie je de echte import. Duurt even bij grote tekeningen.',
			sample: 'Gebruik de voorbeeldtekening',
			sampleNote: 'Staat meteen op het bord.',
		},
		converting: {
			title: 'De PDF wordt omgezet',
			text: 'Elke pagina wordt op de server omgezet en daarna op het bord gezet. Een grote tekening kan een paar minuten duren. Je kunt de import ook annuleren.',
		},
		page: {
			title: 'Je tekening staat op het bord',
			text: 'Elke PDF-pagina wordt een eigen pagina. Selecteer een pagina om er de liniaal en Vrij Tracé op te gebruiken; zonder selectie zijn die knoppen grijs.',
		},
		ruler: {
			title: 'Stel de schaal in',
			text: 'Met de pagina geselecteerd klik je op <b>Liniaal</b>. De eerste lijn die je trekt, bepaalt de schaal van alle pagina\'s van deze PDF.',
			selectFirst: 'Selecteer eerst de pagina door erop te klikken, en klik dan op <b>Liniaal</b>.',
			doIt: 'Klik op Liniaal',
		},
		measure: {
			title: 'Meet een bekende maat',
			sample: 'Trek een lijn langs de schaalstok onderaan de tekening, van 0 tot 10 m.',
			own: 'Trek een lijn langs een maat die je zeker weet, bijvoorbeeld de schaalstok of een maatlijn.',
			doIt: 'Sleep van begin tot eind',
		},
		calibrate: {
			title: 'Vul de echte lengte in',
			text: 'Typ hoe lang de lijn in werkelijkheid is, kies de eenheid (bijvoorbeeld <b>m</b>) en klik op <b>Kalibreren</b>. Daarna meet de liniaal overal op deze PDF in meters.',
			doIt: 'Vul de lengte in en klik op Kalibreren',
		},
		scale: {
			title: 'Schaal ingesteld',
			good: 'Dat klopt: de schaalstok is op deze schaal 10 m. De liniaal meet nu in meters, en bomen uit de bibliotheek komen op ware grootte.',
			own: 'De liniaal meet nu in meters op alle pagina\'s van deze PDF, en bomen uit de bibliotheek komen op ware grootte.',
			wrong: (m: string) => `Op deze schaal is de schaalstok ${m} m, maar hij is 10 m. Trek de lijn nog eens precies van 0 tot 10 m, en let op de eenheid: 10 m, niet 10 cm.`,
			redo: 'Opnieuw meten',
		},
		vt: {
			title: 'Sleuven en bomen',
			text: 'Met <b>Vrij Tracé</b> teken je sleuven en zie je meteen of bomen genoeg ruimte houden.',
			doIt: 'Klik op Vrij Tracé',
		},
		bar: {
			title: 'De instellingen',
			text: 'In deze balk stel je de sleufbreedte, de tekenreferentie en de zones in. Wat je wijzigt, geldt voor de geselecteerde sleuf, of voor de volgende die je tekent.',
		},
		trench: {
			title: 'Teken een sleuf',
			text: 'Teken een sleuf uit de vrije hand, bijvoorbeeld langs de straat. Bij 90° of 45° wordt de lijn bij het loslaten rechtgetrokken.',
			doIt: 'Sleep over de tekening',
		},
		library: {
			title: 'Zet er een boom bij',
			text: 'Bomen komen uit de <b>Bibliotheek</b>, groep Bomen. Ze staan op ware grootte op de tekening.',
			doIt: 'Open de Bibliotheek',
		},
		tree: {
			title: 'Kies een boom',
			text: 'Klik op een boom om hem op de tekening te zetten, en sleep hem dicht bij je sleuf. De afstand wordt gemeten vanaf de buitenste ring.',
			doIt: 'Klik op de boom',
		},
		zones: {
			title: 'Activeer de zones',
			text: 'Is de sleuf klaar? Zet dan de zones aan: schadepreventie en werkruimte. Een boom die erin valt, kleurt rood.',
			pickTool: 'Kies eerst <b>Vrij Tracé</b> weer; in de balk staat dan <b>Activeer zones</b>.',
			doIt: 'Klik op Activeer zones',
		},
		overview: {
			title: 'Alles in één overzicht',
			text: 'Hier staan de sleuven met hun lengte, de bomen die voldoen of conflict geven, en de overige elementen. De nummers zijn dezelfde als op de tekening.',
		},
		final: {
			title: 'Sluit het oefenbord',
			text: 'Oefen gerust nog wat verder. Als je het oefenbord sluit, ben je terug op je eigen bord, dat niet is aangepast. De rondleiding vind je terug in het menu onder <b>Rondleiding</b>.',
			chapter: 'Klaar',
		},
	},
}
