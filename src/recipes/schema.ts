// @ts-ignore yaml bundled by esbuild-yaml
import recipeSchema from "../../recipeSchema.yaml";

// Reads the spellings, type and default of every property from recipeSchema.yaml.
// Must not import obsidian, because esbuild.config.mjs also runs this file to check the schema when building.

export type Frontmatter = { [key: string]: unknown };

export type ValueType =
  | "text"
  | "number"
  | "boolean"
  | "choice"
  | "text_or_list"
  | "list"
  | "properties";

type ValueSchema = {
  type: ValueType,
  options: string[],
  optionSpellings: Map<string, string>,
  required: boolean,
  default: string | number | boolean | undefined,
}

export type PropertySchema = ValueSchema & {
  canonicalName: string,  // the first spelling with all of its optional parts
  spellings: string[],
  schemaFm: unknown,
}

export type FMSchemaPart = {
  displayName: string,
  properties: PropertySchema[],
  bySpelling: Map<string, PropertySchema>,
  byCanonicalName: { [name: string]: PropertySchema },
  defaults: Frontmatter,
}

function isObject( value: unknown ): value is Frontmatter {
  return typeof value === "object" && value !== null && !( value instanceof Array );
}

function isUnset( value: unknown ): boolean {
  return value === undefined || value === null || value === "";
}

