// https://github.com/chhoumann/quickadd/blob/master/src/gui/GenericInputPrompt/GenericInputPrompt.ts#L24
import { App, ButtonComponent, Modal, Notice, TextAreaComponent, TextComponent } from "obsidian";
import { Prompt, ReservedPromptName } from ".";
import { getPromptsInsertedText } from "src/recipes";

type InputField = { inputEl: HTMLElement };


export class GenericInputPrompt extends Modal {
	public waitForClose: Promise<string>;

	private resolvePromise: (input: string) => void;
	private rejectPromise: (reason?: unknown) => void;
	private didSubmit = false;
	private inputComponent: InputField;
	protected input: string;
	private readonly placeholder: string;
	private readonly required: boolean;
	private validator: ((text:string) => boolean) | undefined;
  private errorMessage: string;

	public static Prompt(
		app: App,
		prompt: Prompt,
    validator?: (text:string) => boolean,
    validationErrorMessage?: string,
	): Promise<string> {
		return this.create( app, prompt, validator, validationErrorMessage ).show();
	}

	protected static create(
		app: App,
		prompt: Prompt,
    validator?: ( text:string ) => boolean,
    validationErrorMessage?: string,
	) {
		const currentPromptValues = {
			[ReservedPromptName.current_prompt_name]: prompt.name,
		}

		return new this(
			app,
			getPromptsInsertedText(prompt.prompt, currentPromptValues),
			getPromptsInsertedText(prompt.description, currentPromptValues),
			getPromptsInsertedText(prompt.placeholder, currentPromptValues),
			getPromptsInsertedText(prompt.initial, currentPromptValues),
			prompt.required,
      validator,
      validationErrorMessage,
		);
	}

	protected show(): Promise<string> {
		this.display();
		this.open();

		return this.waitForClose;
	}

	protected constructor(
		app: App,
		private header: string,
		private description?: string,
		placeholder?: string,
		value?: string,
		required?: boolean,
    validator?: (text:string) => boolean,
    validationErrorMessage?: string,
	) {
		super(app);
		this.placeholder = placeholder ?? "";
		this.input = value ?? "";
		this.required = required ?? false;
    this.validator = validator;
    this.errorMessage = validationErrorMessage ?? "Error: Input invalid";

		this.waitForClose = new Promise<string>((resolve, reject) => {
			this.resolvePromise = resolve;
			this.rejectPromise = reject;
		});
	}

	private display() {
		this.contentEl.empty();
		this.titleEl.textContent = this.header;

		if (this.required){
			this.titleEl.addClass("requiredInputHeader");
		}

		
		const mainContentContainer: HTMLDivElement = this.contentEl.createDiv();
		if (this.description){
			mainContentContainer.createDiv({text:this.description, cls:"modal-description"});
		}
		this.inputComponent = this.createInputField(
			mainContentContainer,
			this.input,
			this.placeholder,
		);
		this.createButtonBar(mainContentContainer);
	}

	protected createInputField(
		container: HTMLElement,
		value: string,
		placeholder?: string,
	): InputField {
		const textComponent = new TextComponent(container);
		textComponent.inputEl.classList.add("text-input");
		textComponent
		.setPlaceholder(placeholder ?? "")
    .setValue( value.toString() )
		.onChange((value) => {
      this.input = value
      this.updateInputValidation(textComponent, value);
    })
		.inputEl.addEventListener("keydown", this.submitEnterCallback);
		
    this.updateInputValidation(textComponent, value);
		
		return textComponent;
	}

  protected updateInputValidation( textComponent:InputField, value:string ){
    if (this.validator){
      if (this.validator(value)){
        textComponent.inputEl.removeClass("requiredInput");
      } else {
        textComponent.inputEl.addClass("requiredInput");
      }
    }
  }

	private createButton(
		container: HTMLElement,
		text: string,
		callback: (evt: MouseEvent) => unknown
	) {
		const btn = new ButtonComponent(container);
		btn.setButtonText(text).onClick(callback);

		return btn;
	}

	private createButtonBar(mainContentContainer: HTMLDivElement) {
		const buttonBarContainer: HTMLDivElement =
			mainContentContainer.createDiv();
		this.createButton(
			buttonBarContainer,
			"Ok",
			this.submitClickCallback
		).setCta().buttonEl.classList.add("ok-button");
		this.createButton(
			buttonBarContainer,
			"Cancel",
			this.cancelClickCallback
		);
		
		buttonBarContainer.classList.add("button-bar");
	}

