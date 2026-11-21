/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// The largest PDF that can be imported, in MB. The PDF converter refuses
// larger files too (its MAX_PDF_MB); this says so before the upload starts.
export const MAX_PDF_IMPORT_MB = 30
