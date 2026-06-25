import { Editor, EditorPosition, MarkdownView, Notice, Plugin } from 'obsidian';
import { CopyToHTMLSettingTab } from './settings';
import { markdownToHtml, copyHtmlToClipboard } from './converter';

export interface CopyToHTMLSettings {
	// Add your plugin settings here
	includeStyles: boolean;
}

export const DEFAULT_SETTINGS: CopyToHTMLSettings = {
	includeStyles: true,
};

export default class CopyToHTMLPlugin extends Plugin {
	settings: CopyToHTMLSettings;

	async onload() {
		await this.loadSettings();

		// Uses editorCallback so the command only appears when an editor is active
		this.addCommand({
			id: 'copy-selection-as-html',
			name: 'Copy selection as HTML',
			editorCallback: async (editor: Editor, view: MarkdownView) => {
				const selectedText = editor.getSelection();

				if (!selectedText) {
					new Notice('No text selected.');
					return;
				}

				try {
					const html = markdownToHtml(selectedText);
					await copyHtmlToClipboard(html);
					new Notice('Copied as HTML!');
				} catch (err) {
					console.error('Copy to HTML failed:', err);
					new Notice('Failed to copy as HTML. See console for details.');
				}
			},
		});

		this.addCommand({
			id: 'copy-section-as-html',
			name: 'Copy section as HTML',
			editorCallback: async (editor: Editor, view: MarkdownView) => {
				const range = this.getHeadingSectionRange(editor);

				if (!range) {
					new Notice('No heading found at or above cursor.');
					return;
				}

				try {
					editor.setSelection(range.from, range.to);
					const selectedText = editor.getRange(range.from, range.to);
					const html = markdownToHtml(selectedText);
					await copyHtmlToClipboard(html);
					new Notice('Section copied as HTML!');
				} catch (err) {
					console.error('Copy section to HTML failed:', err);
					new Notice('Failed to copy section as HTML. See console for details.');
				}
			},
		});

		this.addCommand({
			id: 'copy-section',
			name: 'Copy section',
			editorCallback: async (editor: Editor, view: MarkdownView) => {
				const range = this.getHeadingSectionRange(editor);

				if (!range) {
					new Notice('No heading found at or above cursor.');
					return;
				}

				try {
					editor.setSelection(range.from, range.to);
					const selectedText = editor.getRange(range.from, range.to);
					await navigator.clipboard.writeText(selectedText);
					new Notice('Section copied!');
				} catch (err) {
					console.error('Copy section failed:', err);
					new Notice('Failed to copy section. See console for details.');
				}
			},
		});


		// Register the settings tab
		this.addSettingTab(new CopyToHTMLSettingTab(this.app, this));
	}

	getHeadingSectionRange(editor: Editor): { from: EditorPosition, to: EditorPosition } | null {
		const cursor = editor.getCursor();
		const currentLineNum = cursor.line;
		const lineCount = editor.lineCount();

		// 1. Search backwards to find the heading at or above the cursor
		let headingLineIndex = -1;
		let headingLevel = -1;

		for (let i = currentLineNum; i >= 0; i--) {
			const line = editor.getLine(i);
			const match = line.match(/^(#{1,6})\s/);
			if (match && match[1]) {
				headingLineIndex = i;
				headingLevel = match[1].length;
				break;
			}
		}

		if (headingLineIndex === -1) {
			return null;
		}

		// 2. Search forwards to find the next heading of same or higher level (<= headingLevel)
		let lastLineIndex = lineCount - 1;
		for (let i = headingLineIndex + 1; i < lineCount; i++) {
			const line = editor.getLine(i);
			const match = line.match(/^(#{1,6})\s/);
			if (match && match[1]) {
				const currentLevel = match[1].length;
				if (currentLevel <= headingLevel) {
					lastLineIndex = i - 1;

					// Exclude any horizontal rule '---' (or '*' / '_') immediately before the next header
					let checkIndex = i - 1;
					while (checkIndex > headingLineIndex) {
						const checkLine = editor.getLine(checkIndex).trim();
						if (checkLine === '') {
							checkIndex--;
							continue;
						}
						if (checkLine === '---' || checkLine === '***' || checkLine === '___') {
							lastLineIndex = checkIndex - 1;
						}
						break;
					}
					break;
				}
			}
		}

		// Trim trailing empty lines in the range for a cleaner selection
		while (lastLineIndex > headingLineIndex) {
			if (editor.getLine(lastLineIndex).trim() === '') {
				lastLineIndex--;
			} else {
				break;
			}
		}

		const from = { line: headingLineIndex, ch: 0 };
		const to = { line: lastLineIndex, ch: editor.getLine(lastLineIndex).length };

		return { from, to };
	}

	onunload() {
		// Clean up resources if needed
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<CopyToHTMLSettings>);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
