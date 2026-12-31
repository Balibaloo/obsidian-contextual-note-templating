import { App, Notice } from "obsidian";
import { Prompt } from "..";
import { ChooseManyPrompt } from "../suggest";
import { PromptFm, schema } from "src/recipes/schema";
import { PromptVariables_Dropdown, findOption, getOptions, parseDropdownPromptFrontmatter } from "./dropdown";

export type PromptVariables_MultiSelect = PromptVariables_Dropdown & {
  multi_select_output_as_links?: boolean,
  multi_select_output_layout?: string,
};

export const parseMultiSelectPromptFrontmatter = ( app: App, fm: PromptFm ) => ({
  ...parseDropdownPromptFrontmatter( app, fm ),
  multi_select_output_as_links: fm.multi_select_output_as_links,
  multi_select_output_layout: fm.multi_select_output_layout,
})

const asLink = ( text: string ) => /^\[\[.*\]\]$/.test( text ) ? text : `[[${text}]]`;

const outputLayouts: { [layout: string]: ( options: string[] ) => string } = {
  commas: options => options.join( ", " ),
  bullet_list: options => options.map( o => `- ${o}` ).join( "\n" ),
};

// The chosen options are kept one per line until they are written in the output layout
export async function getMultiSelectPromptValue( app: App, prompt: Prompt&PromptVariables_MultiSelect, existingValue:string, sourceNotePath: string ):Promise<string>{
  const options = getOptions( prompt );
  if ( options.length === 0 )
    throw new Error( `Error: the prompt ${prompt.name} has no options to choose from` );

  let value = findOption( options, existingValue ) ?? "";
  if ( ! validateMultiSelect( app, prompt, value, false )) {
    if ( existingValue )
      new Notice( `Invalid selection: ${existingValue}` );

    try {
      // The initial value is split like the options
      const delimiter = prompt.options_delimiter ?? schema.prompt.defaults.options_delimiter;

      value = await ChooseManyPrompt.Choose( app, prompt, { options, delimiter },
        text => validateMultiSelect( app, prompt, text, false ),
        "Error: Please choose at least one option"
      );
    } catch ( e ){
      console.error( e );
    }
    validateMultiSelect( app, prompt, value, true );
  }

  if ( value === "" )
    return "";

  const defaults = schema.prompt.defaults;
  const asLinks = prompt.multi_select_output_as_links ?? defaults.multi_select_output_as_links;
  const layout = prompt.multi_select_output_layout ?? defaults.multi_select_output_layout;

  return outputLayouts[ layout ]( value.split( "\n" ).map( o => asLinks ? asLink( o ) : o ));
}

function validateMultiSelect( app: App, prompt: Prompt & PromptVariables_MultiSelect, value: string, throwErrors: boolean ): boolean {
  const options = getOptions( prompt );
  if ( value === "" || ! value.split( "\n" ).every( o => options.includes( o ))) {
    if ( prompt.required && throwErrors )
      throw new Error( `Error: missing required multi select prompt ${prompt.name}` );
    return false;
  }

  return true;
}