	private submitClickCallback = (evt: MouseEvent) => this.submit();
	private cancelClickCallback = (evt: MouseEvent) => this.cancel();

	protected submitEnterCallback = ( evt: KeyboardEvent ) => {
		if ( ! evt.isComposing && this.isSubmitKey( evt )) {
			evt.preventDefault();
			this.submit();
		}
	};

	protected isSubmitKey( evt: KeyboardEvent ): boolean {
		return evt.key === "Enter";
	}

	protected submit() {
    if (this.validator && !this.validator(this.input))
      return new Notice(this.errorMessage);
    
		this.didSubmit = true;

		this.close();
	}

	private cancel() {
		this.close();
	}

	private resolveInput() {
		if (!this.didSubmit) this.rejectPromise("No input given.");
		else this.resolvePromise(this.input);
	}

	private removeInputListener() {
		this.inputComponent.inputEl.removeEventListener(
			"keydown",
			this.submitEnterCallback
		);
	}

	onOpen() {
		void super.onOpen();

		const inputEl = this.inputComponent.inputEl;
		inputEl.focus();
		if ( "select" in inputEl )
			( inputEl as HTMLInputElement ).select();
	}

	onClose() {
		super.onClose();
		this.resolveInput();
		this.removeInputListener();
	}
}


export class MultilineInputPrompt extends GenericInputPrompt {
	protected createInputField(
		container: HTMLElement,
		value: string,
		placeholder?: string,
	): InputField {
		const textArea = new TextAreaComponent( container );
		textArea.inputEl.classList.add( "text-input" );
		textArea.inputEl.rows = 6;
		textArea
		.setPlaceholder( placeholder ?? "" )
		.setValue( value.toString())
		.onChange(( value ) => {
			this.input = value
			this.updateInputValidation( textArea, value );
		})
		.inputEl.addEventListener( "keydown", this.submitEnterCallback );

		this.updateInputValidation( textArea, value );

		return textArea;
	}

	// Enter adds a new line
	protected isSubmitKey( evt: KeyboardEvent ): boolean {
		return evt.key === "Enter" && ( evt.ctrlKey || evt.metaKey );
	}
}


export type Choices = {
	options: string[],
	keys?: string[], // What is typed to go to each option, the options when left out
	inline?: boolean, // The options are side by side
	submitsOnKey?: boolean, // Typing the key of an option also submits it
	delimiter?: string, // Splits the initial value into options, one option when left out
};

// A list of options, the input is what is chosen from it
abstract class OptionsPrompt extends GenericInputPrompt {
	protected choices: Choices;
	protected active = 0;
	private optionEls: HTMLElement[] = [];
	private listField: InputField;

	public static Choose(
		app: App,
		prompt: Prompt,
		choices: Choices,
		validator?: ( text:string ) => boolean,
		validationErrorMessage?: string,
	): Promise<string> {
		const optionsPrompt = this.create( app, prompt, validator, validationErrorMessage ) as OptionsPrompt;
		optionsPrompt.choices = choices;

		return optionsPrompt.show();
	}

	protected abstract isChosen( index: number ): boolean;
	protected abstract clickOption( index: number ): void;

	protected setInitial( indexes: number[] ) {
		this.active = indexes[0] ?? 0;
	}

	// Keys that only this kind of list has, returns true when the key was used
	protected useKey( evt: KeyboardEvent ): boolean {
		return false;
	}

	protected createOption( optionEl: HTMLElement, option: string ) {
		optionEl.createSpan({ text: option });
	}

	protected createInputField(
		container: HTMLElement,
		value: string,
	): InputField {
		const options = this.choices.options;

		const listEl = container.createDiv({ cls: "cnt-options", attr: { tabindex: "0" } });
		listEl.toggleClass( "cnt-options-inline", this.choices.inline ?? false );
		this.listField = { inputEl: listEl };

		this.optionEls = options.map(( option, index ) => {
			const optionEl = listEl.createDiv({ cls: "cnt-option" });
			this.createOption( optionEl, option );
			optionEl.onClickEvent(() => this.clickOption( index ));
			return optionEl;
		});

		const delimiter = this.choices.delimiter;
		const initial = value.split( "\n" )
			.flatMap( v => delimiter ? v.split( delimiter ) : [ v ] )
			.map( v => v.trim().toLowerCase());
		this.setInitial( options.map(( o, index ) => index )
			.filter( index => initial.includes( options[ index ].toLowerCase())));

		listEl.addEventListener( "keydown", this.keyCallback );
		listEl.addEventListener( "keydown", this.submitEnterCallback );
		this.updateOptions();

		return this.listField;
	}

