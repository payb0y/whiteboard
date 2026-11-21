<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\Whiteboard\Controller;

use OCA\Whiteboard\Service\ConfigService;
use OCA\Whiteboard\Service\WhiteboardLibraryService;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataResponse;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\AppFramework\Services\IInitialState;
use OCP\IRequest;
use OCP\Util;

/**
 * The practice board: a page of its own, shown in a frame over the user's
 * board, where the guided tour runs on a board that is never saved.
 */
final class PracticeController extends Controller {
	public function __construct(
		IRequest $request,
		private IInitialState $initialState,
		private ConfigService $configService,
		private WhiteboardLibraryService $libraryService,
	) {
		parent::__construct('whiteboard', $request);
	}

	#[NoAdminRequired]
	#[NoCSRFRequired]
	public function index(): TemplateResponse {
		Util::addScript('whiteboard', 'whiteboard-main');
		Util::addStyle('whiteboard', 'whiteboard-main');

		$this->initialState->provideInitialState('isPractice', true);
		$this->initialState->provideInitialState('pdfApiUrl', $this->configService->getPdfApiUrl());
		$this->initialState->provideInitialState('vrijTraceEnabled', $this->configService->getVrijTraceEnabled());

		return new TemplateResponse('whiteboard', 'practice', [], TemplateResponse::RENDER_AS_BASE);
	}

	/**
	 * The library for the practice board, read with the login session (the
	 * board library route needs a board's token, and this board has none).
	 */
	#[NoAdminRequired]
	public function library(): DataResponse {
		return new DataResponse(['data' => $this->libraryService->getUserLib()]);
	}
}
