import { App, FuzzySuggestModal, Notice } from "obsidian";
import { Variation } from ".";
import { Recipe, namedObjectDeepMerge } from "../recipes";

export async function getRecipeVariation(recipe: Recipe): Promise<Variation | null> {
  if (recipe.variations.length == 0) {
    new Notice(`Error: ${recipe.name} has no variations`);
    return null;
  }
  
	const shownVariations = recipe.variations.filter(t => !t.hidden);
	if (shownVariations.length == 0) {
		new Notice(`Error: All ${recipe.name} variations are hidden`);
		return null;
	}

	shownVariations.unshift({
		name: recipe.name,
		newNoteProperties: recipe.newNoteProperties,
		disabled: recipe.disabled,
		hidden: recipe.hidden,
	})

	if (shownVariations.length == 1) {
		return shownVariations[0];
	}

  const selectedVariation = await runVariationSelectModal(this.app, shownVariations);
  if (!selectedVariation){
    throw new Error("Variation not selected")
  }

  // Use variation newNoteProperties
  selectedVariation.newNoteProperties =  namedObjectDeepMerge(recipe.newNoteProperties, selectedVariation.newNoteProperties);
  return selectedVariation;
}

export function runVariationSelectModal(app: App, items: Variation[]): Promise<Variation> {
	return new Promise((resolve, reject) => {
		new VariationSelectModal(app, items, resolve).open()
	});
}

class VariationSelectModal extends FuzzySuggestModal<Variation> {
	constructor(app: App, items: Variation[], callback: (item: Variation) => void) {
		super(app);
		this.items = items;
		this.callback = callback;
	}

	items: Variation[];
	callback: (item: Variation) => void;

	getItems(): Variation[] {
		return this.items;
	}

	getItemText(item: Variation): string {
		return item.name;
	}
	onChooseItem(item: Variation, evt: MouseEvent | KeyboardEvent): void {
		this.callback(item);
	}
}