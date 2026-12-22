
import { getPromptValues, withPromptDefaults, withoutUnsetProperties } from "./prompts";
import { PromptType, PromptVariables, promptProviderVariableParsers } from "./providers";
import { normalizePath } from "obsidian";
import { join } from "path";

export enum ReservedPromptName {
  recipe_name = "recipe_name",
  with_name = "with_name",
  in_folder = "in_folder",
  replaces_selection_with = "replaces_selection_with",
  current_prompt_name = "current_prompt_name",
}

export type Prompt = {
  name: string,
  type: PromptType,
  disabled: boolean,
  hidden: boolean,
  required?: boolean,
  use_selection?: boolean,
  initial: string,
  placeholder: string,
  prompt: string,
  description: string,
} & PromptVariables

export type PartialPrompt = Partial<Prompt> & { name: string }


function getRelativePath( path:string|null|undefined, relativeRootPath:string|null|undefined ): string|undefined {
  if ( path === "" || path === null || path === undefined )
    return undefined;

  path = path.replace(new RegExp("\.md$"), "");

  if (path[0] === "."){
    if (relativeRootPath === null || relativeRootPath === undefined)
      return undefined;

    path = join( relativeRootPath, path )
  }

  return normalizePath( path );
}

export {
  getPromptValues,
  withPromptDefaults,
  withoutUnsetProperties,
  PromptType,
  promptProviderVariableParsers as variableProviderVariableParsers, 
  getRelativePath,
};