import { App, FuzzySuggestModal, Notice } from "obsidian";
import { Template } from ".";
import { Recipe, namedObjectDeepMerge } from "../recipes";

export async function getRecipeTemplate(recipe: Recipe): Promise<Template | null> {
  if (recipe.templates.length == 0) {
    new Notice(`Error: ${recipe.name} has no templates`);
    return null;
  }
  
	const shownTemplates = recipe.templates.filter(t => !t.hidden);
	if (shownTemplates.length == 0) {
		new Notice(`Error: All ${recipe.name} templates are hidden`);
		return null;
	}

	if (shownTemplates.length == 1) {
		return shownTemplates[0];
	}

  const selectedTemplate = await runTemplateSelectModal(this.app, shownTemplates);
  if (!selectedTemplate){
    return null;
  }

  // merge template and recipe newNoteProperties
  selectedTemplate.newNoteProperties =  namedObjectDeepMerge(recipe.newNoteProperties, selectedTemplate.newNoteProperties);
  return selectedTemplate;
}

export function runTemplateSelectModal(app: App, items: Template[]): Promise<Template> {
	return new Promise((resolve, reject) => {
		new TemplateSelectModal(app, items, resolve).open()
	});
}

class TemplateSelectModal extends FuzzySuggestModal<Template> {
	constructor(app: App, items: Template[], callback: (item: Template) => void) {
		super(app);
		this.items = items;
		this.callback = callback;
	}

	items: Template[];
	callback: (item: Template) => void;

	getItems(): Template[] {
		return this.items;
	}

	getItemText(item: Template): string {
		return item.name;
	}
	onChooseItem(item: Template, evt: MouseEvent | KeyboardEvent): void {
		this.callback(item);
	}
}