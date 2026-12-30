import { App, Editor, EditorPosition, EditorSelection, FuzzySuggestModal, MarkdownView, Notice, PaneType, TAbstractFile, TFile, TFolder, WorkspaceLeaf, requireApiVersion } from "obsidian";
import PTPlugin from "../main";
import { Recipe as Recipe, FrontmatterProblem, getRecipesFromTFile, namedObjectDeepMerge, resolvePathRelativeToAbstractFile } from ".";
import { ReservedPromptName, Prompt, getRelativePath, getPromptValues, withPromptDefaults } from "../prompts";
import { getRecipeVariation } from "../variations";
import { FilteredOpenerMissingError } from "src/notice";
import { getFilteredOpener } from "src/dependencies";
import { schema } from "./schema";

class RecipeSuggestModal extends FuzzySuggestModal<Recipe> {
	constructor(app: App, items: Recipe[], callback: (item: Recipe) => void) {
		super(app);
		this.items = items;
		this.callback=callback;
	}
	
	items: Recipe[];
	callback: (item: Recipe) => void;

	getItems(): Recipe[] {
		return this.items;
	}

	getItemText(item: Recipe): string {
		return `${item.name}`;
	}
	onChooseItem(item: Recipe, evt: MouseEvent | KeyboardEvent): void {
		this.callback(item);
	}
}

export async function choseRecipe(recipes:Recipe[], frontmatterProblem?: FrontmatterProblem):Promise<Recipe> {
  return new Promise((resolve,rejects) => {
    if (recipes.length === 0) {
      return rejects(new Error(`Error: No recipes found. ${frontmatterProblem?.message ?? ""}`));
    }

    // Some notes on the import chain have frontmatter problems
    if ( frontmatterProblem?.blocksRecipes )
      new Notice(`Warning: ${frontmatterProblem.message}`);

    const shownRecipes = recipes.filter(i => !i.hidden);
    if (shownRecipes.length === 0) {
      return rejects(new Error(`Error: All recipes are hidden`));
    }

    if (shownRecipes.length === 1) {
      return resolve(shownRecipes[0]);
    }
    new RecipeSuggestModal(this.app, shownRecipes, resolve).open();
  })
}

async function getRecipeTarget( plugin:PTPlugin, recipe:Recipe ) :Promise<TAbstractFile> {
  
  const targetNoteSet = recipe.newNoteProperties.make_for;

  // Target is global/vault
  if (recipe.newNoteProperties.make_for?.vault_root)
    return plugin.app.vault.getRoot();

  
  // Target note is the source note itsself
  if ( targetNoteSet === null ){

    const recipeSource = plugin.app.vault.getAbstractFileByPath( recipe.sourceNotePath );
    if ( recipeSource === null )
      throw new Error("Error: Recipe target does not exist");

    return recipeSource;
  }

  
  // Target note is a set of notes
  if ( typeof targetNoteSet === "object" ){
    
    const recipeParentPath = recipe.sourceNotePath?.split("/").slice(0, -1).join("/") || "/";
    const abstractRecipeParent = plugin.app.vault.getAbstractFileByPath( recipeParentPath );
    if ( ! abstractRecipeParent )
      throw new Error("Error: Recipe source doesn't exist anymore. Please reload your recipes.");


    const filteredOpener = getFilteredOpener(plugin.app);
    if ( ! filteredOpener )
      throw new FilteredOpenerMissingError("Error: The Filtered Opener plugin is not installed");

    const selectedNote = await filteredOpener.api_getNote({
      name: targetNoteSet.filter_set_name,
      includePathName: getRelativePath( targetNoteSet.include_path_name, recipeParentPath ),
      excludePathName: getRelativePath( targetNoteSet.exclude_path_name, recipeParentPath ),
      includeNoteName: targetNoteSet.include_note_name,
      excludeNoteName: targetNoteSet.exclude_note_name,
      includeTags: targetNoteSet.include_tags,
      excludeTags: targetNoteSet.exclude_tags,
    });

    if (!(selectedNote instanceof TFile))
      throw new Error(`Error: Filtered Opener plugin did not return a target note`);

    return selectedNote;
  }

  throw new Error(`Error: Failed to resolve recipe target`);
}

