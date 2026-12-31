import { App, Notice } from "obsidian";
import { Prompt } from "..";
import { ChooseOnePrompt } from "../suggest";
import { PromptFm, schema } from "src/recipes/schema";

export type PromptVariables_Dropdown = {
  options?: string[],
  options_delimiter?: string,
};

export const parseDropdownPromptFrontmatter = ( app: App, fm: PromptFm ) => ({
  options: fm.with_options,
  options_delimiter: fm.options_delimiter,
})

// The delimiter splits the options text and every option of the list
export function getOptions( prompt: PromptVariables_Dropdown ): string[] {
  const delimiter = prompt.options_delimiter ?? schema.prompt.defaults.options_delimiter;

  return ( prompt.options ?? [] )
    .flatMap( o => delimiter ? o.split( delimiter ) : [ o ] )
    .map( o => o.trim())
    .filter( o => o !== "" );
}

export async function getDropdownPromptValue( app: App, prompt: Prompt&PromptVariables_Dropdown, existingValue:string, sourceNotePath: string ):Promise<string>{
  const options = getOptions( prompt );
  if ( options.length === 0 )
    throw new Error( `Error: the prompt ${prompt.name} has no options to choose from` );

  let value = findOption( options, existingValue ) ?? "";
  if ( ! validateDropdown( app, prompt, value, false )) {
    if ( existingValue )
      new Notice( `Invalid selection: ${existingValue}` );

    try {
      value = await ChooseOnePrompt.Choose( app, prompt, { options },
        text => validateDropdown( app, prompt, text, false ),
        "Error: Please choose an option"
      );
    } catch ( e ){
      console.error( e );
    }
    validateDropdown( app, prompt, value, true );
  }

  return value;
}

// Capital letters and spaces around the text are ignored, the option is returned as it is written in the recipe
export function findOption( options: string[], text: string ): string | undefined {
  return options.find( o => o.toLowerCase() === text.trim().toLowerCase());
}

function validateDropdown( app: App, prompt: Prompt & PromptVariables_Dropdown, value: string, throwErrors: boolean ): boolean {
  if ( ! getOptions( prompt ).includes( value )) {
    if ( prompt.required && throwErrors )
      throw new Error( `Error: missing required dropdown prompt ${prompt.name}` );
    return false;
  }

  return true;
}
