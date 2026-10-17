import { App } from "obsidian";
import { Prompt } from ".";
import { promptProviderVariableGetters } from "./providers";
import { getPromptsInsertedText } from "src/recipes";


export async function getPromptValues(app: App, prompts: Prompt[], selectionValues: { [key: string]: string }, propertyValues: { [key: string]: string }, sourceNotePath: string) {
  // build gathered values object
  const gatheredValues = { ...propertyValues };

  // Insert gathered values into themselves
  for ( let key in gatheredValues ){
    gatheredValues[key] = getPromptsInsertedText( gatheredValues[key], gatheredValues);
  }

  // Insert prompt texts into string properties of prompts
  for (let prompt of prompts) {
    const val = selectionValues[prompt.name] ?? "";

    for (let key in prompt){
      if ( typeof key === "string" && typeof prompt[key as keyof Prompt ] === "string"){
        // @ts-ignore complains that key isn't a keyof Prompt
        prompt[key] = getPromptsInsertedText( prompt[key], gatheredValues);
      }
    }
    
    //@ts-ignore prompt is a correct type but TS expects it to be the union of all correct types
    gatheredValues[prompt.name] = await promptProviderVariableGetters[prompt.type](app, prompt, val, sourceNotePath);
    
    // Insert gathered values into themselves
    for ( let key in gatheredValues ){
      gatheredValues[key] = getPromptsInsertedText( gatheredValues[key], gatheredValues);
    }
  }

  // console.log("Gathered prompt values:", gatheredValues);
  return gatheredValues;
}
