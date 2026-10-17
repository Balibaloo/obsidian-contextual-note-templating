import { App, EditorPosition, EditorSelection, FuzzySuggestModal, Notice, TAbstractFile, TFile, TFolder } from "obsidian";
import PTPlugin from "../main";
import { Recipe as Recipe, getRecipesFromTFile, namedObjectDeepMerge, resolvePathRelativeToAbstractFile } from ".";
import { ReservedVariableName, TemplateVariable, getRelativePath, getVariableValues } from "../variables";
import { getRecipeTemplate } from "../templates";
import { FilteredOpenerMissingNotice } from "src/notice";

type NoteDestination = {
  destinationFolder:string,
  destinationFilename:string,
}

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

export async function choseRecipe(recipes:Recipe[]):Promise<Recipe> {
  return new Promise((resolve,rejects) => {
    if (recipes.length === 0) {
      new Notice(`Error: No recipes found`);
      return rejects();
    }

    const shownRecipes = recipes.filter(i => !i.hidden);
    if (shownRecipes.length === 0) {
      new Notice(`Error: All recipes are hidden`);
      return rejects();
    }

    if (shownRecipes.length === 1) {
      return resolve(shownRecipes[0]);
    }
    new RecipeSuggestModal(this.app, shownRecipes, resolve).open();
  })
}

