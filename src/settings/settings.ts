import { AbstractInputSuggest, App, Notice, PaneType, PluginSettingTab, Setting, SettingDefinitionItem, TFile, normalizePath, requireApiVersion } from "obsidian";
import PTPlugin from "../main";
import { PTSettings } from ".";
import { FilteredOpenerMissingNotice, FilteredOpenerOutdatedNotice, isFilteredOpenerOutdated } from "src/notice";
import { getFilteredOpener } from "src/dependencies";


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

  // Obsidian 1.13 and newer draw the tab from getSettingDefinitions, older versions call display
  refreshDisplay(){
    if ( requireApiVersion("1.13.0") ){
      this.update();
      return;
    }

    this.hide();
    this.display();
  }

  // For Obsidian 1.13 and newer, where the settings can be searched
  getSettingDefinitions(): SettingDefinitionItem[] {
    return this.getRows().map( row => ({
      name: row.name,
      desc: row.desc?.(),
      visible: row.visible,
      searchable: row.searchable,
      render: ( setting: Setting ) => row.draw( setting, null ),
    }));
  }

  // For Obsidian older than 1.13
  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    for ( const row of this.getRows() ){
      if ( row.visible && ! row.visible() )
        continue;

      const setting = new Setting(containerEl).setName( row.name );
      if ( row.desc )
        setting.setDesc( row.desc() );

      row.draw( setting, containerEl );
    }
  }

  // Both ways of drawing the tab use these rows, so they always show the same settings
  private getRows(): SettingRow[] {
    return [
      {
        name: "Common recipes note path",
        desc: () => descWithReadmeLink( "Path to the note that holds your ", "common recipes", "common-recipes" ),
        draw: setting => this.drawCommonRecipesNotePath( setting ),
      },
      {
        name: "Note Filter set",
        desc: () => descWithReadmeLink( "The list of notes you will see to chose from. See ", "Filtering the list of notes", "filter-the-list-of-notes-shown" ),
        draw: setting => this.drawNoteFilterSet( setting ),
      },
      {
        name: "Edit the note filter set",
        searchable: false,
        visible: () => this.plugin.settings.recipeNotesFilterSetName !== "" && getFilteredOpener(this.app) !== undefined,
        draw: ( setting, tabEl ) => this.drawNoteFilterSetEditor( setting, tabEl ),
      },
      {
        name: "Selection delimiters",
        desc: () => descWithReadmeLink( "The set of characters that will be used to split the selection into separate values. Used with the ", "\"uses_selection\" prompt property", "use-selected-text-to-populate-prompts", "." ),
        draw: setting => this.drawSelectionDelimiters( setting ),
      },
      {
        name: "Open newly created notes",
        desc: () => descWithReadmeLink( "See ", "opening the note after making it", "open-the-note-after-making-it" ),
        draw: setting => this.drawOpenNewNotes( setting ),
      },
      {
        name: "Open new notes when creating multiple notes?",
        desc: () => descWithReadmeLink( "See ", "creating multiple notes", "create-multiple-notes-at-a-time" ),
        draw: setting => this.drawOpenNewMultiNotes( setting ),
      },
    ];
  }

  private drawCommonRecipesNotePath( setting: Setting ){
    setting.addText(text => {

      text.setPlaceholder('Path')
      .setValue(this.plugin.settings.commonRecipesNotePath)
      .onChange(async (value) => {
        value = normalizePath(value);
        this.plugin.settings.commonRecipesNotePath = value + (!value.endsWith(".md") ? ".md" : "");
        await this.plugin.saveSettings();
      })

      suggestNotePaths( this.app, text.inputEl );
    });
  }

  private drawNoteFilterSet( setting: Setting ){
    setting.addDropdown(async dropdown => {
      // Get options from filtered opener plugin
      const filteredOpener = getFilteredOpener(this.app);
      const options : [string, string][] = ( filteredOpener?.api_getListOfNoteFilterSets() || [] )
        .map( option => [option.name, option.name])
      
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
          if ( ! filteredOpener ){
            new FilteredOpenerMissingNotice();
            dropdown.setValue(this.plugin.settings.recipeNotesFilterSetName);
            return;
          }

          if ( isFilteredOpenerOutdated( filteredOpener )){
            new FilteredOpenerOutdatedNotice( filteredOpener.manifest.version );
            dropdown.setValue(this.plugin.settings.recipeNotesFilterSetName);
            return;
          }

          try{
            newNoteFilterSet = await filteredOpener.api_makeNewNoteFilterSet()
          } catch {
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
  }

  // Filtered Opener draws its own settings, so this row only gives them a place to go
  private drawNoteFilterSetEditor( setting: Setting, tabEl: HTMLElement | null ){
    // Obsidian 1.13 and newer only keep what is inside the row, so the row itself holds the inputs there.
    // Older versions get them straight in the tab, as before
    if ( tabEl )
      setting.settingEl.remove();

    const filteredOpener = getFilteredOpener(this.app);
    if ( ! filteredOpener || this.plugin.settings.recipeNotesFilterSetName === "" )
      return;

    if ( isFilteredOpenerOutdated( filteredOpener )){
      new FilteredOpenerOutdatedNotice( filteredOpener.manifest.version );
      setting.setDesc(`Filtered Opener ${filteredOpener.manifest.version} is installed. Update it to edit the note filter set here.`);
      return;
    }

    const editorEl = tabEl ?? setting.settingEl;
    if ( ! tabEl ){
      editorEl.empty();
      editorEl.addClass("cnt-filter-set-editor");
    }

    filteredOpener.api_exposeNoteFilterSetInputs(
      editorEl,
      this.plugin.settings.recipeNotesFilterSetName,
      "You can edit the selected note filter set here",
      true,
      true,
      () => this.refreshDisplay()
    );
  }

  private drawSelectionDelimiters( setting: Setting ){
    setting.addText(text => {
      text.setValue(this.plugin.settings.selectionDelimiters)
      text.onChange(async v => {
        if (v === "") return;
        this.plugin.settings.selectionDelimiters = v;
        await this.plugin.saveSettings();
      })
    })
  }

  private drawOpenNewNotes( setting: Setting ){
    setting.addToggle( tg => {
      tg.setValue(this.plugin.settings.showNewNotes)
        .onChange( async v => {
          this.plugin.settings.showNewNotes = v;
          await this.plugin.saveSettings();
          this.refreshDisplay();
        })

      if ( requireApiVersion("1.1.1") )
        tg.setTooltip("Yes/No");
    }).addDropdown( dd => {
      // setDisabled needs Obsidian 1.2.3
      dd.selectEl.disabled = ! this.plugin.settings.showNewNotes;

      dd.addOptions({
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
  }

  private drawOpenNewMultiNotes( setting: Setting ){
    setting.addToggle( tg => {
      tg.setValue( this.plugin.settings.showNewMultiNotes && this.plugin.settings.showNewNotes)
        .onChange( async v => {
          this.plugin.settings.showNewMultiNotes = v;
          await this.plugin.saveSettings();
        })

      if ( requireApiVersion("1.2.3") )
        tg.setDisabled( ! this.plugin.settings.showNewNotes );
    })
  }
}

function suggestNotePaths( app: App, inputEl: HTMLInputElement ){
  if ( requireApiVersion("1.4.10") ){
    // Has to be in here, extending AbstractInputSuggest fails where it does not exist
    class NotePathSuggest extends AbstractInputSuggest<TFile> {
      getSuggestions( query: string ): TFile[] {
        return app.vault.getMarkdownFiles()
          .filter( file => file.path.toLowerCase().includes( query.toLowerCase() ))
          .sort(( a, b ) => a.path.localeCompare( b.path ));
      }

      renderSuggestion( file: TFile, el: HTMLElement ){
        el.setText( file.path );
      }

      selectSuggestion( file: TFile ){
        this.setValue( file.path );
        inputEl.trigger("input"); // Saves the setting
        this.close();
      }
    }

    new NotePathSuggest( app, inputEl );
  }
}

type SettingRow = {
  name: string,
  desc?: () => DocumentFragment,
  visible?: () => boolean,
  searchable?: boolean,
  draw: ( setting: Setting, tabEl: HTMLElement | null ) => void,
};

const README_URL = "https://github.com/Balibaloo/obsidian-contextual-note-templating/tree/master";

function descWithReadmeLink( textBefore: string, linkText: string, chapter: string, textAfter = "" ): DocumentFragment {
  return createFragment( frag => {
    frag.appendText( textBefore );
    frag.createEl("a", { text: linkText, href: `${README_URL}#${chapter}`, cls: "cnt-readme-link" });
    frag.appendText( textAfter );
  });
}