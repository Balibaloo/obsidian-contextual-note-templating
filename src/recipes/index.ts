import { TAbstractFile } from "obsidian";
import { PartialPrompt } from "../prompts";
import { Variation } from "../variations";
import { getRecipesFromTFile,  resolvePathRelativeToAbstractFile, namedObjectDeepMerge, getFrontmatterProblem } from "./frontmatter";
import { fmIsTrue } from "./schema";
import { choseRecipe, getPromptsInsertedText, makeRecipe } from "./recipes";
import { PromptVariables_Note } from "src/prompts/providers/note";

export type Recipe = hasNewNoteProperties & {
	name: string;
	hidden?: boolean;
	disabled?: boolean;
	variations: Variation[];
	sourceNotePath: string;
}

export type FrontmatterProblem = {
	message: string;
	blocksRecipes: boolean;
}

export type hasNewNoteProperties = {
	newNoteProperties: NewNoteProperties;
}

export type NewNoteProperties = {
	output_filename?: string,
	output_folder_path?: string,
	prompts: PartialPrompt[],
	selection_replace_template?: string,
	make_for?: PromptVariables_Note & {vault_root?: boolean} | null,
	with_template?: string,
}

export {
	getRecipesFromTFile,
	getFrontmatterProblem,
	resolvePathRelativeToAbstractFile,
	namedObjectDeepMerge,
	fmIsTrue,
	choseRecipe,
	makeRecipe,
	getPromptsInsertedText,
};