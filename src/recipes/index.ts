import { TAbstractFile } from "obsidian";
import { Template } from "../templates";
import { Prompt } from "../prompts";
import { getRecipesFromTFile,  resolvePathRelativeToAbstractFile, namedObjectDeepMerge } from "./frontmatter";
import { choseRecipe, getPromptsInsertedText, makeRecipe } from "./recipes";
import { PromptVariables_Note } from "src/prompts/providers/note";

export type Recipe = hasNewNoteProperties & {
	name: string;
	hidden: boolean;
	disabled: boolean;
	templates: Template[];
	sourceNotePath: string;
}

export type hasNewNoteProperties = {
	newNoteProperties: NewNoteProperties;
}

export type NewNoteProperties = {
	output_filename: string,
	output_folder_path: string,
	prompts: Prompt[],
	selection_replace_template?: string,
	make_for?: PromptVariables_Note & {vault_root: boolean} | null,
}

export {
	getRecipesFromTFile,
	resolvePathRelativeToAbstractFile,
	namedObjectDeepMerge,
	choseRecipe,
	makeRecipe,
	getPromptsInsertedText,
};