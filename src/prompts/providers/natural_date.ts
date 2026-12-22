import { App, Notice } from "obsidian";
import { Prompt } from "..";
import { GenericInputPrompt } from "../suggest";

export type PromptVariables_NaturalDate = {
  after?: string,
  before?: string,
  format?: string,
};

export const parseNaturalDatePromptFrontmatter = (app: App, fm: any) => {
  const NLDates = (app as any).plugins.getPlugin("nldates-obsidian");

  const datePrompt:PromptVariables_NaturalDate = {
    after: fm.is_after,
    before: fm.is_before,
    format: fm.format,
  }
  
  if (datePrompt.after && !NLDates.parseDate(datePrompt.after).moment.isValid()){
    throw new Error(`Error: Recipe prompt ${fm.called}, date after property, ${datePrompt.after} is not a valid natural language date.`);
  };

  if (datePrompt.before && !NLDates.parseDate(datePrompt.before).moment.isValid()){
    throw new Error(`Error: Recipe prompt ${fm.called}, date before property, ${datePrompt.before} is not a valid natural language date.`);
  };

  return datePrompt;
};

export async function getNaturalDatePromptValue(app: App, prompt: Prompt&PromptVariables_NaturalDate, existingValue:string, sourceNotePath: string): Promise<string>{
  if (!validateNaturalDate(app, prompt, existingValue, false)) {
    if ( existingValue )
      new Notice(`Invalid selection: ${existingValue}`);

    try {
      existingValue = await GenericInputPrompt.Prompt(app, prompt,
        text => validateNaturalDate(app, prompt, text, false),
        "Error: Please enter a valid natural language date"
          + (prompt.after ? ` after ${prompt.after}` : "")
          + (prompt.before && prompt.after ? " and" : "")
          + (prompt.before ? ` before ${prompt.before}` : ""));
    } catch (e){
      console.log(e);
    }

    validateNaturalDate(app, prompt, existingValue, true);
  }

  const NLDates = (app as any).plugins.getPlugin("nldates-obsidian");
  if ( prompt.format ){
    existingValue = NLDates.parseDate(existingValue).moment.format( prompt.format )
  } else {
    existingValue = NLDates.parseDate(existingValue).formattedString;
  }
  
  return existingValue;
}

function validateNaturalDate(app: App, prompt: Prompt & PromptVariables_NaturalDate, val: string, throwErrors: boolean): boolean {
  const NLDates = (app as any).plugins.getPlugin("nldates-obsidian");
  if (!NLDates) {
    throw new Error("Natural Language dates is required for natural date parsing. Please install it from the community plugin settings");
  }
  const parsedDate = NLDates.parseDate(val);
  if (!parsedDate.moment.isValid()) {
    if (prompt.required && throwErrors)
      throw new Error(`Error: The date entered for ${prompt.name} is not valid`);
    return false;
  }

  if (prompt.after && !parsedDate.moment.isAfter(NLDates.parseDate(prompt.after).moment)) {
    if (prompt.required && throwErrors)
      throw new Error(`Error: The date entered for ${prompt.name}, (${parsedDate.formattedString}) "${val}" must be before "${NLDates.parseDate(prompt.after).moment }" (${prompt.after})`);
    return false;
  }

  if (prompt.before && !parsedDate.moment.isBefore(NLDates.parseDate(prompt.before).moment)) {
    if (prompt.required && throwErrors)
      throw new Error(`Error: The date entered for ${prompt.name}, (${parsedDate.formattedString}) "${val}" must be after "${NLDates.parseDate(prompt.before).moment }" (${prompt.before})`);
    return false;
  }

  return true;
}