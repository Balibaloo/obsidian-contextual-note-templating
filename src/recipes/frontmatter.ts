import { App, FrontMatterCache, Notice, TAbstractFile, TFile, TFolder, parseYaml } from "obsidian";
import { Recipe, NewNoteProperties, FrontmatterProblem } from ".";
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

import { schema, FMSchemaPart, normaliseFrontmatter, readValues, fmIsTrue, toSnakeCase } from "./schema";
import { NoteFm, RecipeFm, VariationFm, PromptFm, MakeForFm, NewNoteFm } from "./schema";
import { DEFAULT_PROMPT_VARIABLES_NOTE, parseNotePromptFrontmatter } from "src/prompts/providers/note";

export async function getRecipesFromTFile( app: App, file:TFile): Promise<Recipe[]> {
  return getRecipesFromFM( app, await getFrontmatter( app, file ), file);
}

// Explains why Obsidian reads no properties from a note
export async function getFrontmatterProblem( app: App, note: TFile ): Promise<FrontmatterProblem | undefined> {
  if ( app.metadataCache.getFileCache( note )?.frontmatter )
    return undefined;

  const noProperties = { message: `"${note.basename}" has no properties`, blocksRecipes: false };

  const text = await app.vault.cachedRead( note );
  const propertiesBlock = text.match(/^(\s*)---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(\r?\n|$)/);
  if ( ! propertiesBlock )
    return noProperties;

  const [ , textBefore, yamlText ] = propertiesBlock;

  const topLevelKeys = [ ...yamlText.matchAll(/^([^\s#:-][^:]*):/gm) ].map( match => match[1] );
  const hidesRecipes = topLevelKeys.some( key => schema.note.bySpelling.has( toSnakeCase( key )));

  let properties: unknown;
  try {
    properties = parseYaml( yamlText );
  } catch (e) {
    return { message: `The properties of "${note.basename}" are invalid, so they cannot be read`, blocksRecipes: hidesRecipes };
  }

  // Two lines of --- with other text between them are not properties
  if ( typeof properties !== "object" || properties === null || properties instanceof Array )
    return noProperties;

  // Obsidian only reads properties when the first --- is the very first line of the note
  if ( textBefore !== "" )
    return { message: `The properties of "${note.basename}" are not read, because there is a space or an empty line before the first ---`, blocksRecipes: hidesRecipes };

  return undefined;
}

function getRecipesFromFM(app: App, fm: FrontMatterCache, sourceFile: TFile): Recipe[] {
  const newRecipes: Recipe[] = (fm?.note_recipes || []).map((rFm: unknown): Recipe => {
    fmValidateRecipe( rFm as FrontMatterCache );
    const r = readValues( rFm, schema.recipe ) as RecipeFm;
    return {
      name: r.make_a,
      hidden: r.hidden,
      disabled: r.disabled,
      variations: getVariatiosFromFM(app, r),
      newNoteProperties: getNewNoteProperties(app, r),
      sourceNotePath: sourceFile.path,
    }
  }).filter(( i: Recipe ) => ! i.disabled );

  return newRecipes;
}

function getVariatiosFromFM(app: App, fm: RecipeFm): Variation[] {
  return (fm?.variations || []).map((vFm: unknown): Variation => {
    fmValidateVariation( vFm as FrontMatterCache );
    const v = readValues( vFm, schema.variation ) as VariationFm;
    return {
      name: v.called,
      hidden: v.hidden,
      disabled: v.disabled,
      newNoteProperties: getNewNoteProperties(app, v),
    }
  }).filter(( t: Variation ) => ! t.disabled );
}

function getNewNoteProperties(app: App, normalFm: NewNoteFm & { make_for?: unknown }): NewNoteProperties {
  const makeFor = readValues( normalFm.make_for, schema.make_for ) as MakeForFm;

  return {
    output_filename: normalFm.with_name,
    output_folder_path: normalFm.in_folder,
    prompts: getPromptsFromFM(app,normalFm),
    with_template: normalFm.with_template,
    selection_replace_template: normalFm.replaces_selection_with,
    make_for: typeof normalFm?.make_for === 'string' 
      ? { 
        ...DEFAULT_PROMPT_VARIABLES_NOTE,
        filter_set_name: normalFm.make_for,
        vault_root: false,
      } 
      : normalFm?.make_for === null || normalFm?.make_for === undefined
        ? null
        : {
          ...parseNotePromptFrontmatter(app, makeFor),
          vault_root: makeFor.vault_root,
          },
  }
}

// Properties that are not written are left unset, and their defaults are added by withPromptDefaults when the prompt is used.
// This lets a prompt with the same name in another recipe or variation change only the properties that it writes.
// The values are read as the types that recipeSchema.yaml gives them, so true|false and number properties need no handling here.

function getPromptsFromFM(app: App, fm: NewNoteFm): PartialPrompt[] {
  return (fm?.with_prompts || []).map((pFm: unknown): PartialPrompt => {
    fmValidatePrompt( pFm as FrontMatterCache );
    const p = readValues( pFm, schema.prompt ) as PromptFm;

    const basePrompt: PartialPrompt = {
      name: p.called,
      type: PromptType[p.of_type as keyof typeof PromptType],
      disabled: p.disabled,
      hidden: p.hidden,
      required: p.is_required,
      use_selection: p.uses_selection,
      initial: p.is_initially,
      placeholder: p.hinted_as,
      prompt: p.that_prompts,
      description: p.described_as,
    }

    // Get properties of all types because the type can change after merging
    const typeProperties = Object.values( variableProviderVariableParsers )
      .map( parseTypeProperties => withoutUnsetProperties( parseTypeProperties(app, p) ));

    return Object.assign(basePrompt, ...typeProperties);
  }).filter(( tv: PartialPrompt ) => ! tv.disabled )
}



async function getFrontmatter(app: App, note: TFile, visited: string[]| null = null): Promise<FrontMatterCache> {
  return new Promise(async (resolve, reject) => {
    
    // Normalize properties to their unique identiffying name 
    const fullNoteFm = normaliseFrontmatter( app.metadataCache.getFileCache(note)?.frontmatter || {} );

    // Remove disabled items
    const fm = fullNoteFm.note_recipes !== undefined 
      ? { ...fullNoteFm, note_recipes: withoutDisabledItems( fullNoteFm.note_recipes ) }
      : fullNoteFm;
    
    visited = visited || new Array<string>();

    // Resolve note import contents
    const importsPaths: string[] = ( readValues( fm, schema.note ) as NoteFm ).note_recipes_import_from ?? [];

    let fmImports = {}
    for (let path of importsPaths) {
      const resolvedPath = resolvePathRelativeToAbstractFile(path, note) + ".md";
      const importFile = app.vault.getAbstractFileByPath(resolvedPath);

      // Check for circular imports
      if (visited.contains(resolvedPath)){
        console.error("Error: Circular dependency of",resolvedPath,"in", visited);
        return reject(new Error(`Error getting frontmatter: \nCircular import of ${path} in ${note.name}`));
      }

      if (!(importFile instanceof TFile)) {
        console.error("Error: importing non-note",resolvedPath);
        continue;
      }

      try {
        const fmI = await getFrontmatter(app, importFile, [...visited, resolvedPath])
        fmImports = namedObjectDeepMerge(fmImports, fmI);
      } catch (e){
        reject(e instanceof Error ? e : new Error(String(e)))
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
function getNamedItemName( item: unknown ): string | undefined {
  const named = item as { name?: string, make_a?: string, called?: string } | null | undefined;
  return named?.name ?? named?.make_a ?? named?.called;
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

// https://stackoverflow.com/questions/27936772/how-to-deep-merge-instead-of-shallow-merge
export function namedObjectDeepMerge<T>(obj1: T, obj2: unknown): T {
  const clone1: unknown = structuredClone(obj1);
  const clone2: unknown = structuredClone(obj2);

  if (clone2 instanceof Array && clone1 instanceof Array) {
    // merge same name items, push new items 
    clone2.forEach((item: unknown) => {
      const itemName = getNamedItemName(item);
      const sharedIndex = clone1.findIndex((v: unknown) => itemName && getNamedItemName(v) === itemName);
      if (sharedIndex === -1)
        return clone1.push(item);

      clone1[sharedIndex] = namedObjectDeepMerge(clone1[sharedIndex], item);
    })
  } else if (clone2 instanceof Object && clone1 instanceof Object) {
    // Merge items by key
    const merged = clone1 as { [key: string]: unknown };
    const added = clone2 as { [key: string]: unknown };
    for (let key in added) {
      merged[key] = namedObjectDeepMerge(merged[key], added[key]);
    }
  } else {
    // Else primitive value
    const isUnset = clone2 === null || clone2 === "" || clone2 === undefined;
    return ( isUnset ? clone1 : clone2 ) as T;
  }

  return clone1 as T;
};

function fmValidateRecipe( fm:FrontMatterCache ){
  validateFmSchema( fm, schema.recipe );
}

function fmValidateVariation( fm:FrontMatterCache ){
  validateFmSchema( fm, schema.variation );
}

function fmValidatePrompt( fm:FrontMatterCache ){
  validateFmSchema( fm, schema.prompt );
}


const OUTDATED_PROPERTIES = [
  "output_pathname",
  "output_pathname_template",
  "outputs_to_pathname",
  "outputs_to_templated_pathname",
];

// Expects frontmatter where the properties already have their canonical names, see normaliseFrontmatter
function validateFmSchema( fm:FrontMatterCache, schemaPart:FMSchemaPart ){
  const name = schemaPart.displayName;
  const exampleKeys = schemaPart.properties.map( p => p.canonicalName );
  const unknownKeys = Object.keys( fm ).filter( k => ! exampleKeys.contains(k))

  // Catch missing required keys
  const missingRequiredKeys = schemaPart.properties
    .filter( p => fm[p.canonicalName] === null || fm[p.canonicalName] === undefined )
    .filter( p => p.required )
    .map( p => p.canonicalName );
    
  if (missingRequiredKeys.length > 0){
    throw new Error(`${name} is missing required properties: ${missingRequiredKeys.join(", ")}`)
  }

  if ( unknownKeys.length === 0 ) return;

  if (unknownKeys.find( k => OUTDATED_PROPERTIES.includes( k ))){
    new Notice("Warning: found outdated properties, please check the console for more information")
  }

  const examplePropertyStrings = schemaPart.properties.map( p => `${p.canonicalName}: "${p.schemaFm}"`)

  console.warn(`Unrecognized ${name} properties: [ ${unknownKeys.join(", ")} ]
Valid ${name} properties:
- ${examplePropertyStrings.join("\n- ")}`)
}