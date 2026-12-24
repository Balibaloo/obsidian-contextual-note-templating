import { App, Notice } from "obsidian";
import { Prompt } from "..";
import { GenericInputPrompt } from "../suggest";
import { PromptFm } from "src/recipes/schema";

export type PromptVariables_Text = {
  regex ?: string,
};

export const parseTextPromptFrontmatter = (app: App, fm: PromptFm) => ({
  regex: fm.matches_regex,
})

export async function getTextPromptValue(app: App, prompt: Prompt&PromptVariables_Text, existingValue:string, sourceNotePath: string):Promise<string>{
  if (!validateText(app, prompt, existingValue, false)) {
    if ( existingValue )
      new Notice(`Invalid selection: ${existingValue}`);

    try {
      existingValue = await GenericInputPrompt.Prompt(app, prompt,
        text => validateText(app, prompt, text, false),
        "Error: Please enter text" + (prompt.regex ? ` that matches the following regex "${prompt.regex}"` : "")
      );
    } catch (e){
      console.error(e);
    }
    validateText(app, prompt, existingValue, true);
  };

  return existingValue
}

function validateText(app: App, prompt: Prompt & PromptVariables_Text , value: string, throwErrors: boolean): boolean {
  if (prompt.regex && !value.match(prompt.regex)) {
    if (prompt.required && throwErrors)
      throw new Error(`Error: value for ${prompt.name} doesn't match the regular expression "${prompt.regex}"`)
    return false;

  } else if (value === "" || !value) {
    if (prompt.required && throwErrors)
      throw new Error(`Error: missing required text prompt ${prompt.name}`);
    return false;
  }


  return true;
}
