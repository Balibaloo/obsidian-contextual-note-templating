import { App } from "obsidian";
import { PartialPrompt, Prompt } from ".";
import { PromptType, promptProviderVariableGetters } from "./providers";
import { getPromptsInsertedText } from "src/recipes";


export function withoutUnsetProperties<T extends object>( properties: T ): Partial<T> {
  return Object.fromEntries(
    Object.entries( properties ).filter(([ , value ]) =>
      value !== undefined && value !== null && ! Number.isNaN( value ))
  ) as Partial<T>;
}

const capitalised = ( text: string ) => text.charAt(0).toUpperCase() + text.slice(1);

// Used to fix merging overriding with default values.
export function withPromptDefaults( prompt: PartialPrompt ): Prompt {
  const defaults = {
    type: PromptType.text,
    required: true,
    use_selection: true,
    initial: "",
    placeholder: "",
    prompt: `${ capitalised( prompt.name ) } for {{recipe_name}}`,
    description: "Please enter the {{current_prompt_name}}",
  };

  return { ...defaults, ...withoutUnsetProperties( prompt ) } as Prompt;
}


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
