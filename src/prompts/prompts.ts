import { App } from "obsidian";
import { PartialPrompt, Prompt } from ".";
import { promptProviderVariableGetters } from "./providers";
import { getPromptsInsertedText } from "src/recipes";
import { schema } from "src/recipes/schema";


export function withoutUnsetProperties<T extends object>( properties: T ): Partial<T> {
  return Object.fromEntries(
    Object.entries( properties ).filter(([ , value ]) =>
      value !== undefined && value !== null && ! Number.isNaN( value ))
  ) as Partial<T>;
}

const capitalised = ( text: string ) => text.charAt(0).toUpperCase() + text.slice(1);

// Used to fix merging overriding with default values.
export function withPromptDefaults( prompt: PartialPrompt ): Prompt {
  const pDefault = schema.prompt.defaults;

  const defaults = {
    type: pDefault.of_type,
    required: pDefault.is_required,
    use_selection: pDefault.uses_selection,
    initial: "",
    placeholder: "",
    // When the default title starts with the name of the prompt, the name gets a capital first letter
    prompt: pDefault.that_prompts.replace( /^\{\{current_prompt_name\}\}/, () => capitalised( prompt.name )),
    description: pDefault.described_as,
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

  // Insert prompt texts into string properties of prompts, and into lists of text like the options
  for (let recipePrompt of prompts) {
    const prompt = { ...recipePrompt }; // Fix value bleed when making with multiple selections
    const val = selectionValues[prompt.name] ?? "";

    for (let key in prompt){
      const value: unknown = prompt[ key as keyof Prompt ];
      if ( typeof key === "string" && typeof value === "string" ){
        // @ts-ignore complains that key isn't a keyof Prompt
        prompt[key] = getPromptsInsertedText( prompt[key], gatheredValues);
      }
      if ( value instanceof Array ){
        // @ts-ignore complains that key isn't a keyof Prompt
        prompt[ key ] = value.map(( item: unknown ) => typeof item === "string" ? getPromptsInsertedText( item, gatheredValues ) : item );
      }
    }
    
    //@ts-ignore prompt is a correct type but TS expects it to be the union of all correct types
    gatheredValues[prompt.name] = ( await promptProviderVariableGetters[prompt.type](app, prompt, val, sourceNotePath) ).trim();
    
    // Insert gathered values into themselves
    for ( let key in gatheredValues ){
      gatheredValues[key] = getPromptsInsertedText( gatheredValues[key], gatheredValues);
    }
  }

  // console.log("Gathered prompt values:", gatheredValues);
  return gatheredValues;
}
