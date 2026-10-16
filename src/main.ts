import { Notice, Plugin, TFile } from 'obsidian';
import { DEFAULT_SETTINGS, PTSettings, PTSettingTab } from './settings';
import { ReservedVariableName, TemplateVariable, TemplateVariableType } from './variables';
import { FilteredOpenerMissingNotice } from './notice';
import { 
	Recipe,
	getRecipesFromTFile,
	namedObjectDeepMerge, 
	choseRecipe, 
	makeRecipe,
} from './recipes';


const NOTICE_TIMEOUT = 10_000;	

export default class PTPlugin extends Plugin {
	settings: PTSettings;

	async onload() {
		await this.loadSettings();
		this.settings.recipes.forEach(i => this.createCommandForRecipe(i));

		this.addSettingTab(new PTSettingTab(this.app, this));

		this.addCommand({ id: 'run-active-note-intent',
			name: 'Create note with recipe from active note',
			callback: async () => {
				
				const recipeNote = this.app.workspace.getActiveFile()
				if ( ! recipeNote) {
					new Notice("Error: No active note");
					return;
				}

				try {
					await this.reloadGlobalRecipes();
					const noteRecipes = await getRecipesFromTFile(this.app, recipeNote);
					const noteRecipesWithGlobalRecipes = namedObjectDeepMerge( this.settings.recipes, noteRecipes ) as Recipe[];
					const chosenRecipes = await choseRecipe( noteRecipesWithGlobalRecipes );
					if ( ! chosenRecipes )
						return;
					
					makeRecipe(this, chosenRecipes);
				} catch (e) {
					return new Notice(e, NOTICE_TIMEOUT);
				}
			}
		});

		this.addCommand({ id: 'reload-global-intents',
			name: 'Reload global recipes',
			callback: async () => {
				try {
					const globalRecipesNote = this.app.vault.getAbstractFileByPath(this.settings.globalRecipesNotePath);
					if (!(globalRecipesNote instanceof TFile)) {
						new Notice(`Error: Please configure the note containing global recipes for the ${this.manifest.name} plugin`);
						this.settings.pluginConfigured = false;
						return this.saveSettings();
					}

					this.reloadGlobalRecipes();
					new Notice(`Success: Loaded ${this.settings.recipes.length} recipes`);

				} catch (e) {
					new Notice(e, NOTICE_TIMEOUT);
				}
			}
		});		

		this.addCommand({ id: 'run-global-intent',
			name: 'Create note with global recipe',
			callback: async () => {
				await this.reloadGlobalRecipes();

				const chosenRecipe = await choseRecipe(this.settings.recipes);
				if ( ! chosenRecipe )
					return;
				
				makeRecipe(this, chosenRecipe);
			}
		});

		this.addCommand({ id: 'run-local-intent',
			name: 'Create note with recipe from a note',
			callback: async () => {
				const filteredOpener = (this.app as any).plugins.plugins["filtered-opener"];
				if (!filteredOpener) {
					new FilteredOpenerMissingNotice();
					console.error("Error running note recipe, Filtered Opener plugin not found");
					return;
				}

				const recipeNote = await filteredOpener.api_getNote(this.settings.recipeNotesFilterSetName);
				if (!(recipeNote instanceof TFile)) {
					new Notice("Error: Note does not exist");
					console.error("Error running note recipe, note does not exist:", recipeNote);
					return;
				}

				try {
					await this.reloadGlobalRecipes();
					const noteRecipes = await getRecipesFromTFile(this.app, recipeNote);
					const noteRecipesWithGlobalRecipes = namedObjectDeepMerge( this.settings.recipes, noteRecipes ) as Recipe[];
					const chosenRecipe = await choseRecipe( noteRecipesWithGlobalRecipes );
					if ( ! chosenRecipe )
						return;
					
					makeRecipe(this, chosenRecipe);
				} catch (e) {
					return new Notice(e, NOTICE_TIMEOUT);
				}
			}
		});

	}

	createCommandForRecipe(recipe: Recipe) {
		const normalizedRecipeName = recipe.name.toLowerCase()
			.replaceAll(/[^\w\s]/g,"").replace(/\s+/g,' ').replace(/\s/g,'-');

		this.addCommand({ id: `create-global-${normalizedRecipeName}`,
			name: `Create global ${recipe.name}`,
			callback: async () => {
				try {
					await this.reloadGlobalRecipes();
					const chosenRecipe = this.settings.recipes.find(i => i.name === recipe.name);
					if (!chosenRecipe) {
						new Notice(`Error: Can't find the ${recipe.name} recipe in the global recipes note`);
						return;
					}

					makeRecipe(this, chosenRecipe);

				} catch (e) {
					return new Notice(e, NOTICE_TIMEOUT);
				}
			}
		})

		this.addCommand({ id: `create-${normalizedRecipeName}`,
			name: `Create ${recipe.name} for note`,
			callback: async () => {
				const filteredOpener = (this.app as any).plugins.plugins["filtered-opener"];
				if (!filteredOpener) {
					new FilteredOpenerMissingNotice();
					console.error("Error running note recipe, Filtered Opener plugin not found");
					return;
				}

				const recipeNote = await filteredOpener.api_getNote(this.settings.recipeNotesFilterSetName);
				if (!(recipeNote instanceof TFile)) {
					new Notice("Error: Note does not exist");
					console.error("Error running", recipe.name ,"recipe, note does not exist:", recipeNote);
					return;
				}

				try {
					await this.reloadGlobalRecipes();
					const noteRecipes = await getRecipesFromTFile(this.app, recipeNote);
					const noteRecipesWithGlobalRecipes = namedObjectDeepMerge(this.settings.recipes, noteRecipes) as Recipe[];
					const chosenRecipe = noteRecipesWithGlobalRecipes.find(i => i.name === recipe.name);

					if (!chosenRecipe) {
						new Notice(`Error: Can't find the ${recipe.name} recipe in the global recipes note`);
						return;
					}

					chosenRecipe.sourceNotePath = recipeNote.path;

					makeRecipe(this, chosenRecipe);
				} catch (e) {
					return new Notice(e, NOTICE_TIMEOUT);
				}
			}
		})
	}


	onunload() {

	}

	async reloadGlobalRecipes() {
		const globalRecipesNote = this.app.vault.getAbstractFileByPath(this.settings.globalRecipesNotePath);
		if (!(globalRecipesNote instanceof TFile))
			return;


		// console.log("Loading global recipes from", globalRecipesNote);
		this.settings.recipes = await getRecipesFromTFile(this.app, globalRecipesNote);
		this.settings.recipes.forEach(i => {
			i.sourceNotePath = this.app.vault.getRoot().path
		})
		this.settings.recipes.forEach((recipe) => {
			this.createCommandForRecipe(recipe);
		});
		
		this.settings.pluginConfigured = true;
		return this.saveSettings();
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}