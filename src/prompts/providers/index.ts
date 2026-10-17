import { App } from "obsidian";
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

export enum PromptType {
  text = "text",
  number = "number",
  natural_date = "natural_date",
  note = "note",
  folder = "folder",
}

export type PromptVariables =
  | PromptVariables_Text
  | PromptVariables_Number
  | PromptVariables_NaturalDate
  | PromptVariables_Folder;


export type PromptVariablesLut = {
  [T in PromptType]: {
    [PromptType.text]: PromptVariables_Text,
    [PromptType.number]: PromptVariables_Number,
    [PromptType.natural_date]: PromptVariables_NaturalDate,
    [PromptType.note]: PromptVariables_Note,
    [PromptType.folder]: PromptVariables_Folder,
  }[T]
};


export const promptProviderVariableParsers: {
  [K in keyof PromptVariablesLut]: (app: App, fm: any) => PromptVariablesLut[K];
} = {
  [PromptType.text]: parseTextPromptFrontmatter,
  [PromptType.number]: parseNumberPromptFrontmatter,
  [PromptType.natural_date]: parseNaturalDatePromptFrontmatter,
  [PromptType.note]: parseNotePromptFrontmatter,
  [PromptType.folder]: parseFolderPromptFrontmatter,
};

export const promptProviderVariableGetters: {
  [K in keyof PromptVariablesLut]: (app: App, variable: Prompt & PromptVariablesLut[K], value: string, sourceNotePath: string) => Promise<string>;
} = {
  [PromptType.text]: getTextPromptValue,
  [PromptType.number]: getNumberPromptValue,
  [PromptType.natural_date]: getNaturalDatePromptValue,
  [PromptType.note]: getNotePromptValue,
  [PromptType.folder]: getFolderPromptValue,
};

