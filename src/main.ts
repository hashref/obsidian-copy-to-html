import { Editor, MarkdownView, Notice, Plugin } from 'obsidian';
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

		// Register the settings tab
		this.addSettingTab(new CopyToHTMLSettingTab(this.app, this));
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