	protected updateOptions() {
		this.optionEls.forEach(( optionEl, index ) => {
			optionEl.toggleClass( "is-active", index === this.active );
			optionEl.toggleClass( "is-chosen", this.isChosen( index ));
		});
		this.optionEls[ this.active ]?.scrollIntoView({ block: "nearest" });

		// Several options are kept one per line
		this.input = this.choices.options.filter(( o, index ) => this.isChosen( index )).join( "\n" );
		this.updateInputValidation( this.listField, this.input );
	}

	private keyCallback = ( evt: KeyboardEvent ) => {
		if ( this.useKey( evt )){
			evt.preventDefault();
			return this.updateOptions();
		}

		if ( evt.ctrlKey || evt.metaKey || evt.altKey )
			return;

		// Typing a letter goes to the next option that starts with it
		const count = this.choices.options.length;
		const keys = this.choices.keys ?? this.choices.options;
		const key = evt.key.toLowerCase();
		const typed = key.length !== 1 || key === " " ? undefined
			: keys.map(( k, index ) => ( this.active + 1 + index ) % count )
				.find( index => keys[ index ].toLowerCase().startsWith( key ));

		if ( evt.key === "ArrowDown" || evt.key === "ArrowRight" )
			this.active = ( this.active + 1 ) % count;
		else if ( evt.key === "ArrowUp" || evt.key === "ArrowLeft" )
			this.active = ( this.active - 1 + count ) % count;
		else if ( typed !== undefined )
			this.active = typed;
		else
			return;

		evt.preventDefault();
		this.updateOptions();
		if ( typed !== undefined && this.choices.submitsOnKey )
			this.submit();
	};
}

// The option that the cursor is on is the chosen one
export class ChooseOnePrompt extends OptionsPrompt {
	protected isChosen( index: number ): boolean {
		return index === this.active;
	}

	protected clickOption( index: number ) {
		this.active = index;
		this.updateOptions();
		this.submit();
	}
}

// Every option has a tick, Enter ticks and Ctrl+Enter submits
export class ChooseManyPrompt extends OptionsPrompt {
	private chosen = new Set<number>();
	private checkboxes: HTMLInputElement[] = [];

	protected createInputField(
		container: HTMLElement,
		value: string,
	): InputField {
		const listField = super.createInputField( container, value );
		listField.inputEl.addClass( "cnt-options-multiple" );

		return listField;
	}

	protected createOption( optionEl: HTMLElement, option: string ) {
		this.checkboxes.push( optionEl.createEl( "input", { type: "checkbox", attr: { tabindex: "-1" } } ));
		super.createOption( optionEl, option );
	}

	protected setInitial( indexes: number[] ) {
		super.setInitial( indexes );
		this.chosen = new Set( indexes );
	}

	protected isChosen( index: number ): boolean {
		return this.chosen.has( index );
	}

	protected updateOptions() {
		this.checkboxes.forEach(( checkbox, index ) => checkbox.checked = this.isChosen( index ));
		super.updateOptions();
	}

	private toggle( index: number ) {
		if ( ! this.chosen.delete( index ))
			this.chosen.add( index );
	}

	protected clickOption( index: number ) {
		this.active = index;
		this.toggle( index );
		this.updateOptions();
	}

	protected isSubmitKey( evt: KeyboardEvent ): boolean {
		return evt.key === "Enter" && ( evt.ctrlKey || evt.metaKey );
	}

	protected useKey( evt: KeyboardEvent ): boolean {
		// Ctrl+A ticks every option, or unticks them when all of them are ticked
		if (( evt.ctrlKey || evt.metaKey ) && evt.key.toLowerCase() === "a" ){
			const all = this.choices.options.map(( o, index ) => index );
			this.chosen = new Set( this.chosen.size === all.length ? [] : all );
			return true;
		}

		if ( evt.ctrlKey || evt.metaKey || evt.altKey )
			return false;

		if ( evt.key === " " || evt.key === "Enter" ){
			this.toggle( this.active );
			return true;
		}

		return false;
	}
}