export async function makeRecipe(plugin:PTPlugin, recipe: Recipe) {
  // console.log("Making recipe:", recipe);

  const recipeTargetAbstract = await getRecipeTarget(plugin, recipe);

  // If making note for another note
  if ( recipeTargetAbstract.path !== recipe.sourceNotePath ){
    if ( recipeTargetAbstract instanceof TFolder ){
      throw new Error(`Error: Tried to make a global recipe without make_for: vault_root`);
      // if make_for: vault_root is set both recipe source and recipe target will be the root
    }
    
    // Should never happen
    if ( !(recipeTargetAbstract instanceof TFile) ){
      throw new Error(`Error: Recipe target is not a note`);
    }

    const recipesFromTargetNote = await getRecipesFromTFile(plugin.app, recipeTargetAbstract);
    
    const matchingRecipeFromTarget = recipesFromTargetNote.find(r => r.name === recipe.name);

    // Add recipe overrides from target note
    if ( matchingRecipeFromTarget ){
      recipe = namedObjectDeepMerge(recipe, matchingRecipeFromTarget)
    }

    // chroot to target note
    recipe.sourceNotePath = recipeTargetAbstract.path;
  }

  // If variations configured
  let variationName = "";
  if (recipe.variations.length !== 0) {
    
    const chosenVariation = await getRecipeVariation(recipe);
    
    if ( chosenVariation ) {
      variationName = chosenVariation.name;
      const recipeName = recipe.name;

      recipe = namedObjectDeepMerge(recipe, chosenVariation)
      recipe.name = recipeName;
    }
  }

  // An invalid template path without prompt values can be caught early
  if (
    ! recipe.newNoteProperties.with_template?.includes( "{{" )
    && await getTemplateContents( plugin, recipe, variationName, recipeTargetAbstract, {} ) === null
  )
    return;

  const promptsToShow = recipe.newNoteProperties.prompts
    .map( withPromptDefaults ) // defaults added here to avoid overriding during merging
    .filter(v => !v.hidden);

  const selections:(EditorSelection|null)[] = getEditor(plugin.app)?.listSelections() ?? [ null ];
  const creatingMultipleNotes = selections.length > 1;

  for (let selection of selections){
    await runRecipeWithSelection( plugin, recipe, variationName, recipeTargetAbstract, promptsToShow, selection, creatingMultipleNotes )
  }

}

async function getTemplateContents( plugin:PTPlugin, recipe:Recipe, variationName:string, recipeTarget:TAbstractFile, values:{ [key:string]: string } ): Promise<string | null> {
  const path = getPromptsInsertedText( recipe.newNoteProperties.with_template ?? "", values ).trim();
  if ( ! path )
    return "";

  const templatePath: string | void = resolvePathRelativeToAbstractFile( path, recipeTarget );
  const templateNote = templatePath && plugin.app.vault.getAbstractFileByPath( templatePath + ".md" );
  if ( ! ( templateNote instanceof TFile )) {
    new Notice( `Error: Invalid template file ${path} for the ${variationName} variation of the ${recipe.name} recipe` );
    return null;
  }

  return await plugin.app.vault.cachedRead( templateNote );
}

