import { App, Notice } from "obsidian";
import { Prompt } from "..";
import { GenericInputPrompt } from "../suggest";
import { PromptFm } from "src/recipes/schema";


export type PromptVariables_Number = {
  min?: number,
  max?: number,
};

export const parseNumberPromptFrontmatter = (app: App, fm: PromptFm) => ({
  min: fm.is_over,
  max: fm.is_under,
})

export async function getNumberPromptValue(app: App, prompt: Prompt&PromptVariables_Number, existingValue:string, sourceNotePath: string):Promise<string>{
  if (!validateNumber(app, prompt, existingValue, false)) {
    if ( existingValue )
      new Notice(`Invalid selection: ${existingValue}`);

    const minString = prompt.min ? `${prompt.min} <= ` : "";
    const maxString = prompt.max ? ` <= ${prompt.max}` : "";
    const placeholderString = prompt.placeholder || minString + prompt.name + maxString;

    try {
      existingValue = await GenericInputPrompt.Prompt(app, prompt,
        text => validateNumber(app, prompt, text, false)
        , `Error: Please enter a number` + ((prompt.min || prompt.max) ? `in the range ${minString} x ${maxString}` : "")
      );
    } catch (e){
      console.error(e);
    }
    validateNumber(app, prompt, existingValue, true);
  }

  return existingValue;
}


function validateNumber(app: App, prompt: Prompt & PromptVariables_Number, value: string, throwErrors: boolean): boolean {
  const parsedNum = parseFloat(value);
  const isValidNum: boolean = Boolean(parsedNum);
  if (!isValidNum) {
    if (prompt.required && throwErrors)
      throw new Error(`Error: missing required number prompt ${prompt.name}`);
    return false;
  }

  if (prompt.min && parsedNum < prompt.min) {
    value = "";
    if (prompt.required && throwErrors)
      throw new Error(`Error: The value entered for ${prompt.name} (${parsedNum}) is below the minimum (${prompt.min})`);
    return false;
  }
  if (prompt.max && parsedNum > prompt.max) {
    value = "";
    if (prompt.required && throwErrors)
      throw new Error(`Error: The value entered for ${prompt.name} (${parsedNum}) is above the maximum (${prompt.max})`);
    return false;
  }
  return true;
}