import { PaneType } from "obsidian";
import { Recipe } from "../recipes";
import { DEFAULT_SETTINGS, PTSettingTab } from "./settings";

export interface PTSettings {
	commonRecipesNotePath: string;
	pluginConfigured: boolean;
	recipes: Recipe[];
	recipeNotesFilterSetName: string;
	selectionDelimiters: string;
	showNewNotes: boolean;
	showNewNotesStyle: PaneType|false;
	showNewMultiNotes: boolean;
	lastSeenVersion: string;
}

export {
	DEFAULT_SETTINGS,
	PTSettingTab,
}