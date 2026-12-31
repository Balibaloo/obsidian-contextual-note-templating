import { App, Notice } from "obsidian";
import { Prompt } from "..";
import { ChooseOnePrompt } from "../suggest";
import { PromptFm, schema } from "src/recipes/schema";

export type PromptVariables_YesNo = {
  yes_value?: string,
  no_value?: string,
  yes_label?: string,
  no_label?: string,
};

export const parseYesNoPromptFrontmatter = ( app: App, fm: PromptFm ) => ({
  yes_value: fm.yes_value,
  no_value: fm.no_value,
  yes_label: fm.yes_label,
  no_label: fm.no_label,
})

const YES_ANSWERS = ["yes", "y", "true"];
const NO_ANSWERS = ["no", "n", "false"];

function getYesNoLabels( prompt: PromptVariables_YesNo ): [ yes: string, no: string ] {
  const defaults = schema.prompt.defaults;
  return [ prompt.yes_label || defaults.yes_label, prompt.no_label || defaults.no_label ];
}

export async function getYesNoPromptValue( app: App, prompt: Prompt&PromptVariables_YesNo, existingValue:string, sourceNotePath: string ):Promise<string>{
  const [ yesLabel, noLabel ] = getYesNoLabels( prompt );

  // A label is also an answer
  const asAnswer = ( text: string ) => {
    const answer = text.trim().toLowerCase();
    if ( answer === yesLabel.toLowerCase()) return "yes";
    if ( answer === noLabel.toLowerCase()) return "no";
    return answer;
  };

  let answer = asAnswer( existingValue );
  if ( ! validateYesNo( app, prompt, answer, false )) {
    if ( existingValue )
      new Notice( `Invalid selection: ${existingValue}` );

    const initial = NO_ANSWERS.includes( asAnswer( prompt.initial )) ? noLabel : yesLabel;

    // Y and N answer whatever the labels are
    const choices = { options: [ yesLabel, noLabel ], keys: [ "yes", "no" ], inline: true, submitsOnKey: true };

    answer = "";
    try {
      answer = asAnswer( await ChooseOnePrompt.Choose( app, { ...prompt, initial }, choices,
        text => validateYesNo( app, prompt, asAnswer( text ), false ),
        "Error: Please choose an answer"
      ));
    } catch ( e ){
      console.error( e );
    }
    validateYesNo( app, prompt, answer, true );
  }

  if ( YES_ANSWERS.includes( answer ))
    return prompt.yes_value ?? schema.prompt.defaults.yes_value;
  if ( NO_ANSWERS.includes( answer ))
    return prompt.no_value ?? schema.prompt.defaults.no_value;

  return "";
}

function validateYesNo( app: App, prompt: Prompt & PromptVariables_YesNo, answer: string, throwErrors: boolean ): boolean {
  if ( ! [ ...YES_ANSWERS, ...NO_ANSWERS ].includes( answer )) {
    if ( prompt.required && throwErrors )
      throw new Error( `Error: missing required yes no prompt ${prompt.name}` );
    return false;
  }

  return true;
}
