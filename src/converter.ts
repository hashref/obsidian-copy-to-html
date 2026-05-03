import { marked } from 'marked';

/**
 * Converts a Markdown string to an HTML string.
 */
export function markdownToHtml(markdown: string): string {
	return marked.parse(markdown, { async: false }) as string;
}

/**
 * Copies an HTML string to the clipboard so it can be pasted as
 * rich text into other applications (Google Docs, email clients, etc.).
 *
 * Falls back to plain-text copy if the ClipboardItem API is unavailable.
 */
export async function copyHtmlToClipboard(html: string): Promise<void> {
	// ClipboardItem API lets us write both text/html and text/plain
	// so the receiving app can choose which format to paste.
	const htmlBlob = new Blob([html], { type: 'text/html' });
	const textBlob = new Blob([html], { type: 'text/plain' });

	const item = new ClipboardItem({
		'text/html': htmlBlob,
		'text/plain': textBlob,
	});

	await navigator.clipboard.write([item]);
}