async function runRecipeWithSelection(plugin:PTPlugin, recipe: Recipe, variationName:string, recipeTarget:TAbstractFile, promptsToShow:Prompt[], selection:EditorSelection|null, creatingMultipleNotes:boolean){
  const abstractRecipeSource = plugin.app.vault.getAbstractFileByPath( recipe.sourceNotePath );
  if ( ! abstractRecipeSource ){
    new Notice("Error: Recipe source doesn't exist anymore. Please reload this recipe.");
    return;
  }


  // Pulled from recipeSchema.yaml
  const defaults = schema.recipe.defaults;

  let propertyValues: { [key:string] : string } = {
    [ReservedPromptName.recipe_name]:recipe.name,
    intent_name: recipe.name, // Legacy naming to preserve template compatibility
    [ReservedPromptName.in_folder]: recipe.newNoteProperties.output_folder_path?.trim() ?? defaults.in_folder,
    [ReservedPromptName.with_name]: recipe.newNoteProperties.output_filename?.trim() ?? defaults.with_name,
    [ReservedPromptName.replaces_selection_with]: recipe.newNoteProperties.selection_replace_template?.trim() ?? defaults.replaces_selection_with,
  };


  let selectionValues = {};
  if ( selection ){
    const [selectionStart, selectionEnd] = getOrderedSelectionBounds(selection);
    const selectionText = getEditor(plugin.app)?.getRange( selectionStart, selectionEnd ) || "";
    const selectionSplit = selectionText.split(new RegExp(`[${plugin.settings.selectionDelimiters}]`,"g"))
      .map(v=>v.trim());

    const promptsThatUseSelection = promptsToShow.filter(v => v.use_selection);

    selectionValues = promptsThatUseSelection.reduce((acc: { [promptName: string]: string }, prompt:Prompt, index) => {
      if (selectionSplit[index])
        acc[prompt.name] = selectionSplit[index];
      return acc;
    }, {});
    // console.log("Found selection values:", selectionValues);
  }

  let gatheredValues;
  try {
    gatheredValues = await getPromptValues(plugin.app, promptsToShow, selectionValues, propertyValues, abstractRecipeSource.path);
  } catch (e) {
    new Notice(e);
    return console.error("Error: Failed to get all prompt values");
  }

  const newNoteFileName = gatheredValues[ ReservedPromptName.with_name ].trim();
  if ( newNoteFileName.includes( "\n" )){
    new Notice( `Error: The name of the ${recipe.name} note cannot have more than one line` );
    return;
  }

  const templateContents = await getTemplateContents( plugin, recipe, variationName, recipeTarget, gatheredValues );
  if ( templateContents === null )
    return;

  const newNoteFolderRelativePath = gatheredValues[ReservedPromptName.in_folder];
  const newNoteFolder = resolvePathRelativeToAbstractFile( newNoteFolderRelativePath, abstractRecipeSource);
  if (!newNoteFolder){
    new Notice(`Error: Failed to determine ${recipe.name} output path`);
    return;
  }

  // create folder if not exists
  if ( ! (this.app.vault.getAbstractFileByPath( newNoteFolder ) instanceof TFolder)) {
    await this.app.vault.createFolder( newNoteFolder );
  }

  let newNote;
  try {
    const newNoteContents = getPromptsInsertedText(templateContents, gatheredValues);
    
    newNote = await plugin.app.vault.create(
      `${newNoteFolder}/${newNoteFileName}.md`,
      newNoteContents
    );
  } catch (e){
    new Notice(`Error: Could not create ${newNoteFolder}, ${e.message}`, 6_000)
    return;
  }

  if ( selection && ! selectionIsEmpty( selection )){
    const replacementText = gatheredValues[ReservedPromptName.replaces_selection_with];
    
    // TODO fix selection replacement when focus changes, when creating multiple files
    const [selectionStart, selectionEnd] = getOrderedSelectionBounds(selection);
    getEditor(plugin.app)?.replaceRange( replacementText, selectionStart, selectionEnd );
  }

  if ( plugin.settings.showNewNotes && ( ! creatingMultipleNotes || plugin.settings.showNewMultiNotes) ){
    const newLeaf = getLeaf( plugin.app, plugin.settings.showNewNotesStyle );
    await newLeaf.openFile(newNote, { active: !creatingMultipleNotes });
  }
  // console.log("New note created:", newNotePathNameResolved);

}


export function getPromptsInsertedText(text: string, values:{[key: string]: string}): string{
  function escapeRegExp(str:string) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Prevent insertion of values that contain templates
  const primalKeys = Object.keys( values ).filter( k => ! values[k].match(`\\{\\{\\s*.*\\s*\\}\\}`))
  values = Object.fromEntries( Object.entries(values).filter( ([ k ]) => primalKeys.includes( k ) ))

  return Object.keys(values).reduce((text, varName)=>
    text.replaceAll(new RegExp(`\\{\\{\\s*${escapeRegExp(varName)}\\s*\\}\\}`, "g"), values[varName])
    , text);
}

function getEditor( app:App ): Editor|undefined {
  // activeEditor is missing in older Obsidian
  return app.workspace.activeEditor?.editor ?? app.workspace.getActiveViewOfType(MarkdownView)?.editor;
}

function getLeaf( app:App, style:PaneType|false ): WorkspaceLeaf {
  if ( requireApiVersion("0.16.0") ){
    return app.workspace.getLeaf(style);
  } else {
    // No tabs before Obsidian 0.16, a new pane is opened instead
    const activeLeaf = style === false ? app.workspace.getActiveViewOfType(MarkdownView)?.leaf : null;
    return activeLeaf ?? app.workspace.createLeafInParent(app.workspace.rootSplit, 0);
  }
}

function getOrderedSelectionBounds( selection:EditorSelection ):[ head:EditorPosition, tail:EditorPosition ]{ 
  const {anchor, head} = selection;

  if ( anchor.line > head.line )
    return [head, anchor];
  
  if ( anchor.line < head.line )
    return [anchor, head];
  
  if ( anchor.ch > head.ch )
    return [head, anchor];
  
  return [anchor, head];
}

function selectionIsEmpty( selection:EditorSelection ): boolean {
  if (selection.anchor.line !== selection.head.line)
    return false;

  if (selection.anchor.ch !== selection.head.ch)
    return false;

  return true;
}