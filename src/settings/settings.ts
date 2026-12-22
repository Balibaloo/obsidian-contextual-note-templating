import { App, Notice, PaneType, PluginSettingTab, Setting, normalizePath } from "obsidian";
import PTPlugin from "../main";
import { PTSettings } from ".";
import { FilteredOpenerMissingNotice, FilteredOpenerOutdatedNotice, isFilteredOpenerOutdated } from "src/notice";


export const DEFAULT_SETTINGS: PTSettings = {
  commonRecipesNotePath: '',
  pluginConfigured: false,
  recipes: [],
  recipeNotesFilterSetName: "",
  selectionDelimiters: ",|",
  showNewNotes: true,
	showNewNotesStyle: "tab",
	showNewMultiNotes: true,
	lastSeenVersion: "",
}


export class PTSettingTab extends PluginSettingTab {
  plugin: PTPlugin;

  constructor(app: App, plugin: PTPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  refreshDisplay(){
    this.hide();
    this.display();
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName('Common recipes note path')
      .setDesc(fragWithHTML(`Path to the note that holds your <a href='https://github.com/Balibaloo/obsidian-contextual-note-templating/tree/master#common-recipes' style="color:var(--interactive-accent-hover)">common recipes</a>`))
      .addText(text => 
        
        text.setPlaceholder('Path')
        .setValue(this.plugin.settings.commonRecipesNotePath)
        .onChange(async (value) => {
          value = normalizePath(value);
          this.plugin.settings.commonRecipesNotePath = value + (!value.endsWith(".md") ? ".md" : "");
          await this.plugin.saveSettings();
        })

      );

    

    new Setting(containerEl)
        .setName("Note Filter set")
        .setDesc(fragWithHTML(`The list of notes you will see to chose from. See <a href='https://github.com/Balibaloo/obsidian-contextual-note-templating/tree/master#filter-the-list-of-notes-shown' style="color:var(--interactive-accent-hover)">Filtering the list of notes</a>`))
        .addDropdown(async dropdown => {
          // Get options from filtered opener plugin
          const filteredOpener = (this.app as any).plugins.plugins["filtered-opener"];
          const options : [string, string][] = ( filteredOpener?.api_getListOfNoteFilterSets() || [] )
            .map( (option: { name: any; }) => [option.name, option.name])
          
          // Reset filter set if no options
          if (options.length === 0){
            this.plugin.settings.recipeNotesFilterSetName = DEFAULT_SETTINGS.recipeNotesFilterSetName;
            await this.plugin.saveSettings();
          }

          // Default filter set
          options.unshift(["", "All notes"])

          // Option to add new filter set
          options.push(["+", "Add a filter set"])

          // Reset filter set if not in options
          if ( ! options.map( opt => opt[0]).includes( this.plugin.settings.recipeNotesFilterSetName )){
            new Notice("Warning: Your note filter set is no longer in the list of options and has been reset", 0);
            this.plugin.settings.recipeNotesFilterSetName = DEFAULT_SETTINGS.recipeNotesFilterSetName;
            await this.plugin.saveSettings();
          }

          dropdown.addOptions(Object.fromEntries(options));

          dropdown.setValue(this.plugin.settings.recipeNotesFilterSetName);

          dropdown.onChange(async v => {
            let newNoteFilterSet = v;

            if (v === "+"){
              if ( isFilteredOpenerOutdated( filteredOpener )){
                new FilteredOpenerOutdatedNotice( filteredOpener.manifest.version );
                dropdown.setValue(this.plugin.settings.recipeNotesFilterSetName);
                return;
              }

              try{
                newNoteFilterSet = await filteredOpener.api_makeNewNoteFilterSet()
              } catch(e){
                this.refreshDisplay();
                return;
              }
            }

            this.plugin.settings.recipeNotesFilterSetName = newNoteFilterSet;
            await this.plugin.saveSettings();
            this.refreshDisplay();
          });

          dropdown.selectEl.onClickEvent((ev) => {
            if (!filteredOpener) {
              new FilteredOpenerMissingNotice();
            }
          })
        })

    if (this.plugin.settings.recipeNotesFilterSetName !== ""){
      const filteredOpener = (this.app as any).plugins.plugins["filtered-opener"];

      if ( isFilteredOpenerOutdated( filteredOpener )){
        new FilteredOpenerOutdatedNotice( filteredOpener.manifest.version );
      } else {
        filteredOpener.api_exposeNoteFilterSetInputs(
          containerEl,
          this.plugin.settings.recipeNotesFilterSetName,
          "You can edit the selected note filter set here",
          true,
          true,
          this.refreshDisplay
        );
      }
    }

    new Setting(containerEl)
      .setName("Selection delimiters")
      .setDesc(fragWithHTML(`The set of characters that will be used to split the selection into separate values. Used with the <a href='https://github.com/Balibaloo/obsidian-contextual-note-templating/tree/master#use-selected-text-to-populate-prompts' style="color:var(--interactive-accent-hover)">"uses_selection" prompt property</a>.`))
      .addText(text => {
        text.setValue(this.plugin.settings.selectionDelimiters)
        text.onChange(async v => {
          if (v === "") return;
          this.plugin.settings.selectionDelimiters = v;
          await this.plugin.saveSettings();
        })
      })
    
    new Setting(containerEl)
      .setName("Open newly created notes")
      .setDesc(fragWithHTML(`See <a href='https://github.com/Balibaloo/obsidian-contextual-note-templating/tree/master#open-the-note-after-making-it' style="color:var(--interactive-accent-hover)">opening the note after making it</a>`))
      .addToggle( tg => {
        tg.setTooltip("Yes/No")
          .setValue(this.plugin.settings.showNewNotes)
          .onChange( async v => {
            this.plugin.settings.showNewNotes = v;
            await this.plugin.saveSettings();
            this.hide();
            this.display();
          })
      }).addDropdown( dd => {
        dd.setDisabled( ! this.plugin.settings.showNewNotes)
          .addOptions({
            "false": "in active window",
            "tab": "in new tab",
            "split": "in new split",
            "window": "in new window",
          })
          .setValue( String(this.plugin.settings.showNewNotesStyle) )
          .onChange(async v => {
            let nv: PaneType|false;
            if (v === "false") {
              nv = false;
            } else if (v === "tab" || v === "split" || v === "window") {
              nv = v;
            } else {
              throw Error("Error: Unknown open new note style");
            }

            this.plugin.settings.showNewNotesStyle = nv;
            await this.plugin.saveSettings();
          })
          
      })
    
    new Setting(containerEl)
      .setName("Open new notes when creating multiple notes?")
      .setDesc(fragWithHTML(`See <a href='https://github.com/Balibaloo/obsidian-contextual-note-templating/tree/master#create-multiple-notes-at-a-time' style="color:var(--interactive-accent-hover)">creating multiple notes</a>`))
      .addToggle( tg => {
        tg.setValue( this.plugin.settings.showNewMultiNotes && this.plugin.settings.showNewNotes)
          .setDisabled( ! this.plugin.settings.showNewNotes )
          .onChange( async v => {
            this.plugin.settings.showNewMultiNotes = v;
            await this.plugin.saveSettings();
          })
      })

  }
}

function fragWithHTML(html: string){
  return createFragment((frag) => (frag.createDiv().innerHTML = html));
}