import { App, FrontMatterCache, Notice, TAbstractFile, TFile, TFolder } from "obsidian";
import { Recipe, NewNoteProperties, } from ".";
import { 
  Variation, 
} from "../variations";
import { 
  getRelativePath,
  Prompt,
  PartialPrompt, 
  PromptType, 
  variableProviderVariableParsers,
  withoutUnsetProperties,
} from "../prompts";

// @ts-ignore yaml bundled by esbuild-yaml
import recipeSchema from "../../recipeSchema.yaml";
import { DEFAULT_PROMPT_VARIABLES_NOTE, parseNotePromptFrontmatter } from "src/prompts/providers/note";

export async function getRecipesFromTFile( app: App, file:TFile): Promise<Recipe[]> {
  return getRecipesFromFM( app, await getFrontmatter( app, file ), file);
}

function getRecipesFromFM(app: App, fm: FrontMatterCache, sourceFile: TFile): Recipe[] {
  const newRecipes: Recipe[] = (fm?.note_recipes || []).map((iFm: any): Recipe => {
    fmValidateRecipe( iFm );
    return {
      name: iFm.make_a,
      hidden: typeof iFm?.hidden === "undefined" ? undefined :
        typeof iFm?.hidden === "boolean" ? iFm?.hidden :
        Boolean(iFm?.hidden?.[0]?.toUpperCase() === "T"),
      disabled: typeof iFm?.disabled === "undefined" ? undefined :
        typeof iFm?.disabled === "boolean" ? iFm?.disabled :
        Boolean(iFm?.disabled?.[0]?.toUpperCase() === "T"),
      variations: getVariatiosFromFM(app, iFm),
      newNoteProperties: getNewNotePropertiesFromFM(app, iFm),
      sourceNotePath: sourceFile.path,
    }
  }).filter(( i: Recipe ) => ! i.disabled );

  return newRecipes;
}

function getVariatiosFromFM(app: App, fm: FrontMatterCache): Variation[] {
  return (fm?.variations || []).map((tFm: any): Variation =>
  (fmValidateVariation( tFm ), {
    name: tFm.called,
    hidden: typeof tFm?.hidden === "undefined" ? undefined :
      typeof tFm?.hidden === "boolean" ? tFm?.hidden :
      Boolean(tFm?.hidden?.[0]?.toUpperCase() === "T"),
    disabled: typeof tFm?.disabled === "undefined" ? undefined :
      typeof tFm?.disabled === "boolean" ? tFm?.disabled :
      Boolean(tFm?.disabled?.[0]?.toUpperCase() === "T"),
    newNoteProperties: getNewNotePropertiesFromFM(app, tFm),
  })
  ).filter(( t: Variation ) => ! t.disabled );
}

function getNewNotePropertiesFromFM(app: App, fm: FrontMatterCache): NewNoteProperties {
  return {
    output_filename: fm.with_name,
    output_folder_path: fm.in_folder,
    prompts: getPromptsFromFM(app,fm),
    with_template: fm.with_template,
    selection_replace_template: fm.replaces_selection_with,
    make_for: typeof fm?.make_for === 'string' 
      ? { 
        ...DEFAULT_PROMPT_VARIABLES_NOTE,
        filter_set_name: fm.make_for,
        vault_root: false,
      } 
      : fm?.make_for === null || fm?.make_for === undefined
        ? null
        : {
          ...parseNotePromptFrontmatter(app, fm.make_for),
          vault_root: typeof fm.make_for.vault_root === "undefined" ? undefined :
            typeof fm.make_for.vault_root === "boolean" ? fm.make_for.vault_root :
            Boolean(fm.make_for.vault_root?.[0]?.toUpperCase() === "T"),
          },
  }
}

// Properties that are not written are left unset, and their defaults are added by withPromptDefaults when the prompt is used.
// This lets a prompt with the same name in another recipe or variation change only the properties that it writes.