export function toSnakeCase( name: string ): string {
  return name.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

// Handle all the possible truthy/falsy types in FM
export function fmIsTrue( value: unknown, defaultValue: boolean | null = false ): boolean | undefined {
  if ( isUnset( value ))
    return defaultValue ?? undefined;

  if ( typeof value === "boolean" )
    return value;

  const firstCharacter = ( value as { [index: number]: unknown } )[0];
  return typeof firstCharacter === "string" && firstCharacter.toUpperCase() === "T";
}

// #region Schema parsing

// "(of_)type" -> ["of_type", "type"], the spelling with all of its optional parts comes first
function expandOptionalParts( spelling: string ): string[] {

  const optionalPart = spelling.match(/\(([^()]*)\)/);
  if ( ! optionalPart || optionalPart.index === undefined )
    return [ spelling ];


  const before = spelling.slice( 0, optionalPart.index );
  const after = spelling.slice( optionalPart.index + optionalPart[0].length );

  return [
    ...expandOptionalParts( before + optionalPart[1] + after ),
    ...expandOptionalParts( before + after ),
  ];
}

// Reads how the schema describes a value: "!text", "true|false (false)", "path|name (path)"
function parseValueSchema( schemaValue: unknown, what: string ): ValueSchema {
  if ( schemaValue instanceof Array )
    return { type: "list", options: [], optionSpellings: new Map(), required: false, default: undefined };

  if ( isObject( schemaValue ))
    return { type: "properties", options: [], optionSpellings: new Map(), required: false, default: undefined };

  const cannotBeRead = ( reason: string ) =>
    new Error(`recipeSchema.yaml: the value of ${what} cannot be read: "${schemaValue}"\n${reason}`);

  if ( typeof schemaValue !== "string" )
    throw cannotBeRead("Write the value in quotes");

  let description = schemaValue.trim();

  const required = description.startsWith("!");
  if ( required )
    description = description.slice(1).trim();

  let defaultText: string | undefined;
  const withDefault = description.match(/^(\S+)\s+\((.*)\)$/);
  if ( withDefault )
    [ , description, defaultText ] = withDefault;

  let type: ValueType;
  let options: string[] = [];
  const optionSpellings = new Map<string, string>();
  if ( description === "text" ) type = "text";
  else if ( description === "number" ) type = "number";
  else if ( description === "true|false" ) type = "boolean";
  else if ( description === "'text'|['text']" ) type = "text_or_list";
  else if ( /^[a-z0-9_()]+(\|[a-z0-9_()]+)+$/.test( description )) {
    type = "choice";

    // "bullet(_list)" -> the option is bullet_list, and it can also be written as bullet
    for ( const spellings of description.split( "|" ).map( expandOptionalParts )) {
      if ( spellings.some( s => s === "" || optionSpellings.has( s )))
        throw cannotBeRead( "Every word to choose from has to be different, and cannot be empty" );

      options.push( spellings[0] );
      spellings.forEach( s => optionSpellings.set( s, spellings[0] ));
    }
  }
  else throw cannotBeRead(`The type has to be text, number, true|false, 'text'|['text'] or a list of words like path|name.
A default goes after the type, in brackets: "text (./)"`);

  if ( defaultText === undefined )
    return { type, options, optionSpellings, required, default: undefined };

  if ( type === "boolean" && ! ["true", "false"].includes( defaultText ))
    throw cannotBeRead("The default has to be true or false");
  if ( type === "number" && Number.isNaN( Number( defaultText )))
    throw cannotBeRead("The default has to be a number. Put a description of the default in a comment");
  if ( type === "choice" && ! options.includes( defaultText ))
    throw cannotBeRead(`The default has to be one of ${options.join(", ")}`);

  const defaultValue = type === "boolean" ? defaultText === "true"
    : type === "number" ? Number( defaultText )
    : defaultText;

  return { type, options, optionSpellings, required, default: defaultValue };
}

function parseSchemaPart( schemaFM: Frontmatter, displayName: string, addedProperties: PropertySchema[] = [] ): FMSchemaPart {
  const partProperties: PropertySchema[] = Object.entries( schemaFM )
    .map(([ namePattern, childSchemaFm ]) => {

      const allowedSpellings = namePattern.split("|").flatMap( expandOptionalParts ).map( toSnakeCase );
      if ( allowedSpellings.includes("") )
        throw new Error(`recipeSchema.yaml: "${namePattern}" in ${displayName} has an empty spelling`);

      const canonicalName = allowedSpellings[0];

      const schemaFm = addedProperties.find( p => p.canonicalName === canonicalName )?.schemaFm ?? childSchemaFm;

      return { 
        canonicalName, 
        spellings: [ ...new Set( allowedSpellings ) ], 
        schemaFm, 
        ...parseValueSchema( schemaFm, `${canonicalName} in ${displayName}`)
      };
    }
  );

  const bySpelling = new Map<string, PropertySchema>();
  const collisions: string[] = [];
  for ( const thisProperty of partProperties ) {
    for ( const thisSpelling of thisProperty.spellings ) {
      const alreadyOwningProperty = bySpelling.get( thisSpelling );
      if ( alreadyOwningProperty )
        collisions.push(`"${thisSpelling}" is a spelling of both ${thisProperty.canonicalName} and ${alreadyOwningProperty.canonicalName}`);

      bySpelling.set( thisSpelling, thisProperty );
    }
  }

  if ( collisions.length > 0 )
    throw new Error(`recipeSchema.yaml: ${displayName} has spellings that collide:\n- ${collisions.join("\n- ")}`);

  return {
    displayName,
    properties: partProperties,
    bySpelling,
    byCanonicalName: Object.fromEntries( partProperties.map( p => [ p.canonicalName, p ])),
    defaults: Object.fromEntries( partProperties.filter( p => p.default !== undefined ).map( p => [ p.canonicalName, p.default ])),
  };
}

// Get schema from first schema item "parent:\n - schema"
function parseNestedSchemaPart( parentSchemaPart: FMSchemaPart, propertyName: string, displayName: string, addedProperties: PropertySchema[] = [] ): FMSchemaPart {

  const propertySchemaFm = parentSchemaPart.byCanonicalName[propertyName]?.schemaFm;

  const nestedSchemaFm = propertySchemaFm instanceof Array ? propertySchemaFm[0] : propertySchemaFm;
  if ( ! isObject( nestedSchemaFm ))
    throw new Error(`recipeSchema.yaml: ${parentSchemaPart.displayName} has no ${propertyName} to read the ${displayName} properties from`);

  return parseSchemaPart( nestedSchemaFm, displayName, addedProperties );
}

const noteSchemaPart = parseSchemaPart( recipeSchema, "note" );
const recipeSchemaPart = parseNestedSchemaPart( noteSchemaPart, "note_recipes", "recipe" );

export const schema = {
  note: noteSchemaPart,
  recipe: recipeSchemaPart as FMSchemaPart & { defaults: RecipeDefaults },
  // The prompts of a variation are the same as the prompts of a recipe, so the schema only writes them out once
  variation: parseNestedSchemaPart( recipeSchemaPart, "variations", "variation", [ recipeSchemaPart.byCanonicalName.with_prompts ]),
  prompt: parseNestedSchemaPart( recipeSchemaPart, "with_prompts", "prompt" ) as FMSchemaPart & { defaults: PromptDefaults },
  make_for: parseNestedSchemaPart( recipeSchemaPart, "make_for", "make_for" ),
};

// These defaults are added by the code when a recipe is used (see withPromptDefaults and runRecipeWithSelection),
// so the build fails if the schema stops giving one of them.
const RECIPE_DEFAULTS_THAT_THE_CODE_USES = [ "with_name", "in_folder", "replaces_selection_with" ] as const;
const PROMPT_DEFAULTS_THAT_THE_CODE_USES = [ "of_type", "is_required", "uses_selection", "that_prompts", "described_as", "note_output_format", "folder_output_format", "options_delimiter", "multi_select_output_as_links", "multi_select_output_layout", "yes_value", "no_value", "yes_label", "no_label" ] as const;

type RecipeDefaults = Required<Pick<RecipeFm, typeof RECIPE_DEFAULTS_THAT_THE_CODE_USES[number]>>;
type PromptDefaults = Required<Pick<PromptFm, typeof PROMPT_DEFAULTS_THAT_THE_CODE_USES[number]>>;

const DEFAULTS_THAT_THE_CODE_USES: { [schemaPart in keyof typeof schema]?: readonly string[] } = {
  recipe: RECIPE_DEFAULTS_THAT_THE_CODE_USES,
  prompt: PROMPT_DEFAULTS_THAT_THE_CODE_USES,
};

for ( const [ schemaPartName, names ] of Object.entries( DEFAULTS_THAT_THE_CODE_USES )) {
  const schemaPart = schema[schemaPartName as keyof typeof schema];
  const missing = names.filter( name => schemaPart.byCanonicalName[name]?.default === undefined );
  if ( missing.length > 0 )
    throw new Error(`recipeSchema.yaml: ${schemaPart.displayName} has to give a default for: ${missing.join(", ")}\nA default goes after the type, in brackets: "text (./)"`);
}

// #endregion

// #region Value types

// The values that readValues gives for each part of recipeSchema.yaml, under their canonical names

type HidableFm = {
  hidden?: boolean,
  disabled?: boolean,
};

export type NewNoteFm = {
  with_name?: string,
  in_folder?: string,
  with_template?: string,
  replaces_selection_with?: string,
  with_prompts?: unknown[],
};

export type NoteFm = {
  note_recipes_import_from?: string[],
  note_recipes?: unknown[],
};

export type RecipeFm = NewNoteFm & HidableFm & {
  make_a: string,
  make_for?: unknown,  // the name of a note filter set, or MakeForFm
  variations?: unknown[],
};

export type VariationFm = NewNoteFm & HidableFm & {
  called: string,
};

export type NoteRulesFm = {
  filter_set_name?: string,
  include_path_name?: string,
  exclude_path_name?: string,
  include_note_name?: string,
  exclude_note_name?: string,
  include_tags?: string,
  exclude_tags?: string,
};

export type MakeForFm = NoteRulesFm & {
  vault_root?: boolean,
};

export type PromptFm = HidableFm & NoteRulesFm & {
  called: string,
  of_type?: string,
  is_required?: boolean,
  that_prompts?: string,
  described_as?: string,
  is_initially?: string,
  uses_selection?: boolean,
  hinted_as?: string,
  matches_regex?: string,
  is_over?: number,
  is_under?: number,
  is_after?: string,
  is_before?: string,
  format?: string,
  note_output_format?: string,
  include_folder_name?: string,
  exclude_folder_name?: string,
  in_folder?: string,
  at_depth?: number,
  includes_roots?: boolean,
  folder_output_format?: string,
  with_options?: string[],
  options_delimiter?: string,
  multi_select_output_as_links?: boolean,
  multi_select_output_layout?: string,
  yes_value?: string,
  no_value?: string,
  yes_label?: string,
  no_label?: string,
};

// #endregion

// #region Note parsing

// Names that the schema does not know are kept as they were written, so that they are still reported as unrecognized
function withCanonicalNames( fm: Frontmatter, schemaPart: FMSchemaPart ): Frontmatter {
  const canonicalFM: Frontmatter = {};
  const keysSeenInFm: { [name: string]: string } = {};

  for ( const [ pKey, pValue ] of Object.entries( fm )) {
    const pSchema = schemaPart.bySpelling.get( toSnakeCase( pKey ));

    // Preserve unknown values
    if ( ! pSchema ) {
      canonicalFM[pKey] = pValue;
      continue;
    }

    // A key like "intents" or "templates" may be an unrelated property of the note, such as "intents: buy milk".
    // It is only taken as a list of recipes, variations or prompts when its value is a list
    if ( pSchema.type === "list" && !( pValue instanceof Array )) {
      if ( schemaPart !== schema.note )
        console.warn(`The ${schemaPart.displayName} property "${pKey}" is not a list, so it was not read as ${pSchema.canonicalName}`);

      canonicalFM[pKey] = pValue;
      continue;
    }

    const keyUsedPreviously = keysSeenInFm[pSchema.canonicalName];
    if ( keyUsedPreviously !== undefined ) {
      const keptKey = isUnset( pValue ) ? keyUsedPreviously : pKey;
      console.warn(`A ${schemaPart.displayName} has ${pSchema.canonicalName} more than once, as "${keyUsedPreviously}" and as "${pKey}". Using "${keptKey}"`);

      if ( isUnset( pValue ))
        continue;
    }

    canonicalFM[pSchema.canonicalName] = pValue;
    keysSeenInFm[pSchema.canonicalName] = pKey;
  }

  return canonicalFM;
}

function normaliseList( list: unknown, normaliseItem: ( item: unknown ) => unknown ): unknown {
  return list instanceof Array ? list.map( normaliseItem ) : list;
}

function normalisePrompt( prompt: unknown ): unknown {
  if ( ! isObject( prompt ))
    return prompt;

  const normalised = withCanonicalNames( prompt, schema.prompt );

  if ( typeof normalised.of_type === "string" ) {
    const type = toSnakeCase( normalised.of_type );
    normalised.of_type = schema.prompt.byCanonicalName.of_type.optionSpellings.get( type ) ?? type;
  }

  return normalised;
}

function withNormalisedPrompts( item: Frontmatter ): Frontmatter {
  if ( "with_prompts" in item )
    item.with_prompts = normaliseList( item.with_prompts, normalisePrompt );

  return item;
}

function normaliseVariation( variation: unknown ): unknown {
  if ( ! isObject( variation ))
    return variation;

  return withNormalisedPrompts( withCanonicalNames( variation, schema.variation ));
}

function normaliseRecipe( recipe: unknown ): unknown {
  if ( ! isObject( recipe ))
    return recipe;

  const normalised = withNormalisedPrompts( withCanonicalNames( recipe, schema.recipe ));

  if ( "variations" in normalised )
    normalised.variations = normaliseList( normalised.variations, normaliseVariation );

  // make_for can also be the name of a note filter set
  if ( isObject( normalised.make_for ))
    normalised.make_for = withCanonicalNames( normalised.make_for, schema.make_for );

  return normalised;
}

// Convert all allowed property names to their canonical version 
export function normaliseFrontmatter( frontmatter: Frontmatter ): Frontmatter {
  const normalised = withCanonicalNames( frontmatter, schema.note );

  if ( "note_recipes" in normalised )
    normalised.note_recipes = normaliseList( normalised.note_recipes, normaliseRecipe );

  return normalised;
}

// A property that is not written stays unset, so that it does not override anything when recipes are combined
function readValue( property: PropertySchema, value: unknown, schemaPart: FMSchemaPart ): unknown {
  const wrongType = ( expected: string ) =>
    console.warn(`The ${schemaPart.displayName} property ${property.canonicalName} should be ${expected}, but it is ${JSON.stringify( value )}`);

  switch ( property.type ) {
    case "boolean": {
      if ( ! isUnset( value ) && typeof value !== "boolean" && ! /^(true|false)$/i.test( String( value ).trim() ))
        wrongType("true or false");

      return fmIsTrue( value, null );
    }

    case "number": {
      if ( isUnset( value ))
        return undefined;

      const number = parseFloat( String( value ));
      if ( Number.isNaN( number )) {
        wrongType("a number");
        return undefined;
      }
      return number;
    }

    case "choice": {
      if ( isUnset( value ))
        return undefined;

      const choice = property.optionSpellings.get( toSnakeCase( String( value )));
      if ( choice === undefined ) {
        wrongType(`one of ${property.options.join(", ")}`);
        return undefined;
      }
      return choice;
    }

    case "text": {
      // Text that looks like a number or like true or false is read by Obsidian as a number or as true or false
      if ( typeof value === "number" || typeof value === "boolean" )
        return String( value );

      if ( typeof value === "object" && value !== null )
        wrongType("text");

      return value;
    }

    case "text_or_list": {
      if ( isUnset( value ))
        return undefined;

      const written: unknown[] = value instanceof Array ? value : [ value ];
      const items = written
        .filter( item => ! isUnset( item ))
        .map( item => typeof item === "number" || typeof item === "boolean" ? String( item ) : item );

      if ( items.some( item => typeof item !== "string" ))
        wrongType("text or a list of text");

      return items.filter( item => typeof item === "string" );
    }

    case "list":
      return value instanceof Array ? value : undefined;

    default:
      return value;
  }
}

// Expects an item where the properties already have their canonical names, see normaliseFrontmatter
export function readValues( item: unknown, schemaPart: FMSchemaPart ): Frontmatter {
  if ( ! isObject( item ))
    return {};

  return Object.fromEntries(
    Object.entries( item ).map(([ name, value ]) => {
      const property = schemaPart.byCanonicalName[name];
      return [ name, property ? readValue( property, value, schemaPart ) : value ];
    })
  );
}

// #endregion
