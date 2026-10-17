import { TAbstractFile } from "obsidian";
import { Template } from "../templates";
import { TemplateVariable } from "../variables";
import { getRecipesFromTFile,  resolvePathRelativeToAbstractFile, namedObjectDeepMerge } from "./frontmatter";
import { choseRecipe, getReplacedVariablesText, makeRecipe } from "./recipes";
import { TemplateVariableVariables_Note } from "src/variables/providers/note";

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
	variables: TemplateVariable[],
	selection_replace_template?: string,
	make_for?: TemplateVariableVariables_Note & {vault_root: boolean} | null,
}

export {
	getRecipesFromTFile,
	resolvePathRelativeToAbstractFile,
	namedObjectDeepMerge,
	choseRecipe,
	makeRecipe,
	getReplacedVariablesText,
};