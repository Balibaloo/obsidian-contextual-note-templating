// @ts-ignore yaml bundled by esbuild-yaml
import recipeSchema from "../../recipeSchema.yaml";

// Reads the spellings, type and default of every property from recipeSchema.yaml.
// Must not import obsidian, because esbuild.config.mjs also runs this file to check the schema when building.

type Frontmatter = { [key: string]: any };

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
  required: boolean,
  default: any,
}

export type PropertySchema = ValueSchema & {
  canonicalName: string,  // the first spelling with all of its optional parts
  spellings: string[],
  schemaFm: any,
}

export type FMSchemaPart = {
  displayName: string,
  properties: PropertySchema[],
  bySpelling: Map<string, PropertySchema>,
  byCanonicalName: { [name: string]: PropertySchema },
  defaults: { [name: string]: any },
}

function isObject( value: any ): value is Frontmatter {
  return typeof value === "object" && value !== null && !( value instanceof Array );
}

function isUnset( value: any ): boolean {
  return value === undefined || value === null || value === "";
}

export function toSnakeCase( name: string ): string {
  return name.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

// Handle all the possible truthy/falsy types in FM
export function fmIsTrue( value: any, defaultValue: boolean | null = false ): boolean | undefined {
  if ( isUnset( value ))
    return defaultValue ?? undefined;

  return typeof value === "boolean" ? value : value?.[0]?.toUpperCase?.() === "T";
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
function parseValueSchema( schemaValue: any, what: string ): ValueSchema {
  if ( schemaValue instanceof Array )
    return { type: "list", options: [], required: false, default: undefined };

  if ( isObject( schemaValue ))
    return { type: "properties", options: [], required: false, default: undefined };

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
  if ( description === "text" ) type = "text";
  else if ( description === "number" ) type = "number";
  else if ( description === "true|false" ) type = "boolean";
  else if ( description === "'text'|['text']" ) type = "text_or_list";
  else if ( /^[a-z0-9_]+(\|[a-z0-9_]+)+$/.test( description )) {
    type = "choice";
    options = description.split("|");
  }
  else throw cannotBeRead(`The type has to be text, number, true|false, 'text'|['text'] or a list of words like path|name.
A default goes after the type, in brackets: "text (./)"`);

  if ( defaultText === undefined )
    return { type, options, required, default: undefined };

  if ( type === "boolean" && ! ["true", "false"].includes( defaultText ))
    throw cannotBeRead("The default has to be true or false");
  if ( type === "number" && Number.isNaN( Number( defaultText )))
    throw cannotBeRead("The default has to be a number. Put a description of the default in a comment");
  if ( type === "choice" && ! options.includes( defaultText ))
    throw cannotBeRead(`The default has to be one of ${options.join(", ")}`);

  const defaultValue = type === "boolean" ? defaultText === "true"
    : type === "number" ? Number( defaultText )
    : defaultText;

  return { type, options, required, default: defaultValue };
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
  recipe: recipeSchemaPart,
  // The prompts of a variation are the same as the prompts of a recipe, so the schema only writes them out once
  variation: parseNestedSchemaPart( recipeSchemaPart, "variations", "variation", [ recipeSchemaPart.byCanonicalName.with_prompts ]),
  prompt: parseNestedSchemaPart( recipeSchemaPart, "with_prompts", "prompt" ),
  make_for: parseNestedSchemaPart( recipeSchemaPart, "make_for", "make_for" ),
};

// These defaults are added by the code when a recipe is used (see withPromptDefaults and runRecipeWithSelection),
// so the build fails if the schema stops giving one of them.
const DEFAULTS_THAT_THE_CODE_USES: { [schemaPart in keyof typeof schema]?: string[] } = {
  recipe: [ "with_name", "in_folder", "replaces_selection_with" ],
  prompt: [ "of_type", "is_required", "uses_selection", "that_prompts", "described_as", "note_output_format", "folder_output_format" ],
};

for ( const [ schemaPartName, names ] of Object.entries( DEFAULTS_THAT_THE_CODE_USES )) {
  const schemaPart = schema[schemaPartName as keyof typeof schema];
  const missing = names.filter( name => schemaPart.defaults[name] === undefined );
  if ( missing.length > 0 )
    throw new Error(`recipeSchema.yaml: ${schemaPart.displayName} has to give a default for: ${missing.join(", ")}\nA default goes after the type, in brackets: "text (./)"`);
}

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

function normaliseList( list: any, normaliseItem: ( item: any ) => any ): any {
  return list instanceof Array ? list.map( normaliseItem ) : list;
}

const PROMPT_TYPE_SPELLINGS: { [spelling: string]: string } = {
  date: "natural_date",
};

function normalisePrompt( prompt: any ): any {
  if ( ! isObject( prompt ))
    return prompt;

  const normalised = withCanonicalNames( prompt, schema.prompt );

  if ( typeof normalised.of_type === "string" ) {
    const type = toSnakeCase( normalised.of_type );
    normalised.of_type = PROMPT_TYPE_SPELLINGS[type] ?? type;
  }

  return normalised;
}

function withNormalisedPrompts( item: Frontmatter ): Frontmatter {
  if ( "with_prompts" in item )
    item.with_prompts = normaliseList( item.with_prompts, normalisePrompt );

  return item;
}

function normaliseVariation( variation: any ): any {
  if ( ! isObject( variation ))
    return variation;

  return withNormalisedPrompts( withCanonicalNames( variation, schema.variation ));
}

function normaliseRecipe( recipe: any ): any {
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
function readValue( property: PropertySchema, value: any, schemaPart: FMSchemaPart ): any {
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

      const number = parseFloat( value );
      if ( Number.isNaN( number )) {
        wrongType("a number");
        return undefined;
      }
      return number;
    }

    case "choice": {
      if ( isUnset( value ))
        return undefined;

      const choice = toSnakeCase( String( value ));
      if ( ! property.options.includes( choice )) {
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

      const items = ( value instanceof Array ? value : [ value ])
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
export function readValues( item: any, schemaPart: FMSchemaPart ): Frontmatter {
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