function getPromptsFromFM(app: App, fm: FrontMatterCache): PartialPrompt[] {
  return (fm?.with_prompts || []).map((v: any): PartialPrompt => {
    fmValidatePrompt( v );

    const basePrompt: PartialPrompt = {
      name: v.called,
      type: PromptType[v.of_type as keyof typeof PromptType],
      disabled: typeof v?.disabled === "undefined" ? undefined :
        typeof v?.disabled === "boolean" ? v?.disabled :
        Boolean(v?.disabled?.[0]?.toUpperCase() === "T"),
      hidden: typeof v?.hidden === "undefined" ? undefined :
        typeof v?.hidden === "boolean" ? v?.hidden :
        Boolean(v?.hidden?.[0]?.toUpperCase() === "T"),
      required: typeof v?.is_required === "undefined" || v?.is_required === "" ? undefined :
        typeof v?.is_required === "boolean" ? v?.is_required :
          Boolean(v?.is_required?.[0]?.toUpperCase() === "T"),
      use_selection: typeof v?.uses_selection === "undefined" || v?.uses_selection === "" ? undefined :
        typeof v?.uses_selection === "boolean" ? v?.uses_selection :
          Boolean(v?.uses_selection?.[0]?.toUpperCase() === "T"),
      initial: v.is_initially,
      placeholder: v.hinted_as,
      prompt: v.that_prompts,
      description: v.described_as,
    }

    // Get properties of all types because the type can change after merging
    const typeProperties = Object.values( variableProviderVariableParsers )
      .map( parseTypeProperties => withoutUnsetProperties( parseTypeProperties(app, v) ));

    return Object.assign(basePrompt, ...typeProperties);
  }).filter(( tv: PartialPrompt ) => ! tv.disabled )
}



async function getFrontmatter(app: App, note: TFile, visited: string[]| null = null): Promise<FrontMatterCache> {
  return new Promise(async (resolve, reject) => {
    
    const fullNoteFm = app.metadataCache.getFileCache(note)?.frontmatter || {};

    // Remove disabled items
    const fm = fullNoteFm.note_recipes !== undefined 
      ? { ...fullNoteFm, note_recipes: withoutDisabledItems( fullNoteFm.note_recipes ) }
      : fullNoteFm;
    
    visited = visited || new Array<string>();

    // Resolve note import contents
    const importPathsFM: string[] | string[][] = [fm.note_recipes_import_from || []];
    const importsPaths: string[] = importPathsFM.flat();

    let fmImports = {}
    for (let path of importsPaths) {
      const resolvedPath = resolvePathRelativeToAbstractFile(path, note) + ".md";
      const importFile = app.vault.getAbstractFileByPath(resolvedPath);

      // Check for circular imports
      if (visited.contains(resolvedPath)){
        console.error("Error: Circular dependency of",resolvedPath,"in", visited);
        return reject(`Error getting frontmatter: \nCircular import of ${path} in ${note.name}`);
      }

      if (!(importFile instanceof TFile)) {
        console.error("Error: importing non-note",resolvedPath);
        continue;
      }

      try {
        const fmI = await getFrontmatter(app, importFile, [...visited, resolvedPath])
        fmImports = namedObjectDeepMerge(fmImports, fmI);
      } catch (e){
        reject(e)
      }
    }

    resolve(namedObjectDeepMerge(fmImports, fm));
  })
}


export function resolvePathRelativeToAbstractFile(path: string | void, projectFile: TAbstractFile | TFile | TFolder): string | void {
  if (!path)
    return;

  const parentFolder = projectFile instanceof TFile ? projectFile.parent : projectFile;
  const newNoteFolderPath = getRelativePath( path, parentFolder?.path)
  if (!newNoteFolderPath)
    return;

  return newNoteFolderPath;
}

// To be able to merge multiple types of named objects
function getNamedItemName( item: any ): string | undefined {
  return item?.name ?? item?.make_a ?? item?.called;
}

