import { App, PluginSettingTab, Setting } from 'obsidian';
import type CopyToHTMLPlugin from './main';
import type { CopyToHTMLSettings } from './main';

export class CopyToHTMLSettingTab extends PluginSettingTab {
	plugin: CopyToHTMLPlugin;

	constructor(app: App, plugin: CopyToHTMLPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName('Include styles')
			.setDesc('Include inline CSS styles in the copied HTML output.')
			.addToggle(toggle =>
				toggle
					.setValue(this.plugin.settings.includeStyles)
					.onChange(async (value) => {
						this.plugin.settings.includeStyles = value;
						await this.plugin.saveSettings();
					}),
			);
	}
}
