import { App } from "obsidian";
import { schema, PromptFm } from "src/recipes/schema";
import { Prompt } from "..";
import { 
  PromptVariables_Text, 
  getTextPromptValue, 
  parseTextPromptFrontmatter 
} from "./text";
import { PromptVariables_Number, 
  getNumberPromptValue, 
  parseNumberPromptFrontmatter 
} from "./number";
import {
  PromptVariables_NaturalDate,
  getNaturalDatePromptValue, 
  parseNaturalDatePromptFrontmatter
} from "./natural_date";
import {
  PromptVariables_Folder,
  getFolderPromptValue,
  parseFolderPromptFrontmatter
} from "./folder";
import { 
  PromptVariables_Note, 
  getNotePromptValue, 
  parseNotePromptFrontmatter 
} from "./note";
import {
  PromptVariables_Dropdown,
  getDropdownPromptValue,
  parseDropdownPromptFrontmatter
} from "./dropdown";
import {
  PromptVariables_YesNo,
  getYesNoPromptValue,
  parseYesNoPromptFrontmatter
} from "./yes_no";
import {
  PromptVariables_MultiSelect,
  getMultiSelectPromptValue,
  parseMultiSelectPromptFrontmatter
} from "./multi_select";

export enum PromptType {
  text = "text",
  text_multiline = "text_multiline",
  number = "number",
  natural_date = "natural_date",
  note = "note",
  folder = "folder",
  dropdown = "dropdown",
  yes_no = "yes_no",
  multi_select = "multi_select",
}

// A type that is in only one of the two lists is quietly read as a text prompt
const typesInCode: string[] = Object.values( PromptType );
const typesInSchema: string[] = schema.prompt.byCanonicalName.of_type.options;
const typesInOneList = [
  ...typesInCode.filter( type => ! typesInSchema.includes( type )),
  ...typesInSchema.filter( type => ! typesInCode.includes( type )),
];
if ( typesInOneList.length > 0 )
  throw new Error(`The prompt types in PromptType and in (of_)type in recipeSchema.yaml are not the same: ${typesInOneList.join(", ")}`);

export type PromptVariables =
  | PromptVariables_Text
  | PromptVariables_Number
  | PromptVariables_NaturalDate
  | PromptVariables_Folder
  | PromptVariables_Dropdown
  | PromptVariables_YesNo
  | PromptVariables_MultiSelect;


export type PromptVariablesLut = {
  [T in PromptType]: {
    [PromptType.text]: PromptVariables_Text,
    [PromptType.text_multiline]: PromptVariables_Text,
    [PromptType.number]: PromptVariables_Number,
    [PromptType.natural_date]: PromptVariables_NaturalDate,
    [PromptType.note]: PromptVariables_Note,
    [PromptType.folder]: PromptVariables_Folder,
    [PromptType.dropdown]: PromptVariables_Dropdown,
    [PromptType.yes_no]: PromptVariables_YesNo,
    [PromptType.multi_select]: PromptVariables_MultiSelect,
  }[T]
};


export const promptProviderVariableParsers: {
  [K in keyof PromptVariablesLut]: (app: App, fm: PromptFm) => PromptVariablesLut[K];
} = {
  [PromptType.text]: parseTextPromptFrontmatter,
  [PromptType.text_multiline]: parseTextPromptFrontmatter,
  [PromptType.number]: parseNumberPromptFrontmatter,
  [PromptType.natural_date]: parseNaturalDatePromptFrontmatter,
  [PromptType.note]: parseNotePromptFrontmatter,
  [PromptType.folder]: parseFolderPromptFrontmatter,
  [PromptType.dropdown]: parseDropdownPromptFrontmatter,
  [PromptType.yes_no]: parseYesNoPromptFrontmatter,
  [PromptType.multi_select]: parseMultiSelectPromptFrontmatter,
};

export const promptProviderVariableGetters: {
  [K in keyof PromptVariablesLut]: (app: App, variable: Prompt & PromptVariablesLut[K], value: string, sourceNotePath: string) => Promise<string>;
} = {
  [PromptType.text]: getTextPromptValue,
  [PromptType.text_multiline]: getTextPromptValue,
  [PromptType.number]: getNumberPromptValue,
  [PromptType.natural_date]: getNaturalDatePromptValue,
  [PromptType.note]: getNotePromptValue,
  [PromptType.folder]: getFolderPromptValue,
  [PromptType.dropdown]: getDropdownPromptValue,
  [PromptType.yes_no]: getYesNoPromptValue,
  [PromptType.multi_select]: getMultiSelectPromptValue,
};