// Removes disabled recipes, variations and prompts from frontmatter
type disablalble = Recipe | Variation | Prompt;
function withoutDisabledItems<T = disablalble | disablalble[] >( value: T ): T {

  if ( value instanceof Array ) {
    return value
      .filter( item => ! fmIsTrue( item?.disabled ))
      .map( withoutDisabledItems ) as unknown as T;
  }

  if ( value instanceof Object) {
    return Object.fromEntries(
      Object.entries( value ).map(([ key, v ]) => [ key, withoutDisabledItems( v ) ])
    ) as T;
  }

  return value;
}

// Frontmatter booleans can be written as true/false or as text
function fmIsTrue( value: any ): boolean {
  return typeof value === "boolean" ? value : value?.[0]?.toUpperCase?.() === "T";
}

// https://stackoverflow.com/questions/27936772/how-to-deep-merge-instead-of-shallow-merge
export function namedObjectDeepMerge(obj1: any, obj2: any) {
  const clone1 = structuredClone(obj1);
  const clone2 = structuredClone(obj2);

  if (clone2 instanceof Array && clone1 instanceof Array) {
    // merge same name items, push new items 
    clone2.forEach((item: any) => {
      const itemName = getNamedItemName(item);
      const sharedIndex = clone1.findIndex((v: any) => itemName && getNamedItemName(v) === itemName);
      if (sharedIndex === -1)
        return clone1.push(item);

      clone1[sharedIndex] = namedObjectDeepMerge(clone1[sharedIndex], item);
    })
  } else if (clone2 instanceof Object && clone1 instanceof Object) {
    // Merge items by key
    for (let key in clone2) {
      clone1[key] = namedObjectDeepMerge(clone1[key], clone2[key]);
    }
  } else {
    // Else primitive value
    return ![null, "", undefined].includes(clone2) ? clone2 : clone1;
  }

  return clone1;
};

function fmValidateRecipe( fm:FrontMatterCache ){
  const exampleRecipe = recipeSchema["note_recipes"]?.[0];
  if (!exampleRecipe){
    throw new Error("Failed to get schema for recipe")
  }

  validateFmSchema( fm, exampleRecipe, "recipe");
}

function fmValidateVariation( fm:FrontMatterCache ){
  const exampleVariation = recipeSchema["note_recipes"]?.[0]?.["variations"]?.[0];
  if (!exampleVariation){
    throw new Error("Failed to get schema for variation")
  }
  
  validateFmSchema( fm, exampleVariation, "variation");
}

function fmValidatePrompt( fm:FrontMatterCache ){
  const examplePrompt = recipeSchema["note_recipes"]?.[0]?.["with_prompts"]?.[0];
  if (!examplePrompt){
    throw new Error("Failed to get schema for prompt");
  }

  validateFmSchema( fm, examplePrompt, "prompt");
}

function validateFmSchema( fm:FrontMatterCache, schema:FrontMatterCache, name:string){
  const exampleKeys = Object.keys(schema);
  const unknownKeys = Object.keys( fm ).filter( k => ! exampleKeys.contains(k))

  // Catch missing required keys
  const unusedKeys = exampleKeys.filter( k => ( ! Object.keys(fm).contains(k)) || (fm[k] === null || fm[k] === undefined))
  const missingRequiredKeys = unusedKeys.filter(k => schema[k].includes?.("!"))
  if (missingRequiredKeys.length > 0){
    throw new Error(`${name} is missing required properties: ${missingRequiredKeys.join(", ")}`)
  }
  
  if ( unknownKeys.length === 0 ) return;

  if (Object.keys( fm ).find( k => ["output_pathname", "output_pathname_template", "replaces_selection_with_templated", "with_prompts"].includes( k ))){
    new Notice("Warning: found outdated properties, please check the console for more information")
  }

  const examplePropertyStrings = exampleKeys.map( k => `${k}: "${schema[k]}"`)
  
  console.warn(`Unrecognized ${name} properties: [ ${unknownKeys.join(", ")} ]
Valid ${name} properties:
- ${examplePropertyStrings.join("\n- ")}`)
}