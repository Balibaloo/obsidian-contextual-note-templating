import { App, Notice, TFolder } from "obsidian";
import { getRelativePath, Prompt } from "..";
import { getFilteredOpener } from "../../dependencies";
import { FilteredOpenerMissingNotice } from "src/notice";
import { schema } from "src/recipes/schema";

export type PromptVariables_Folder = {
  root_folder: string,
  depth: number,
  include_roots?: boolean,
  filter_set_name: string,
  include_path_name: string,
  exclude_path_name: string,
  include_folder_name: string,
  exclude_folder_name: string,
  folder_output_format: string,
};

export const parseFolderPromptFrontmatter = (app: App, fm:any) => ({
  root_folder: fm.in_folder,
  depth: fm.at_depth,
  include_roots: fm.includes_roots,
  filter_set_name: fm.filter_set_name ?? fm.folder_filter_set_name,
  include_path_name: fm.include_path_name ?? fm.path_name,
  exclude_path_name: fm.exclude_path_name,
  include_folder_name: fm.include_folder_name ?? fm.folder_name,
  exclude_folder_name: fm.exclude_folder_name,
  folder_output_format: fm.folder_output_format,
})

export async function getFolderPromptValue( app:App, prompt:Prompt&PromptVariables_Folder, existingValue:string, sourceNotePath:string ): Promise<string> {
  const parentFolderPath = sourceNotePath?.split("/").slice(0, -1).join("/") ?? "/";

  if (!validateFolder(app, prompt, existingValue, parentFolderPath, false)) {
    if ( existingValue )
      new Notice(`Invalid selection: ${existingValue}`);
    
    try {
      const filteredOpener = getFilteredOpener(app);
      if (!filteredOpener) {
        new FilteredOpenerMissingNotice();
      }

      const newProjectFolder = await filteredOpener?.api_getFolder({
          name: prompt.filter_set_name,
          rootFolder: prompt.root_folder,
          includePathName: getRelativePath( prompt.include_path_name, parentFolderPath ),
          excludePathName: getRelativePath( prompt.exclude_path_name, parentFolderPath ),
          includeFolderName: prompt.include_folder_name,
          excludeFolderName: prompt.exclude_folder_name,
          includeParents: prompt.include_roots,
          depth: prompt.depth,
        });
      if (!(newProjectFolder instanceof TFolder))
        throw new Error(`Error: Filtered Opener plugin did not return a folder for prompt ${prompt.name}`);
      
      existingValue = newProjectFolder.path;
    } catch (e){
      console.error(e);
    }
    validateFolder(app, prompt, existingValue, parentFolderPath, true);
  }

  
  prompt.folder_output_format ??= schema.prompt.defaults.folder_output_format;
  
  // @ts-ignore earlier validateFolder ensured that return value is a valid folder
  const absolutePath = getRelativePath( existingValue, parentFolderPath ) as string;
  if ( prompt.folder_output_format === "name" ){
    // If absolute path has no slash then it is in root
    return absolutePath.split("/").at(-1) || absolutePath;
  }
  
  return absolutePath;
}


function validateFolder(app: App, prompt: Prompt & PromptVariables_Folder, value: string, relativeRootPath:string, throwErrors: boolean): boolean {
  const resolvedPath = getRelativePath( value, relativeRootPath );

  if (!resolvedPath || !(app.vault.getAbstractFileByPath( resolvedPath ) instanceof TFolder)) {
    if (prompt.required && throwErrors)
      throw new Error(`Error: missing required folder prompt ${prompt.name}`);
    return false;
  }

  return true;
}