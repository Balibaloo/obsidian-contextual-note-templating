# Contextual Note Templating
A plugin for [Obsidian](https://obsidian.md) that lets you make notes for notes.

Input values, use a template, put the note where it needs to go.
<br> 

<!-- examples overhaul -->
<!-- work in file and folder pickers -->
<!-- https://virtuoso.dev/ Start with the  Getting Started with React Virtuoso section, skip from License to Hello World and continue with the whole Hello world section-->
<!-- custom prompt interface
* -->

<!-- Safe, dosent write any existing notes -->

##### Table of contents
- [Introduction](#introduction)
- [Installing](#installing)
- <details><summary><strong>The Basics</strong></summary>

    - [Your first recipe](#first-recipes)
    - [Change note name](#change-note-name)
    - [Change output folder](#change-output-folder)
    - [Use a note variation](#use-a-variation)
    - [Add a prompt](#add-a-prompt)
  </details>

- <details><summary><strong>Workflow Optimizations</strong></summary>

  - [Common recipes](#common-recipes)
    - [Hotkeys for recipes](#hotkeys-for-recipes)
  - [Use selected text to populate prompts](#use-selected-text-to-populate-prompts)
  - [Create multiple notes at a time](#create-multiple-notes-at-a-time)
  - [Filter the list of notes shown](#filter-the-list-of-notes-shown)
  - [Hide elements](#hide-elements)
  - [Disable elements](#disabling-elements)
  - [Open the new note](#open-the-created-note)
  - [Import recipes from other notes](#import-recipes-from-other-notes)
  </details>

- [Examples](#examples)
- [Troubleshooting](#Troubleshooting)
- [Reference](#properties-reference)
- [Other similar plugins](#similar-plugins)

<!-- chapter intro summaries -->

# Introduction
Every time you make a note you need to make 3 basic decisions:<br>

<details> <summary>1) <b>Where</b> should the note go?</summary>

- Should it be placed next to some note?
- Should it be put inside a folder?
</details>

<details> <summary>2) What should the <b>name of the new note</b> be?</summary>

- Is the name always fixed?
- Do you need to input the new name?
- Should it have an automatic prefix or suffix?
</details>

<details> <summary>3) What should the <b>note contents</b> be? (click to expand)</summary>

- Is it made from a template note?
- Do you need to input any values when creating the note?
</details><br>


This is a plugin for [Obsidian](https://obsidian.md) that helps you **automate making** these **decisions** with the help of your existing notes.<br><br>


# Installing
This plugin is available in the [community plugin list](https://obsidian.md/plugins) in the Obsidian settings menu.<br>
If Obsidian is already installed on your device, you can [install by clicking this link](https://obsidian.md/plugins?id=contextual-note-templating).

If you have any questions, please feel free to [ask for help here](https://github.com/Balibaloo/obsidian-contextual-note-templating/discussions/7). No question is too simple :)

<!-- This plugin also requires the [Filtered opener plugin](https://github.com/Balibaloo/obsidian-filtered-opener) to be installed but you can install it as required later.<br> -->

# Basic concepts

**Your notes can hold recipes to make other notes**.<br>
For example a central Project note can have a list of recipes to make various Task notes for itself.<br>

**You can have multiple versions of a recipe by adding variations to the Recip**e<br>
Before creating a "meeting note" for example, you can chose between creating a "Quick catch-up" note or a big "Quarterly review" note.  

And **You can have a Prompt ask you to enter a value**, allowing you to substitute/input values when youre actually making the note,<br>
Eg a due date, or the time of the meeting.

## First recipes

A recipe is **text that you put at the start of a note**, in a special place called the [Frontmatter](https://help.obsidian.md/Getting+started/Glossary#Frontmatter).<br>
When you put text at the start of your note and surround it with `---` Obsidian is able to detect and read this as special text that can be read by plugins.

Here are 3 different recipes to make a note:
```yaml
---
recipes:
  - make_a: "task"
  - make_a: "meeting"
  - make_a: "person"
---
```

<br><br>

### Using the first recipe
You can use them straight away!<br>
Copy and paste that block to the start of any note (**make sure to use Command/Control + Shift + V to preserve the formatting**)<br>
and then use the [command palette](https://help.obsidian.md/Plugins/Command+palette) to run the following command:<br>
- <code>Create note with recipe <strong>from active note</strong></code><br>

Running this command will ask you to chose a recipe and then create a new note in the same folder as the active note.


This method requires you to have the note that has your recipes open and focused, if you want to chose the recipe note without having it open, read [the next chapter](#using-a-recipe-for-a-different-note).

> [!IMPORTANT]
> When you paste the recipe into your note correctly Obsidian will show it in a special view.<br>
> **The default view for Frontmatter makes it impossible to edit your recipes**.<br>
> To fix this, [use this documentation](https://help.obsidian.md/Editing+and+formatting/Properties#Display+modes) to **enable source mode** for note properties.

#### make for a different note

tidy section that opens opportunities for ... neatly

 chose a note that has your recipe

If you want to chose a recipe from a different note, use the alternative command:
- <code>Create note with recipe <strong>from note</strong></code>.<br><br>

This command will show you a list of notes from your vault so that you can chose a recipe from another note.<br>
You have the option to [filter down the list of notes](#filter-the-list-of-notes-shown) to reduce the number of notes that you see.
<!-- - [ ] gif -->

make_for

if you want to make for a different note, set note filter set path and name to filter only that note

vault_root true overrides filter set

1 global command, configed by make_for -> handles make for note and make in global context
from active note, configed by make_for -> handles make for itsself and make for any other note
recpie from a note, configured by make_for -> chose note then same as active note



## Change note name
To set a fixed name for your new note, add the `with_name` property to your recipe:
```yaml
---
recipes:
  - make_a: "task"
    with_name: "My new task"
---
```

The name of the new note will be "My new task".<br>
**To input the name of the note when creating it** [add a prompt](#add-a-prompt).

> [!NOTE]
> You can use the value of this property like the value of any other prompt.
> See [using prompt values](#using-the-prompt-value)

<!-- - [ ] gif -->

## Change output folder
Add the `in_folder` property to your recipe:
```yaml
---
recipes:
  - make_a: "task"
    in_folder: "./tasks"
---
```

The new note will be created in a folder called "tasks" next to your note.

> [!IMPORTANT]
> Paths to notes beginning with "./" are relative to the current note.

> [!NOTE]
> You can use the value of this property like the value of any other prompt.
> See [using prompt values](#using-the-prompt-value)
<!-- - [ ] gif -->


## Use a variation
First create a note and populate it with your template contents.<br>
Here is a sample note called "Task template note":
```
Task todo list:
- [ ] Example
```


In this example the note is in the same folder as the note with the recipe:<br>
<img src="./assets/example-file-structure-for-template.png" alt="File layout example" width="400"/>

Then add the `variations` property to your recipe:
```yaml
---
recipes:
  - make_a: "task"
    variations:
      - called: "first template"
        at_path: "./Task template note"
---
```

The new note will now contain the contents of the template note.

> [!IMPORTANT]
> Paths to notes beginning with "./" are relative to the current note.

> [!NOTE]
> These templates are compatible with the [Templater plugin](https://github.com/SilentVoid13/Templater) as it will run after template note contents are inserted into the note.

### Use multiple variations
Add another variation as shown below:
```yaml
---
recipes:
  - make_a: "task"
    variations:
    - called: "first template"
      at_path: "./task template"
    - called: "second template"
      at_path: "./task template second"
---
```

When you add multiple variations, you will be prompted to select a variation when creating a note.

<!-- - [ ] gif -->


## Add a prompt
A prompt is a customisable input whose value can be used later.  

To add a prompt, add `with_prompts` to your recipe:
```yaml
---
recipes:
  - make_a: "task"
    with_prompts:
      - called: note_name
    with_name: ">> {{note_name}}"
---
```

You will now be prompted to enter the name of the note when you use this recipe.<br>
Going further you can [customize the appearance of the prompt](#customizing-prompts), [add value validation](#prompt-validation) and prompt for [different types of value](#prompt-types) (eg [dates](#natural-date-prompt), [numbers](#number-prompt), [files](#note-prompt)).


### Using the prompt value
To use the value entered into the prompt wrap the prompt name in double squiggly brackets like so "{{prompt_name}}".<br>
Prompt values can be used in [template contents](#using-the-prompt-value-in-a-template), in [recipe properties](#using-the-prompt-value-in-recipe-properties) and also in [subsequent prompts](#using-the-prompt-value-in-a-subsequent-prompt).


In addition to the prompts you define, you also can use these values as if they were prompt values. 
- recipe_name
- [with_name](#change-note-name)
- [in_folder](#change-output-folder)
- [replaces_selection_with](#replace-selected-text)

For example, the note name can include the recipe name:
```yaml
with_name: "{{recipe_name}} - {{my_description}}"
```


#### Using the prompt value in a template
To use the prompt value in a template, include `{{prompt_name}}` in your variation note.<br>

For example, if you have a prompt called `note_name`, you can use it in your template:
```
Task list for {{note_name}}:
- [ ] Example
```

For advanced users, plugins like [Templater](https://github.com/SilentVoid13/Templater) will run after the template contents are inserted into the new note.

#### Using the prompt value in recipe properties
This has already been demonstrated throuhgout the readme but for completeness sake:<br>
You can use prompt values in recipe properties such as `with_name`, `in_folder` or any other property. <br>
For example:

```yaml
with_name: "Task - {{note_name}}"
```
This will include the value of the `note_name` prompt in the name of the new note.

Something that is important to mention is that for all the properties below,
they will be inserted where they are mentioned as "{{property}}"
this includes within themselves.

The prompt values are inserted into all prompt values, including these
- recipe_name
- [with_name](#change-note-name)
- [in_folder](#change-output-folder)
- [replaces_selection_with](#replace-selected-text)

so for example, the default values for these properties are:
```yaml
with_name: "{{recipe_name}}"
in_folder: "./"
replaces_selection_with: "[[{with_name}}]]"
```
So the default note name uses the recipe name<br>
and the default selection replacement uses the note name.


#### Using the prompt value in a subsequent prompt
After answering a prompt, it will be available to use in subsequent prompts.

In the example below, the first prompt collects the project name which is then used in the description when prompting for the task name.

For example:
```yaml
with_prompts:
  - called: project_name
  - called: task_name
    described_as: "Name of the task for {{project_name}}"
```
The description of the prompt for `task_name` will include the value entered for `project_name`.


#### Customizing prompts
Prompts can be customized with additional properties.
These properties also support [using prompt values](#using-the-prompt-value-in-a-subsequent-prompt)

- [ ] gif because placeholder text

| Property name | Required | Default | Description |
|-|-|-|-|
| `that_prompts`   |          | "{{called}}"   | The main title of the prompt.<br>Is the prompt name by default.|
| `described_as`   |          |         | The description before the input|
| `is_initially`   |          |         | The value that will be in the input by default |
| `hinted_as`      |          |         | The placeholder value that is in the input before anything is entered|


# Workflow optimisations

## Common recipes
If you have a recipe that you want to re-use throuhgout your vault it is possible<br>
to define your recipe once

<howto>
To make recipes available commonly,
place the recipes in a note, then set that note as the "common recipes note" in the plugin settings.<br>
</howto>

The recipes in the common recipes note are available everywhere as they are [imported](#import-recipes-from-other-notes) by all notes.<br>

Common recipes are imported first meaning that **all other recipes will override the common recipes**.<br>



but also you can do recipe for note, chose recipe first then note, and merge with local recipe

To create a note with a common recipe use one of the following commands:
- `Create note with common recipe`, `Create common {{recipe_name}}`
- `Create {{recipe_name}} for note`


This will also [create commands for each common recipe](#list-of-available-commands-to-create-notes).

which allows WORKFLOW



## Hotkeys for recipes
say task,
if you are reaching for a hotkey, they you probably do this often you probably dont want to re-define your recipe everywhere


Every method of creating a note has a command in the [Obsidian command palette](https://help.obsidian.md/Plugins/Command+palette).<br>
Each of these commands can be assigned a hotkey in the [Obsidian hotkey settings](https://help.obsidian.md/hotkeys).

See below the full list of available commands
### List of available commands to create notes

There are two categories of commands to create notes:<br>
Local recipe commands and Common recipe commands.

#### Local recipe commands
Local recipes are normal recipes.<br>
They are available ONLY in the note that holds them, ie **NOT** [available in every note](#make-a-recipe-available-in-all-notes).<br>
Local recipes can be used with:
- <code>Create note with recipe from <strong>active note</strong></code>
  - Asks you to chose a recipe from the currently active note to use to create a new note.
- <code>Create note with recipe from <strong>a note</strong></code>
  - Lets you chose a starting note from your valut and then does the same as <code>Create note with recipe from <strong>active note</strong></code>.

#### Common recipe commands
Common recipes are different to local notes because they<br>
ARE [available in every note](#make-a-recipe-available-in-all-notes)<br>
and so have additional common commands

Common recipes can be used with the same commands as [Local recipes](#local-recipe-commands)
But also have additional commands:
  - <code>Create note with common recipe</code>
    - Asks you to chose a [common recipe](#make-a-recipe-available-in-all-notes) to create  
  - each common recipe
    - <code>Create common XYZ</code>
    - <code>Create XYZ for note</code>

<!-- running recipes reloads commands, reload only required when you want to run the command straight away-->
See the section on [making recipes available in every note](#make-a-recipe-available-in-all-notes) for more details.


## Use selected text to populate prompts
When creating a note, you can use text from your notes to auto-populate prompts.<br>
You can write out the answers to all your prompts separated by a commas

First select the text and then use any of the [available commands](#list-of-available-commands-to-create-notes) to create a note.<br><br>
The text that is selected will first be split up using the delimiters defined in the plugin settings.<br>
Then the split pieces of text will be assigned to your prompts **in the order in which they appear in the recipe**.

Prompts that are receive a valid value ([see prompt validation](#prompt-validation)) from the selected text will not be shown.

This is behaviour is enabled by default and can be disabled by adding `uses_selection: false` to your prompt.

When [importing recipes](#import-recipes-from-other-notes), the imported prompts will be shown after the prompts in the importing note.


### Replace selected text
After creating a note from a recipe, the selected text will be replaced with the value of the `replaces_selection_with` property.

By default the selected text is replaced with a link to the new note.

> [!NOTE]
> You can use the value of this property like the value of any other prompt.
> See [using prompt values](#using-the-prompt-value)

## Create multiple notes at a time
To create multiple notes at the same time, use [multiple cursors](https://help.obsidian.md/Editing+and+formatting/Multiple+cursors) to select multiple lines of text,<br>
each selection will be used to create a note the same as when [using selected text to populate prompts](#use-selected-text-to-populate-prompts).



## Filter the list of notes shown
When creating notes, you must sometimes chose the note with the recpie.<br>
To reduce number of notes that are shown, you can filter your notes by adding a ... from the settings.

 Filtered opener plugin ([project repository](https://github.com/Balibaloo/obsidian-filtered-opener))
If Obsidian is already installed on your device, you can [click here to install it](obsidian://show-plugin?id=filtered-opener).<br>
After creating a "note filter set" you can use it by selecting it in the dropdown in the settings.

add flow


## Hiding elements
Hiding elements is useful because they will be hidden from view but are still able to be [imported](#import-recipes-from-other-notes) and un-hidden. (or using [common recipes](#make-a-recipe-available-commonly))

You can hide [recipes](#recipes), [variations](#variations) and [Prompts](#prompts) by adding `hidden: true`.

You can hide a rarely used element and then un-hide it in a specific note by setting `hidden: false`.
To fully disable an element, see [disabling elements](#disabling-elements).

In the example below, the `useless note` recipe and the "default" variation for the `task` are hidden.
```YAML
---
recipes:
  - make_a: "useless note"
    hidden: true
  - make_a: "task"
    variations:
      - called: "default"
        hidden: true
      - called: "special"
        at_path: "./special template"
---
```

## Disabling elements
Disabling elements is useful when you want to both hide an element from view but also prevent it from being [imported](#import-recipes-from-other-notes) and overriding other elements.

`disabled: true`
add more



## Open the created note

TODO



## Import recipes from other notes
Add `recipes_imported_from` to your note:
```yaml
---
recipes_imported_from: "/Some Folder/Note With recipes"
# or
recipes_imported_from: [ "./Some Folder/First Note With recipes", "/Other Folder/Second Note With recipes"]
---
```
If any imported recipes have the same name, their **properties will be merged** according the order in which they were imported.

recipe properties from notes later in the list take priority over recipes from earlier notes.<br>
**Current note recipes take priority over all imported recipes.**

<!-- - [ ] gif create note with recipe from active note -->

# Examples

# Troubleshooting

invalid yaml formatting -> no recipes found
unrecognized property notice

If you have any questions, please feel free to [ask for help here](https://github.com/Balibaloo/obsidian-contextual-note-templating/discussions/7). No questions are too simple :)

# Properties reference
This section is complete list of all the properties that can be used in the different elements.
[A concise schema file](./recipesSchema.yaml) is also available.

## recipes
recipes hold all the configuration of how to make a note.

[Introduction to recipes](#first-recipes)

| Property name | Required | Default | Description |
|-|-|-|-|
| `make_a` | Yes | | The name of the recipe. |
| `with_name` | | "{{recipe_name}}" | The name of the new note.<br>Defaults to the name of the recipe.<br>See [changing output note name](#change-note-name) |
| `in_folder` |  | "./" | The output folder of the new note.<br>By default is the folder of the current note.<br> See [changing output folder](#change-output-folder) |
| `replaces_selection_with` | | "\[\[{{with_name}}]]" | The text that replaces the selection when [using selected text to populate prompts](#use-selected-text-to-populate-prompts).<br>By default is a link to the new note |
| `variations` | | | A list of [variations](#variations) |
| `with_prompts` | | | A list of [prompts](#prompts) |
| `hidden`         |          | false   | Hides the recipe.<br>See [hiding elements](#hiding-elements) |
| `disabled`       |          | false   | Disables the recipe.<br>See [disabling elements](#disabling-elements) |




## variations

[Introduction to variations](#use-a-variation)

variations have properties that can override recipe properties when the variation is used, eg `with_name`

| Property name | Required | Default | Description |
|-|-|-|-|
| `called` | Yes | | The name of the variation |
| `at_path` | Yes | | The path to the template |
| `with_name` | | "{{recipe_name}}" | The name of the new note.<br>Defaults to the name of the recipe.<br>See [changing output note name](#change-note-name) |
| `in_folder` |  | "./" | The output folder of the new note.<br>By default is the folder of the current note.<br> See [changing output folder](#change-output-folder) |
| `replaces_selection_with` | | "\[\[{{with_name}}]]" | The text that replaces the selection when [using selected text to populate prompts](#use-selected-text-to-populate-prompts).<br>By default is a link to the new note |
| `hidden`         |          | false   | Hides the template.<br>See [hiding elements](#hiding-elements) |
| `disabled`       |          | false   | Disables the template.<br>See [disabling elements](#disabling-elements) |
| `with_prompts` | | | A list of [prompts](#prompts) |


## Prompts 
[Introduction to prompts](#add-a-prompt)

| Property name    | Required | Default | Description |
|------------------|----------|---------|------------|
| `called`         | Yes      |         | The name of the prompt.<br> See [using the prompt value](#using-the-prompt-value)|
| `of_type`        |          | "text"   | One of [prompt types](#prompt-types)|
| `is_required`    |          | true    | See [Prompt validation](#prompt-validation) |
| `that_prompts`   |          | "{{called}}"   | The main text of the prompt.<br>Is the prompt name by default.<br>See [Customising prompts](#customizing-prompts)|
| `described_as`   |          |         | See [Customising prompts](#customizing-prompts)|
| `is_initially`   |          |         | The value that will be in the input by default |
| `hinted_as`      |          |         | See [Customising prompts](#customizing-prompts)|
| `uses_selection` |          | true    | See [Using selected text to populate prompts](#use-selected-text-to-populate-prompts) |
| `hidden`         |          | false   | See [Hiding elements](#hiding-elements) |
| `disabled`       |          | false   | See [Disabling elements](#disabling-elements) |



### Prompt validation
Prompts can validate the values you enter.

By default all prompts require a valid value to proceed to the next step.
If an invalid value is entered into the prompt, an error message will be shown and you will be asked to enter a value again.

This can be disabled by adding `is_required: false`.

Each type of prompt has its own ways to validate the values which you can see below.

TODO say that reqired means it can be skippped, not that validation is skipped


### Prompt types

This section is a list of all the types of prompt available.

To chose the type of prompt you want to use, add the `of_type` property to your prompt like so:

```yaml
---
with_prompts:
  - called: my_prompt
    of_type: number
---
```


#### Text prompt
A simple text prompt.
Text is the default prompt type.

This prompt type is called `text`

| Property name | Required | Default | Description |
| ---- | ---- | ---- | ---- |
| `matches_regex`| | |A regular expression used to validate the text

Example:
```yaml
---
with_prompts:
  - called: word_starting_with_auto
    of_type: text
    matches_regex: ^auto
---
```

#### Number prompt
A simple number prompt.
Any number including integers and floats.

This prompt type is called `number`

| Property name | Required | Default | Description |
| ---- | ---- | ---- | ---- |
|`is_over`| No|| The value must be higher than this number|
|`is_under`| No|| The value must be less than this value|

Example:
```yaml
---
with_prompts:
  - called: a_number
    of_type: number
    is_over: -10.8
    is_under: 11.22
---
```

#### Natural date prompt
A natural date from the [natural language dates](https://github.com/argenos/nldates-obsidian) plugin.

This prompt type is called `natural_date`.

| Property name | Required | Default | Description |
| ---- | ---- | ---- | ---- |
| `format` | No | Defaults to natural date setting | The output format of the natural date |
|`is_after` | No|| The date must be after this date. A natural language date |
|`is_before` | No|| The date must be before this date. A natural language date |


Example:
```yaml
---
with_prompts:
  - called: some_date
    of_type: natural_date
    format: "YYYY-MM-dd"
    is_after: yesterday # today or later
    is_before: next year
---
```

#### Note prompt
Gets a note from a list of notes.
This prompt uses the [Filtered opener plugin](https://github.com/Balibaloo/obsidian-filtered-opener) to display a list of notes to chose from.
The selected note can be output as the path to the note or just its name.

This prompt type is called `note`.

By default all notes will be shown.
You can filter down the list by specifying a `filter_set_name` from the Filtered Opener plugin settings or by specifying the individual properties of a filter set.
If both the `filter_set_name` and and other properties are defined, the properties will override the properties in the filter set.

If this overriding behaviour is active, the `filter_set_name` will include a "+" character to show that some of its properties have been overridden.

| Property name | Required | Default | Description |
| ---- | ---- | ---- | ---- |
| `filter_set_name`| | Allows all notes| The name of the note filter set.|
| `include_path_name`| | Allows all notes | Text that the path of the note must include to be shown.<br>If the path begins with "./" it will be treated as a relative path.<br>Eg, a path like "./tasks" will be resolved to the full path of the "tasks" folder next to the current note.<br>Also supports [regex](https://github.com/Balibaloo/obsidian-filtered-opener/blob/master/README.md#regular-expressions). |
| `exclude_path_name`| | | Same as above but matching notes are removed. |
| `include_note_name` |  | Allows all notes | Text that the note must contain. <br>Also supports [regex](https://github.com/Balibaloo/obsidian-filtered-opener/blob/master/README.md#regular-expressions). |
| `exclude_note_name` |  | | Same as above but matching notes are removed. |
| `include_tags` |  | Allows all notes | A comma separated list of tags including the `#`.<br>Also supports [regex](https://github.com/Balibaloo/obsidian-filtered-opener/blob/master/README.md#regular-expressions). |
| `exclude_tags` |  | Allows all notes | Same as above but matching notes are removed. |
| `note_output_format` |  | `path`  | Can be `path` or `name`.<br>Path is the full path to the note from the vault root.<br>Name is just the note name. |



Example:
```yaml
---
with_prompts:
  - called: some_note
    of_type: note
    filter_set_name: maps of content
---
```



#### Folder prompt
Gets a folder from a list of folders.
This prompt uses the [Filtered opener plugin](https://github.com/Balibaloo/obsidian-filtered-opener) to display a list of folders to chose from.
The selected folder can be output as the path to the folder or just its name.

This prompt type is called `folder`.

By default all folders will be shown.
You can filter down the list by specifying a `filter_set_name` from the Filtered Opener plugin settings or by specifying the individual properties of a filter set.
If both the `filter_set_name` and and other properties are defined, the properties will override the properties in the filter set.

If this overriding behaviour is active, the `filter_set_name` will include a "+" character to show that some of its properties have been overridden.


This prompt type is called `folder`

| Property name | Required | Default | Description |
| ---- | ---- | ---- | ---- |
| `filter_set_name`| | Allows all folders| The name of the folder filter set.|
| `include_folder_name` |  | Allows all folders | Text that the folder must contain. <br>Also supports [regex](https://github.com/Balibaloo/obsidian-filtered-opener/blob/master/README.md#regular-expressions). |
| `exclude_folder_name` |  |  | Same as above but matching folders are removed. |
| `include_path_name`| | Allows all folders | Text that the path of the folder must include to be shown.<br>If the path begins with "./" it will be treated as a relative path.<br>Eg, a path like "./tasks" will be resolved to the full path of the "tasks" folder next to the current folder.<br>Also supports [regex](https://github.com/Balibaloo/obsidian-filtered-opener/blob/master/README.md#regular-expressions). |
| `exclude_path_name`| | | Same as above but matching folders are removed. |
|`in_folder`|  | Vault root folder ("/") |The folder to search in.|
|`at_depth`|  | 1  |The number of layers of folders to include, for a folder structure of `root/inner/leaf`, a depth of 2 will show folders down to the `leaf` level.|
|`includes_roots`| | false | When `false` folders only at the specified depth are shown. When `true` folders at all levels down to the specified depth are shown.|
| `folder_output_format` |  | "path"  | path or name  |

Example:
```yaml
---
with_prompts:
  - called: a_project_folder
    of_type: folder
    in_folder: "/projects"
    at_depth: 1
    includes_roots: false
    filter_set_name: default
---
```

# Similar plugins
Contextual Note Templating (CNT) functionality compared to:
- [Note from template](https://github.com/mo-seph/obsidian-note-from-template): Both plugins show prompts and use the selection to pre-populate fields that can be inserted into many note properties eg output folder, name, note title and body.
  - The major difference is that CNT shows one field at a time and extends the functionality of a single field.
  - CNT extends fields into [Prompts](#add-a-prompt). 
    - Each variable has its own configurable prompt and its type adds validation and post processing.
- [Hotkeys for templates](https://github.com/Vinzent03/obsidian-hotkeys-for-templates):
  - Instead of creating hotkeys (commands) for each template, this plugin creates commands for each [recipe](#recipes).
<!-- I don't understand what [Metatemplates](https://github.com/avirut/obsidian-metatemplates) does -->
- [Templater](https://github.com/SilentVoid13/Templater): CNT does everything before a note is created, Templater does everything after a note is created. They are compatible and complimentary togeter.