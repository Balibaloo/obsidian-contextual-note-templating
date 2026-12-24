import { App } from "obsidian";

// Obsidian's typings do not include the plugins that are installed
type AppWithPlugins = App & {
  plugins: {
    plugins: { [id: string]: unknown },
    getPlugin: ( id: string ) => unknown,
  },
};

type FilterSetRules = { [rule: string]: unknown };

export type FilteredOpenerPlugin = {
  manifest: { version: string },
  api_getNote: ( noteFilterSet?: string | FilterSetRules ) => Promise<unknown>,
  api_getFolder: ( folderFilterSet?: string | FilterSetRules ) => Promise<unknown>,
  api_getListOfNoteFilterSets: () => { name: string }[],
  api_makeNewNoteFilterSet: () => Promise<string>,
  api_exposeNoteFilterSetInputs: (
    containerEl: HTMLElement,
    filterSetName: string,
    description: string,
    deletable: boolean,
    renamable: boolean,
    refreshDisplay: () => void,
  ) => void,
};

type ParsedDate = {
  formattedString: string,
  moment: {
    isValid: () => boolean,
    isAfter: ( date: unknown ) => boolean,
    isBefore: ( date: unknown ) => boolean,
    format: ( format: string ) => string,
  },
};

export type NaturalLanguageDatesPlugin = {
  parseDate: ( text: string ) => ParsedDate,
};

export function getFilteredOpener( app: App ): FilteredOpenerPlugin | undefined {
  return (app as AppWithPlugins).plugins.plugins["filtered-opener"] as FilteredOpenerPlugin | undefined;
}

export function getNaturalLanguageDates( app: App ): NaturalLanguageDatesPlugin {
  const naturalLanguageDates = (app as AppWithPlugins).plugins.getPlugin("nldates-obsidian") as NaturalLanguageDatesPlugin | null;
  if ( ! naturalLanguageDates )
    throw new Error("Natural Language dates is required for natural date parsing. Please install it from the community plugin settings");

  return naturalLanguageDates;
}