async function getRecipeTarget( plugin:PTPlugin, recipe:Recipe ) :Promise<TAbstractFile> {
  
  const targetNoteSet = recipe.newNoteProperties.make_for;

  // Target is global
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
    
    const recipeParentPath = recipe.sourceNotePath?.split("/").slice(0, -1).join("/") ?? "/";
    const abstractRecipeParent = plugin.app.vault.getAbstractFileByPath( recipeParentPath );
    if ( ! abstractRecipeParent )
      throw new Error("Error: Recipe source doesn't exist anymore. Please reload your recipes.");


    const filteredOpener = (plugin.app as any).plugins.plugins["filtered-opener"];
    if ( ! filteredOpener )
      throw new FilteredOpenerMissingNotice();

    const selectedNote: TFile = await filteredOpener.api_getNote({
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

  throw new Error(`Error: Failed to resolve target note`);
}

export async function makeRecipe(plugin:PTPlugin, recipe: Recipe) {
  // console.log("Making recipe:", recipe);

  let variablesToGather = recipe.newNoteProperties.variables;

  const recipeTargetAbstract = await getRecipeTarget(plugin, recipe);

  // If making note for another note
  if ( recipeTargetAbstract.path !== recipe.sourceNotePath ){
    if ( ! (recipeTargetAbstract instanceof TFile) ){
      throw new Error(`Error: Tried to make a global recipe without make_for: vault_root`);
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

  // If templates configured
  let templateContents = "";
  if (recipe.templates.length !== 0) {
    const chosenTemplate = await getRecipeTemplate(recipe);
    // console.log("Chosen template:", chosenTemplate);
    if (!chosenTemplate) {
      new Notice("Error: No template selected");
      return;
    }

    // get template
    const templatePath: string | void = resolvePathRelativeToAbstractFile(chosenTemplate.path, abstractRecipeSource);
    if (!templatePath) {
      new Notice(`Error: Invalid path for the ${chosenTemplate.name} template of the ${recipe.name} recipe`);
      return;
    }

    const templateNote = this.app.vault.getAbstractFileByPath(templatePath+".md");
    if (!(templateNote instanceof TFile)) {
      new Notice("Error: Template does not exist: " + templatePath);
      return;
    }

    templateContents = await this.app.vault.cachedRead(templateNote);
    variablesToGather = namedObjectDeepMerge(variablesToGather, chosenTemplate.newNoteProperties.variables);
    recipe.newNoteProperties = namedObjectDeepMerge(recipe.newNoteProperties, chosenTemplate.newNoteProperties);
  }

  variablesToGather = variablesToGather.filter(v => !v.hidden);

  const selections:(EditorSelection|null)[] = plugin.app.workspace.activeEditor?.editor?.listSelections() ?? [ null ];
  const creatingMultipleNotes = selections.length > 1;

  for (let selection of selections){
    await runRecipeWithSelection( plugin, recipe, variablesToGather, templateContents, selection, creatingMultipleNotes )
  }

}

async function runRecipeWithSelection(plugin:PTPlugin, recipe: Recipe, variablesToGather:TemplateVariable[], templateContents:string, selection:EditorSelection|null, creatingMultipleNotes:boolean){
  const abstractRecipeSource = plugin.app.vault.getAbstractFileByPath( recipe.sourceNotePath );
  if ( ! abstractRecipeSource ){
    new Notice("Error: Recipe source doesn't exist anymore. Please reload this recipe.");
    return;
  }


  let propertyValues: { [key:string] : string } = {
    [ReservedVariableName.recipe_name]:recipe.name,
    [ReservedVariableName.in_folder]: recipe.newNoteProperties.output_folder_path?.trim() ?? "./",
    [ReservedVariableName.with_name]: recipe.newNoteProperties.output_filename?.trim() ?? `{{${ReservedVariableName.recipe_name}}}`,
    [ReservedVariableName.replaces_selection_with]: recipe.newNoteProperties.selection_replace_template?.trim() ?? `[[{{${ReservedVariableName.with_name}}}]]`,
  };


  let selectionValues = {};
  if ( selection ){
    const [selectionStart, selectionEnd] = getOrderedSelectionBounds(selection);
    const selectionText = plugin.app.workspace.activeEditor?.editor?.getRange( selectionStart, selectionEnd ) || "";
    const selectionSplit = selectionText.split(new RegExp(`[${plugin.settings.selectionDelimiters}]`,"g"))
      .map(v=>v.trim());

    const variablesToSelect = variablesToGather.filter(v => v.use_selection);

    selectionValues = variablesToSelect.reduce((acc:any, variable:TemplateVariable, index) => {
      if (selectionSplit[index])
        acc[variable.name] = selectionSplit[index];
      return acc;
    }, {});
    // console.log("Found selection values:", selectionVariables);
  }

  let gatheredValues;
  try {
    gatheredValues = await getVariableValues(plugin.app, variablesToGather, selectionValues, propertyValues, abstractRecipeSource.path);
  } catch (e) {
    new Notice(e);
    return console.error("Error: Failed to get all prompt values");
  }

  console.log("Gathered", gatheredValues);

  const newNoteFolderRelativePath = gatheredValues[ReservedVariableName.in_folder];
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
    const newNoteContents = getReplacedVariablesText(templateContents, gatheredValues);
    const newNoteFileName = gatheredValues[ReservedVariableName.with_name];
    
    newNote = await plugin.app.vault.create(
      `${newNoteFolder}/${newNoteFileName}.md`,
      newNoteContents
    );
  } catch (e){
    new Notice(`Error: Could not create ${newNoteFolder}, ${e.message}`, 6_000)
    return;
  }

  if ( selection && ! selectionIsEmpty( selection )){
    const replacementText = gatheredValues[ReservedVariableName.replaces_selection_with];
    
    // TODO fix selection replacement when focus changes, when creating multiple files
    const [selectionStart, selectionEnd] = getOrderedSelectionBounds(selection);
    plugin.app.workspace.activeEditor?.editor?.replaceRange( replacementText, selectionStart, selectionEnd );
  }

  if ( plugin.settings.showNewNotes && ( ! creatingMultipleNotes || plugin.settings.showNewMultiNotes) ){
    const newLeaf = plugin.app.workspace.getLeaf( plugin.settings.showNewNotesStyle );
    await newLeaf.openFile(newNote, { active: !creatingMultipleNotes });
  }
  // console.log("New note created:", newNotePathNameResolved);

}


export function getReplacedVariablesText(text: string, values:{[key: string]: string}): string{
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