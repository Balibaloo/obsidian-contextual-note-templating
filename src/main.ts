import { Notice, Plugin, TFile, requireApiVersion } from 'obsidian';
import { DEFAULT_SETTINGS, PTSettings, PTSettingTab } from './settings';
import { FilteredOpenerMissingError, FilteredOpenerMissingNotice, PluginUpdatedNotice, hasNewFeatures } from './notice';
import { getFilteredOpener } from './dependencies';
import { 
	Recipe,
	getRecipesFromTFile,
	getFrontmatterProblem,
	namedObjectDeepMerge, 
	choseRecipe, 
	makeRecipe,
} from './recipes';


const NOTICE_TIMEOUT = 10_000;

function showError( e: unknown ) {
	if ( e instanceof FilteredOpenerMissingError ) {
		new FilteredOpenerMissingNotice();
		return;
	}

	// Skip if error is empty or already a notice
	if ( ! e || e instanceof Notice )
		return;

	const message = e instanceof Error ? e.message : String(e);
	new Notice( message.startsWith("Error") ? message : `Error: ${message}`, NOTICE_TIMEOUT );
}

export default class PTPlugin extends Plugin {
	settings: PTSettings;

	recipeCommandIds: string[] = [];

	async onload() {
		await this.loadSettings();
		this.createCommandsForRecipes();

		this.addSettingTab(new PTSettingTab(this.app, this));

		this.app.workspace.onLayoutReady(() => this.remindAboutNewFeatures());

		this.addCommand({ id: 'run-active-note-intent',
			name: 'Create note with recipe from active note',
			callback: async () => {
				
				const recipeNote = this.app.workspace.getActiveFile()
				if ( ! recipeNote) {
					new Notice("Error: No active note");
					return;
				}

				try {
					await this.reloadCommonRecipes();
					const noteRecipes = await getRecipesFromTFile(this.app, recipeNote);
					const noteRecipesWithCommonRecipes = namedObjectDeepMerge( this.settings.recipes, noteRecipes );
					const chosenRecipes = await choseRecipe( noteRecipesWithCommonRecipes, await getFrontmatterProblem( this.app, recipeNote ));
					if ( ! chosenRecipes )
						return;
					
					await makeRecipe(this, chosenRecipes);
				} catch (e) {
					return showError(e);
				}
			}
		});

		this.addCommand({ id: 'reload-global-intents',
			name: 'Reload common recipes',
			callback: async () => {
				try {
					const commonRecipesNote = this.app.vault.getAbstractFileByPath(this.settings.commonRecipesNotePath);
					if (!(commonRecipesNote instanceof TFile)) {
						new Notice(`Error: Please configure the note containing common recipes for the ${this.manifest.name} plugin`);
						this.settings.pluginConfigured = false;
						return this.saveSettings();
					}

					await this.reloadCommonRecipes();
					new Notice(`Success: Loaded ${this.settings.recipes.length} recipes`);

				} catch (e) {
					showError(e);
				}
			}
		});		

		this.addCommand({ id: 'run-global-intent',
			name: 'Create note with common recipe',
			callback: async () => {
				try {
					await this.reloadCommonRecipes();

					const chosenRecipe = await choseRecipe(this.settings.recipes);
					if ( ! chosenRecipe )
						return;

					await makeRecipe(this, chosenRecipe);
				} catch (e) {
					return showError(e);
				}
			}
		});

		this.addCommand({ id: 'run-local-intent',
			name: 'Create note with recipe from a note',
			callback: async () => {
				const filteredOpener = getFilteredOpener(this.app);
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
					await this.reloadCommonRecipes();
					const noteRecipes = await getRecipesFromTFile(this.app, recipeNote);
					const noteRecipesWithCommonRecipes = namedObjectDeepMerge( this.settings.recipes, noteRecipes );
					const chosenRecipe = await choseRecipe( noteRecipesWithCommonRecipes, await getFrontmatterProblem( this.app, recipeNote ));
					if ( ! chosenRecipe )
						return;
					
					await makeRecipe(this, chosenRecipe);
				} catch (e) {
					return showError(e);
				}
			}
		});

	}

	createCommandsForRecipes() {
		const oldCommandIds = this.recipeCommandIds;
		this.recipeCommandIds = [];
		this.settings.recipes.forEach(i => this.createCommandForRecipe(i));

		// Remove commands of renamed or deleted recipes
		if ( requireApiVersion("1.7.2") ){
			oldCommandIds
				.filter(id => ! this.recipeCommandIds.includes(id))
				.forEach(id => this.removeCommand(id));
		}
	}

	createCommandForRecipe(recipe: Recipe) {
		const normalizedRecipeName = recipe.name.toLowerCase()
			.replaceAll(/[^\w\s]/g,"").replace(/\s+/g,' ').replace(/\s/g,'-');

		const commandId = `create-${normalizedRecipeName}`;
		this.recipeCommandIds.push(commandId);

		this.addCommand({ id: commandId,
			name: `Create ${recipe.name}`,
			callback: async () => {
				try {
					await this.reloadCommonRecipes();
					const refreshedRecipe = this.settings.recipes.find(r => r.name === recipe.name);
					if ( ! refreshedRecipe){
						return new Notice("Error: This recipe no longer exists in the common recipes note");
					}

					
					
					await makeRecipe(this, refreshedRecipe);

				} catch (e) {
					return showError(e);
				}
			}
		})
	}


	onunload() {

	}

	async reloadCommonRecipes() {
		const commonRecipesNote = this.app.vault.getAbstractFileByPath(this.settings.commonRecipesNotePath);
		if (!(commonRecipesNote instanceof TFile))
			return;


		// console.log("Loading common recipes from", commonRecipesNote);
		this.settings.recipes = await getRecipesFromTFile(this.app, commonRecipesNote);
		this.settings.recipes.forEach(i => {
			i.sourceNotePath = this.app.vault.getRoot().path
		})
		this.createCommandsForRecipes();
		
		this.settings.pluginConfigured = true;
		return this.saveSettings();
	}

	remindAboutNewFeatures() {
		const currentVersion = this.manifest.version;
		if ( ! hasNewFeatures(currentVersion, this.settings.lastSeenVersion) )
			return;

		// Only saved on click, so the reminder comes back on every load until then
		const notice = new PluginUpdatedNotice(this.manifest.name, () => {
			this.settings.lastSeenVersion = currentVersion;
			void this.saveSettings();
		});

		// Stops reminders stacking up when the plugin is disabled and enabled again
		this.register(() => notice.hide());
	}

	async loadSettings() {
		const data = await this.loadData();
		const loaded = Object.assign({}, DEFAULT_SETTINGS, data);

		if ( ! loaded.commonRecipesNotePath ){
			loaded.commonRecipesNotePath = loaded.globalRecipesNotePath;
		}

		this.settings = loaded;

		// Dont remind on fresh install
		if ( data === null || data === undefined ){
			this.settings.lastSeenVersion = this.manifest.version;
			await this.saveSettings();
		}
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}