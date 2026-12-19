import { App, Notice, TFile } from "obsidian";
import { getRelativePath, Prompt } from "..";
import { FilteredOpenerMissingNotice } from "src/notice";

export const DEFAULT_PROMPT_VARIABLES_NOTE : PromptVariables_Note = {
  filter_set_name: "",
  include_path_name: "",
  exclude_path_name: "",
  include_note_name: "",
  exclude_note_name: "",
  include_tags: "",
  exclude_tags: "",
  note_output_format: "",
}

export type PromptVariables_Note = {
  filter_set_name: string,
  include_path_name: string,
  exclude_path_name: string,
  include_note_name: string,
  exclude_note_name: string,
  include_tags: string,
  exclude_tags: string,
  note_output_format: string,
};

export const parseNotePromptFrontmatter = (app: App, fm:any) : PromptVariables_Note => ({
  filter_set_name: fm.filter_set_name ?? fm.note_filter_set_name,
  include_path_name: fm.include_path_name ?? fm.path_name,
  exclude_path_name: fm.exclude_path_name,
  include_note_name: fm.include_note_name ?? fm.note_name,
  exclude_note_name: fm.exclude_note_name,
  include_tags: fm.include_tags ?? fm.tags,
  exclude_tags: fm.exclude_tags,
  note_output_format: fm.note_output_format,
})

export async function getNotePromptValue( app:App, prompt:Prompt&PromptVariables_Note, existingValue:string, sourceNotePath:string ): Promise<string> {
  const parentFolderPath = sourceNotePath?.split("/").slice(0, -1).join("/") ?? "/";

  if (!validateNote(app, prompt, existingValue, parentFolderPath, false)) {
    if ( existingValue )
      new Notice(`Invalid selection: ${existingValue}`);
    
    try {
      const filteredOpener = (app as any).plugins.plugins["filtered-opener"];
      if (!filteredOpener) {
        new FilteredOpenerMissingNotice();
      }
       

      const selectedNote = await filteredOpener.api_getNote({
        name: prompt.filter_set_name,
        includePathName: getRelativePath( prompt.include_path_name, parentFolderPath ),
        excludePathName: getRelativePath( prompt.exclude_path_name, parentFolderPath ),
        includeNoteName: prompt.include_note_name,
        excludeNoteName: prompt.exclude_note_name,
        includeTags: prompt.include_tags,
        excludeTags: prompt.exclude_tags,
      });

      if (!(selectedNote instanceof TFile))
        throw new Error(`Error: Filtered Opener plugin did not return a note for prompt ${prompt.name}`);
                  
      existingValue = selectedNote.path;
    } catch (e){
      console.log(e);
    }
    validateNote(app, prompt, existingValue, parentFolderPath, true);
  }

    
  if ( !["path","name"].contains( prompt.note_output_format ) ){
    if ( prompt.note_output_format )
      console.warn("Unrecognized note_output_format value:", prompt.note_output_format);
    
    prompt.note_output_format = "path";
  }
  
  // @ts-ignore earlier validateNote ensured that return value is a valid note
  const absolutePath = getRelativePath( existingValue, parentFolderPath ) as string;
  if ( prompt.note_output_format === "name" ){
    // If absolute path has no slash then it is in root
    return absolutePath.split("/").at(-1) || absolutePath;
  }
  
  return absolutePath;
}


function validateNote(app: App, prompt: Prompt & PromptVariables_Note, value: string, relativeRootPath:string, throwErrors: boolean): boolean {
  const resolvedPath = getRelativePath( value , relativeRootPath );

  if ( ! resolvedPath || ! (app.vault.getAbstractFileByPath( resolvedPath + ".md" ) instanceof TFile)) {
    if (prompt.required && throwErrors)
      throw new Error(`Error: missing required note prompt ${prompt.name}`);
    return false;
  }

  return true;
}