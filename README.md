# Contextual note templating
A plugin for [Obsidian.md](https://obsidian.md)<br>
Use [Recipes](#your-first-recipe) to make notes. **[Make notes for other notes](#using-recipes-across-all-of-your-notes)**. 
<br>
<br>

https://github.com/user-attachments/assets/3f4400b7-643b-47c3-aec7-e710d6b331b5


#### Table of contents
- [Introduction](#introduction)
- [Installing](#installing)
- <details><summary><strong>Making notes</strong></summary><ul>
    <li><a href="#your-first-recipe">Your first recipe</a></li>
    <li><a href="#change-note-name">Change the note name</a></li>
    <li><a href="#change-output-folder">Change the output folder</a></li>
    <li><a href="#add-a-prompt">Add a prompt</a></li>
    <li><a href="#add-a-template-note">Use a template note</a></li>
    <li><a href="#add-variations">Add variations to a recipe</a></li>
  </ul></details>
- <details><summary><strong>Using recipes across your vault</strong></summary><ul>
    <li><a href="#making-notes-for-other-notes">Make notes for other notes</a></li>
    <ul><li><a href="#change-a-recipe-for-a-single-note">Change a recipe for a single note</a></li></ul>
    <li><a href="#common-recipes">Use common recipes from anywhere</a></li>
    <li><a href="#hide-or-disable-recipes">Hide and disable recipes</a></li>
  </ul></details>
- <details><summary><strong>Making notes faster</strong></summary><ul>
  <li><a href="#hotkeys-for-recipes">Add Hotkeys for recipes</a></li>
  <li><a href="#use-selected-text-to-populate-prompts">Use selected text to populate prompts</a></li>
    <ul><li><a href="#replace-selected-text">Replace the selected text with a link</a></li></ul>
  <li><a href="#create-multiple-notes-at-a-time">Create multiple notes at a time</a></li>
  <li><a href="#open-the-note-after-making-it">Open notes after making them</a></li>
  <li><a href="#filter-the-list-of-notes-shown">Filter the list of notes shown</a></li>
  </ul></details>
- <details open><summary><a href="#examples">Examples</a></summary><ul>
  <li><a href="#my-full-common-recipes-note">My full common recipes note</a></li>
  </ul></details>
- [Troubleshooting](#troubleshooting)
- <details><summary><a href="#properties-reference">Reference</a> </summary><ul>
  <li><a href="#recipes">Recipes</a></li>
  <li><a href="#variations">Variations</a></li>
  <li><a href="#prompts">Prompts</a>
    <ul>
      <li><a href="#additional-values-you-can-use">Additional values you can use</a></li>
    </ul>
  </li>
  </ul></details>
- [Other similar plugins](#similar-plugins)
- [Roadmap](#roadmap)

# Introduction
Making a note always needs you to make these 3 decisions:<br>

<details> <summary>1) <b>Where</b> should the note go?</summary>

- Should it be placed next to some note?
- Should it be put inside a folder?
</details>

<details> <summary>2) What to <b>name</b> the new note?</summary>

- Is the name always fixed?
- Do you need to input the new name?
- Should it have an automatic prefix or suffix?
</details>

<details> <summary>3) What should the note <b>contents</b> be? (click to expand)</summary>

- Is it made from a template note?
- Do you need to input any values when creating the note?
</details><br>


This is a plugin for [Obsidian](https://obsidian.md) that allows you to **automate these 3 decisions around your existing notes**.<br>
- For example: a Project note can define how to make a Task for itself.<br>

# Installing
This plugin is available in the [community plugin list](https://obsidian.md/plugins) in the Obsidian settings menu.<br>
Or if Obsidian is already installed on your device, you can [install by clicking this link](https://obsidian.md/plugins?id=contextual-note-templating).

<br>


If you have any questions, please feel free to [ask for help here](https://github.com/Balibaloo/obsidian-contextual-note-templating/discussions/7) or check out the [Troubleshooting](#troubleshooting) section.<br>

# Basic concepts
1) Your **notes hold [recipes](#your-first-recipe) to make other notes**.<br>
    - For example:
      - a Project note can have recipes to make Tasks for itself.<br>
2) You can **add [templates](#add-a-template-note) to your recipes**
    - to automatically put stuff into new note<br>
3) You can add **[prompts](#add-a-prompt) that ask you for values**.<br>
    - To let you input values as you're making the note.<br>
      - Eg, a time or place of the meeting.
4) And you can even **make multiple [variations](#add-variations) of the same recipe**.<br>
    - Like a "Meeting" note can be either a "Quick catch-up" note or a "Quarterly review" note.
5) You can use a Recipe to [make notes for other notes](#using-recipes-across-all-of-your-notes).
    - For example a Recipe to make a Task can ask you to choose one of your *Active Projects*.
      - This means that you can avoid copy-pasting the recipe into all of your Projects one by one and **each Project can modify the common Recipe** without affecting every other Project.

## Your first recipe

A recipe is just **text that you put at the start of a note**, in a place called the [Frontmatter](https://help.obsidian.md/Getting+started/Glossary#Frontmatter).<br>
When you put text at the start of your note and surround it with `---` Obsidian is able to read this as special text and detect your recipes.

For example:<br>
Making these three recipes is as simple as putting this at the start of any note:
```yaml
---
note_recipes:
  - make_a: "task"
  - make_a: "meeting"
  - make_a: "person"
---
```
> [!TIP]
> **If you want to copy these examples paste with (⌘/Control + Shift + V) to preserve the correct formatting**<br>

> [!WARNING]
> When you correctly paste the recipe at the top of the note Obsidian will show your recipes in a special Properties view.  **This view makes it impossible to edit the recipes**<br>
> 
> To **fix this**, [use this guide](https://help.obsidian.md/Editing+and+formatting/Properties#Display+modes) to **enable source mode** for note properties.
> <img src="./assets/recipes-in-properties-view.png" alt="Recipes shown on one line in the Properties view of Obsidian" style="width:500px; height:auto;">

<br>

And these basic recipes are all ready to be used to make notes.<br>

## Making your first new note

The simplest way to use a recipe is to make a note for your current note.

After pasting the example from the previous chapter at the start of your note use the [command palette](https://help.obsidian.md/Plugins/Command+palette) (**⌘/Control + P**) and type in the following command:<br>
<blockquote> Create note with recipe <strong>from active note</strong><br></blockquote>
<br>

Enter the command into the command palette like so and Click it or press Enter:
![The command palette with the command to create a note with a recipe from the active note](./assets/command-create-note-from-active-note.png)

<br>
You will be asked to choose one of the recipes from your note.<br>
Click or press Enter again to choose a recipe.

![The list of recipes to choose from: Task, Meeting and Person](./assets/choose-recipe.png)

When you choose the recipe it will make your new note and make the following decisions by default:
1) What is the new note called?
    - It is called by the name of the Recipe, eg Task, Meeting, Person
2) <b>Where</b> is the new note?
    - In the same folder as the current note. 
3) What is in the new note?
    - Nothing, it is empty by default

You can change all of this and it is covered in the chapters coming up.


> [!INFORMATION]
> This method makes notes for the current note. There are methods to [make notes for other notes](#using-recipes-across-all-of-your-notes) but they are discussed later.

> [!TIP]
> To avoid typing out the command name every time you can [add a hotkey](#hotkeys-for-recipes) for this command.

 
## Change note name
To set a fixed name for your new note, add the `with_name` property to your recipe:
```yaml
---
note_recipes:
  - make_a: "task"
    with_name: "My new task"
---
```

When you make a note with this recipe, the name of the new note will now be "My new task".<br><br>
If you try to make another note with this recipe you will see an error because the new note name is the same for both notes and you can't make two notes with the same name in the same folder.<br><br>
**To be asked to input the name of the new note when creating it**, [add a prompt](#add-a-prompt).

## Change output folder
Add the `in_folder` property to your recipe:
```yaml
---
note_recipes:
  - make_a: "task"
    in_folder: "./tasks"
---
```

Now the new note will be created in a folder called "tasks" next to your note.<br>

> [!IMPORTANT] Important<a id="explaining-relative-paths">
> The dot-slash `./` at the start of the folder name means that we're talking about a folder next to the current note.<br>
> So with the example above, if that note is in the folder `/Projects/Marathon`,<br>
> the new note will be put in `/Projects/Marathon/tasks`.<br>

If the folder does not exist, it will be created.

## Add a prompt
A prompt is a question you can add to the recipe that you will get asked when making a note with that recipe.<br>
The answer that you enter, can then be used throughout the note making process.

For example, if you want to ask yourself to enter the name of the note.<br>
You can add a prompt and use it in the name of the new note like so:
```yaml
---
note_recipes:
  - make_a: "task"
    with_prompts:
      - called: note name
    with_name: "{{note name}}"
---
```

What happens is that if you put the name of a prompt wrapped with two curly brackets in a recipe, when you use the recipe, the name and the brackets will be replaced with whatever you type into the prompt.<br>
<br>

Another example:<br>
To add a prefix (eg "reminder") to the name of the note, put the prefix before the `{{note name}}` like so:<br>
```yaml
---
note_recipes:
  - make_a: "task"
    with_prompts:
      - called: note name
    with_name: "reminder {{note name}}"
---
```
Now if you make a task called "groceries", it will be called "reminder groceries".<br>
<br>

### Using what you enter into the prompt
Prompts are very versatile, and the values that you enter into them can be used throughout the note making process.

The next chapter covers another way to use the prompt values by adding a [template note](#add-a-template-note) and then inserting the prompt values into the template.


> [!TIP] Tip: You can customise prompts
> Prompts can be customised to [change the question](#customizing-prompts), [ask for different types of value](#prompt-types) (eg dates, numbers, files) and even add rules to [validate the values](#prompt-validation).

> [!note]
> More generally prompt values can be used in:
>
>   1) In [recipe properties](#using-the-prompt-value-in-recipe-properties) like `with_name`.
>   2) In [template contents](#add-a-template-note)
>   3) In [subsequent prompts](#using-the-prompt-value-in-a-subsequent-prompt)
> 
> And in addition to your own prompts, there are some [general values](#additional-values-you-can-use) that can be used without using any prompts.




## Add a template note
First create a note and populate it with your template contents.<br>
Here is a sample note called "Task template note":
```
Task list:
- [ ] Example
```


Here the template note is in the same folder as the note that has the recipe:<br>
<img src="./assets/example-file-structure-for-template.png" alt="File layout example" width="400"/>

Then add the `with_template` property to your recipe:
```yaml
---
note_recipes:
  - make_a: "task"
    with_template: "./Task template note"
---
```

> [!TIP]
> Paths to notes beginning with "./" are relative to the current note. [Explained in this note here](#explaining-relative-paths). 

<br>
The new note will now contain the contents of the template note.

<img src="./assets/new-note-from-template.png" alt="The new task note with the contents of the template note" style="width:400px">
<br><br>

If you need multiple templates for different variations of your recipe<br>
you can [add variations to your recipe](#add-variations)<br>
<br>



### Use prompt values in templates
You can also use prompt values in templates

For example, if you have a prompt called `note_name`, you can use it in your template note like so:
```
Task list for {{note_name}}:
- [ ] Example
```
<br>

<img src="./assets/new-note-with-prompt-value.png" alt="The new note with the prompt value used in the text from the template" style="width:400px">

> [!INFORMATION] For advanced users
> These templates are compatible with the [Templater plugin](https://github.com/SilentVoid13/Templater) as templater will run after template contents and prompt values are inserted into the note.

## Add variations
You can have multiple variations of a recipe that change some parts of your recipe.

For example, if you want all meeting notes to be in the same folder but change the template depending on the type.<br>
You can do that like so:
```yaml
---
note_recipes:
  - make_a: "meeting"
    in_folder: "./meetings"
    with_template: "./templates/meeting template" # original template
    variations:
      - called: "quick catchup"
        with_template: "./templates/catchup template" # variation template
---
```
<br>
When you add variations, you will be prompted to select a variation when creating a note like so:

<img src="./assets/choose-variation.png" alt="The list of variations to choose from: meeting and quick catchup" style="width:400px">

The original recipe is in the list too, under its own name.<br>
So in this example, choosing "meeting" makes a meeting with the original template, and choosing "quick catchup" makes one with the catchup template.
<br><br>


Within each variation you can change many properties like note names, templates, prompts and many others. [The full list is here](#variations)
<br><br>

### Adding prompts to a variation
You can add prompts to variations just like recipes.

When both the original Recipe and the Variation have prompts, these two sets of prompts are merged together in a special way.
<br><br> 
Instead of discarding all the Prompts on the original Recipe, **the original prompts and the variation prompts are merged together** like so:

1) Any **Prompts with the same names will merge together** and the **Variation properties will override** the base recipe.
2) Any prompts that are new, ie don't share a name, are added to the end.
<br><br>

What this means is that Variations can modify the behaviour of Prompts just like they can modify Recipes.

For example, Here is a Task Recipe with a Variation of Task called "urgent tasks".<br>
Urgent tasks restrict the deadline prompt to the current week and add a prompt to enter the reason for the urgency.
```yaml
---
note_recipes:
  - make_a: "task"
    with_prompts:
      - called: "deadline" # this prompts for a deadline
        of_type: "natural_date"
        is_after: "yesterday"
    variations:
      - called: "normal task"
      - called: "urgent task" # this variation here
        with_prompts:
          - called: "deadline" # changes the existing prompt
            is_before: "next week" # caps the deadline
          - called: "reason for urgent" # adds a new prompt for the reason
---
```

> [!Info]
> You have just seen that Variations merge and override the recipe properties. <br>
> This merging and overriding behaviour is also used by [other features](#how-recipes-are-combined) and we will discuss them later.

# Using recipes across all of your notes

So far, every recipe has made notes **for the note that it is written in**.<br>
That works well for one note, but you will often have many notes of the same kind.

For example, say you have two Projects and each of them has a main note:
- `Projects/`
  - `Marathon/`
    - `Main Note`
  - `Remodelling/`
    - `Main Note`

Both Projects need a recipe to make a task.<br>
You could copy the recipe into both main notes, but then every change has to be made in every copy.

Instead, **one recipe can make notes for all of your Projects**:
1) You use the recipe.
2) You are asked which Project the task is for.
3) The task is made for that Project, in its folder and with its template.

And **each Project can still change the recipe for itself**, without affecting your other Projects.

This chapter covers:
- [Making notes for other notes](#making-notes-for-other-notes), so that one recipe works for many notes.
- [Common recipes](#common-recipes), to use a recipe from anywhere in your vault.
- [Importing recipes](#import-recipes-from-other-notes), to share recipes between only some of your notes.
- [Hiding and disabling recipes](#hide-or-disable-recipes), to choose where a shared recipe is available.

## Making notes for other notes

A recipe normally makes a note for the note that it is written in.<br>
To make a note **for another note**, describe that note with the `make_for` property.

For example, say you have a Project called "Marathon" that has a note called "Main Note":<br>
<img src="./assets/marathon-main-note.png" alt="The Main Note of the Marathon project" style="width:200px; height:auto;"><br>

This recipe makes a task for that note:
```yaml
---
note_recipes:
  - make_a: "task"
    make_for:
      path_name: "/Projects/Marathon"
      note_name: "Main Note"
---
```

The two lines under `make_for` describe the note:
- `path_name` says that the note is inside the folder `/Projects/Marathon`.
- `note_name` says that the note is called "Main Note".

> [!NOTE]
> Capital letters matter here, so "Main note" will not find a note called "Main Note".

You can put this recipe **in any note in your vault**.<br>
When you [use it](#making-your-first-new-note), the task is made next to "Main Note", and not next to the note that has the recipe.
<br><br>

The new note is made **as if the recipe was written in "Main Note"**.<br>
This means that every path that starts with a dot-slash `./` is [next to "Main Note"](#explaining-relative-paths).

So if you add <code>[in_folder](#change-output-folder)</code> and <code>[with_template](#add-a-template-note)</code> to the recipe like so:
```yaml
---
note_recipes:
  - make_a: "task"
    in_folder: "./Tasks"
    with_template: "./Task template"
    make_for:
      path_name: "/Projects/Marathon"
      note_name: "Main Note"
---
```

Then the task is always made in `/Projects/Marathon/Tasks` and it uses the template at `/Projects/Marathon/Task template`:<br>
<img src="./assets/marathon-new-task.png" alt="The new task inside the Tasks folder of the Marathon project" style="width:200px; height:auto;"><br>

In this recipe, `make_for` describes one specific note.<br>
The next section shows how to describe many notes, and choose one of them each time you make a note.

### Make a note for a group of notes

Now say you start a second Project called "Remodelling", and it also has a "Main Note":<br>
<img src="./assets/two-projects-with-main-notes.png" alt="Two projects that each have a Main Note" style="width:200px; height:auto;"><br>

To make tasks for either Project, the recipe only needs one change:
```yaml
---
note_recipes:
  - make_a: "task"
    in_folder: "./Tasks"
    with_template: "./Task template"
    make_for:
      path_name: "/Projects" # remove the project name to show both projects
      note_name: "Main Note"
---
```

Now the recipe fits the "Main Note" of both Projects.<br>
So when you use it, you are **shown a list of these two notes and asked to choose one**:
- Choose the "Main Note" of Marathon, and the task is made in `/Projects/Marathon/Tasks`.
- Choose the "Main Note" of Remodelling, and the task is made in `/Projects/Remodelling/Tasks`.

Each Project also uses **its own template**, because `./Task template` is the note next to the "Main Note" that you chose.

> [!TIP]
> To use the same template for all of your Projects, write its path with a slash `/` at the start, like `with_template: "/Templates/Task template"`.<br>
> A path that starts with a slash starts from the top of your vault, so it is the same note no matter which Project you choose.

This is what `make_for` saves you from:

| | What you have to do |
|-|-|
| Without `make_for` | Copy the recipe into every Project → open the Project → make the note |
| With `make_for` | Write the recipe once → choose the Project → make the note |

And when you start a third Project there is nothing to change in the recipe.<br>
As soon as the new Project has a "Main Note" inside "Projects", it is in the list.

### Choose which note to make the note for
The lines under `make_for` are **rules**.<br>
Every note in your vault is checked against them, and **a note is only listed if it passes every rule**.

These are the two rules that you have used so far:
- `path_name` checks the **path** of the note, which is all of the folders that the note is in, followed by its name.<br>
  A note passes if its path **includes** the text of the rule:
  - `"/Projects/Marathon"` is only in the path of the notes inside the "Marathon" folder.
  - `"/Projects"` is in the path of every note inside "Projects", no matter how many folders deep the note is.<br>
    This is why removing the project name showed both Projects.
- `note_name` checks only the **name** of the note.<br>
  A note passes if its name **includes** the text of the rule, so `"Main Note"` finds every note called "Main Note", and would also find a note called "Old Main Note".

Capital letters matter in both rules, and neither rule needs the whole path or the whole name.

You can use other rules too.<br>
For example, your main notes might not all have the same name, because each one is named after its Project.<br>
In that case you can add the tag `#project` to each of them and use a rule for the tag instead of the name:
```yaml
---
note_recipes:
  - make_a: "task"
    in_folder: "./Tasks"
    with_template: "./Task template"
    make_for:
      path_name: "/Projects"
      tags: "#project"
---
```

Now a note is listed if it has "Projects" in its path **and** it has the tag `#project`.

These are all of the rules that you can use:

| Rule | A note is listed if |
|-|-|
| `path_name` | its path includes this text |
| `exclude_path_name` | its path does **not** include this text |
| `note_name` | its name includes this text |
| `exclude_note_name` | its name does **not** include this text |
| `tags` | it has all of these tags |
| `exclude_tags` | it has none of these tags |

`path_name`, `note_name` and `tags` can also be written as `include_path_name`, `include_note_name` and `include_tags`.

Tags are written with their `#` and separated by commas, like `"#project, #active"`.

> [!IMPORTANT]
> Always put quotes around tags.<br>
> Without the quotes, everything after the `#` is ignored.

When you use the recipe:
- If **many notes** pass your rules, you are asked to choose one.<br>
  The notes closest to the note that you have open are at the top of the list.
- If **only one note** passes your rules, it is chosen for you and the list is not shown.<br>
  This is what happened in the [first example](#making-notes-for-other-notes), where only one note fit the description.
- If **no notes** pass your rules, you will see an error and no note is made.

> [!TIP]
> You can make a recipe choose a note for you on purpose.<br>
> For example, if only your current sprint has the tag `#current-sprint`, a recipe with `tags: "#current-sprint"` always makes its notes for your current sprint without asking.


#### Save your rules to reuse them
If several recipes need the same rules, you don't have to write the rules out in each recipe.<br>
You can save them once as a **note filter set** and then use them by name.

> [!IMPORTANT]
> Filter sets are saved in the [Filtered opener plugin](https://obsidian.md/plugins?id=filtered-opener), so it has to be installed and enabled first.

1. Open the Obsidian settings and go to the settings for the Filtered opener plugin.
2. Under **Note filter sets**, add a new set, give it a name like "Active projects" and fill in its rules.<br>
   The rules have the same names as in the table above.
3. In your recipe, put the name of the set straight after `make_for`:
```yaml
---
note_recipes:
  - make_a: "task"
    in_folder: "./Tasks"
    make_for: "Active projects"
---
```

These rules and note filter sets are used in two other places:
- A [note prompt](#note-prompt) uses them to decide which notes you can give as an answer.
- The **Note Filter set** setting of this plugin uses a note filter set to decide which notes are [listed by the command](#filter-the-list-of-notes-shown) <code>Create note with recipe from a note</code>.

The Filtered opener plugin also has **folder filter sets**, which are saved rules that list folders instead of notes.<br>
You make them in the same settings, under **Folder filter sets**. Their rules check the name and the path of a folder, and how many folders deep to look.

A [folder prompt](#folder-prompt) uses a folder filter set by name to decide which folders you can give as an answer:
```yaml
---
note_recipes:
  - make_a: "task"
    with_prompts:
      - called: "area"
        of_type: "folder"
        filter_set_name: "Areas"
---
```

`make_for` always chooses a note, so it can only use a note filter set.



### Change a recipe for a single note
One recipe can now make tasks for all of your Projects.<br>
But your Projects are not all the same, so **each note can change the recipe for itself**.

To do this, give the note a recipe **with the same name**, and only write the parts that should be different.

For example, here is the "task" recipe that makes tasks for **all of your Projects**:
```yaml
---
note_recipes:
  - make_a: "task"
    in_folder: "./Tasks"
    with_name: "{{task name}}"
    with_prompts:
      - called: "task name"
    make_for:
      path_name: "/Projects"
      tags: "#project"
---
```

And here is a recipe at the start of the "Main Note" of Marathon:
```yaml
---
note_recipes:
  - make_a: "task" # the same name
    with_name: "Run - {{task name}}" # changes the name to add a prefix
    with_prompts:
      - called: "distance" # adds a new prompt
---
```

When you use the "task" recipe and choose Marathon, the two recipes are combined and **the note that you chose wins**:
- `with_name` is in both recipes, so the one from Marathon is used and the task is called "Run - " followed by the task name.
- "distance" is a new prompt, so it is asked after "task name".
- `in_folder` is not in the Marathon recipe, so the task is still made in `./Tasks`.

When you choose Remodelling nothing is changed, because its "Main Note" does not have a recipe called "task".
<br><br>

This is why the property is called `make_for` and not "make next to".<br>
The new note is not just put next to the note that you choose, **the note that you choose also decides how the new note is made**.

The two recipes are combined in the same way as [a recipe and its variation](#adding-prompts-to-a-variation).<br>
If the recipe also has [variations](#add-variations), the variation that you choose is combined last, so it wins over both recipes.

> [!NOTE]
> In both recipes, a path that starts with a dot-slash `./` is next to **the note that you chose**.<br>
> It does not matter which of the two recipes the path is written in.

Choosing a note with `make_for` is not the only time that recipes are combined.<br>
The full rule is in the reference, under [how recipes are combined](#how-recipes-are-combined).





## Common recipes
A recipe with [`make_for`](#making-notes-for-other-notes) can make notes for any of your notes, but to use it you still have to open the note that it is written in.

To avoid this, you can pick one note to be your **common recipes note**.<br>
Every recipe in that note becomes a **common recipe** that you can use from anywhere in your vault.

1) Make a note, for example "Common recipes", and put your recipes at the start of it:
    ```yaml
    ---
    note_recipes:
      - make_a: "meeting"
        in_folder: "./Meetings"
        make_for:
          path_name: "/Projects"
          tags: "#project"
      - make_a: "person"
        in_folder: "./People"
    ---
    ```
2) Open the Obsidian settings and go to the settings for this plugin.
3) Enter the path to your note in the **Common recipes note path** setting, for example `/Common recipes`.

Now wherever you are in your vault, you can use the command <code>Create note with <strong>common recipe</strong></code> and choose one of these recipes:
- "meeting" asks you to choose a Project, and makes the note in the "Meetings" folder of that Project.
- "person" does not have `make_for`, so it always makes the note in `/People`.<br>
  This is because a common recipe does not belong to any note, so its dot-slash `./` is the top of your vault.

Common recipes are also added to the list of recipes that you see when you use <code>Create note with recipe from <strong>active note</strong></code>.<br>
If the active note has a recipe with the same name as a common recipe, the two are [combined](#how-recipes-are-combined) and the one in the active note wins.

### A command for each common recipe
Every common recipe also gets a command of its own, named after the recipe.<br>
For the two recipes above, these are:
- <code>Create <strong>meeting</strong></code>
- <code>Create <strong>person</strong></code>

These commands don't ask you to choose a recipe first.<br>
And because each one is a command, you can [give it a hotkey](#hotkeys-for-recipes).

When you add a new recipe to your common recipes note, its command is not in the command palette yet.<br>
To make it appear, use the command <code>Reload common recipes</code>.



## Import recipes from other notes
Common recipes are in every note. Sometimes that is too much, and you want a recipe in only some of your notes.

For example, say only your client notes need the recipes "invoice" and "call".<br>
You can keep those two recipes in one note, and have each client note **import** them.

First make a note called "Client recipes" that holds the recipes:
```yaml
---
note_recipes:
  - make_a: "invoice"
    in_folder: "./invoices"
  - make_a: "call"
    in_folder: "./calls"
---
```

Then add `note_recipes_import_from` to the start of each client note, with the path to the "Client recipes" note:
```yaml
---
note_recipes_import_from: "/Clients/Client recipes"
---
```

Now when you use <code>Create note with recipe from active note</code> in a client note, "invoice" and "call" are in the list.<br>
They work **as if they were written in the client note**, so `./invoices` is the "invoices" folder next to that client note.

To import from more than one note, write the paths as a list:
```yaml
---
note_recipes_import_from:
  - "/Clients/Client recipes"
  - "/Projects/Project recipes"
---
```

If a recipe with the same name is in more than one of these notes, they are [combined](#how-recipes-are-combined).<br>
A note later in the list wins over a note earlier in the list, and the note that is doing the importing wins over all of them.

An imported recipe does not have to be a whole recipe.<br>
It can also be a **change to a recipe that already exists**, written in the same way as [a change for a single note](#change-a-recipe-for-a-single-note).

For example, say "task" is a [common recipe](#common-recipes), and in your client notes it should also ask for a contact.<br>
You don't have to write this change in every client note. Write it once in the "Client recipes" note:
```yaml
---
note_recipes:
  - make_a: "task"
    with_prompts:
      - called: "contact"
---
```

Now every note that imports "Client recipes" has the "task" recipe with the extra prompt, and the rest of your notes have the recipe as it was.

This also works when a note is chosen with [`make_for`](#making-notes-for-other-notes).<br>
If the note that you choose imports "Client recipes", the task is made with the "contact" prompt.



## Hide or disable recipes
When recipes are shared between notes, you will sometimes want one to be there in some notes and not in others.<br>
There are two properties for this, `hidden` and `disabled`, and you can add them to recipes, variations and prompts.

### Hiding elements
Adding `hidden: true` to a recipe keeps it out of the list that you choose from.<br>
The recipe is still there, and **another note can un-hide it**.

For example, say you have a common "invoice" recipe that is only useful in your client notes.<br>
First hide it in your common recipes note:
```yaml
---
note_recipes:
  - make_a: "invoice"
    in_folder: "./invoices"
    hidden: true
---
```

Then un-hide it in each client note, with a recipe that has the same name:
```yaml
---
note_recipes:
  - make_a: "invoice"
    hidden: false
---
```

Now "invoice" is only in the list when you use <code>Create note with recipe from active note</code> in a client note.<br>
This works because the two recipes are [combined](#how-recipes-are-combined) and the client note wins.

You can hide variations and prompts in the same way:
- A hidden variation is left out of the list of variations.
- A hidden prompt is not asked.

### Disabling elements
Adding `disabled: true` switches something off completely.<br>
A disabled recipe, variation or prompt is treated **as if it was not written at all**.
```yaml
---
note_recipes:
  - make_a: "invoice"
    in_folder: "./invoices"
    disabled: true
---
```

This is useful when you want to stop using something for a while without deleting it.

Unlike a hidden recipe, a disabled recipe is never [combined](#how-recipes-are-combined) with a recipe from another note.<br>
So another note cannot switch it back on, and it cannot change a recipe in another note.





# Making notes faster


## Hotkeys for recipes
Every way of making a note is a command, and every command can have a hotkey.

1) Open the Obsidian settings and go to **Hotkeys**.
2) Search for "Contextual note templating" to see the commands of this plugin.
3) Click the plus button next to a command and press the keys that you want to use.

The hotkey that saves the most time is one that makes one kind of note, like a task.<br>
For this the recipe has to be a [common recipe](#common-recipes), because only common recipes [get a command of their own](#a-command-for-each-common-recipe).

For example, if "task" is a common recipe, you can give <code>Create <strong>task</strong></code> a hotkey and then start a task from any note with one press.

### List of available commands to create notes

| Command | What it does |
|-|-|
| <code>Create note with recipe from <strong>active note</strong></code> | Asks you to choose a recipe from the note that you have open, or one of your common recipes. |
| <code>Create note with recipe from <strong>a note</strong></code> | Asks you to choose a note first, and then does the same as the command above for that note.<br>You can [filter the list of notes](#filter-the-list-of-notes-shown). |
| <code>Create note with <strong>common recipe</strong></code> | Asks you to choose one of your [common recipes](#common-recipes). |
| <code>Create <strong>{{recipe name}}</strong></code> | Uses one common recipe without asking which.<br>Every common recipe [has a command like this](#a-command-for-each-common-recipe), so a common recipe called "task" has the command <code>Create task</code>. |
| <code>Reload common recipes</code> | Reads your common recipes note again, so that a new common recipe gets its command straight away. |

When there is only one recipe to choose from, it is used without asking.


## Use selected text to populate prompts
When creating a note, you can use text from your notes to auto-populate prompts.<br>
You can write out the answers to all your prompts separated by commas

First select the text and then use any of the [available commands](#list-of-available-commands-to-create-notes) to create a note.<br><br>
The text that is selected will first be split up using the delimiters defined in the plugin settings.<br>
Then the split pieces of text will be assigned to your prompts **in the order in which they appear in the recipe**.

Prompts that receive a valid value ([see prompt validation](#prompt-validation)) from the selected text will not be shown.

This behaviour is enabled by default and can be disabled by adding `uses_selection: false` to your prompt.

When [importing recipes](#import-recipes-from-other-notes), the imported prompts will be shown after the prompts in the importing note.


### Replace selected text
After creating a note from a recipe, the selected text will be replaced with the value of the `replaces_selection_with` property.

By default the selected text is replaced with a link to the new note.

> [!NOTE]
> You can use the value of this property like the value of any other prompt.
> See [using prompt values](#using-what-you-enter-into-the-prompt)

## Create multiple notes at a time
To create multiple notes at the same time, use [multiple cursors](https://help.obsidian.md/Editing+and+formatting/Multiple+cursors) to select multiple lines of text,<br>
each selection will be used to create a note the same as when [using selected text to populate prompts](#use-selected-text-to-populate-prompts).


## Open the note after making it
By default, every new note is opened in a new tab as soon as it is made.

To change this, go to the plugin settings and change the **Open newly created notes** setting to change where the new note opens:
- in the active window,
- a new tab,
- a new split
- or a new window.
<br><br>

When you [create multiple notes at a time](#create-multiple-notes-at-a-time), all of them are opened but you are kept in the note that you started in.<br>
You can disable this by turning off **Open new notes when creating multiple notes?**.


## Filter the list of notes shown
In a recipe, [`make_for`](#choose-which-note-to-make-the-note-for) uses rules to decide which notes you are asked to choose from.<br>
The same rules can shorten the list of the command <code>Create note with recipe from <strong>a note</strong></code>.

This command asks you to choose a note, and then uses the recipes of that note.<br>
At first it lists every note in your vault, which is a long list when only a few of your notes have recipes.

To make the list shorter:
1) Open the Obsidian settings and go to the settings for this plugin.
2) Change the **Note Filter set** setting from "All notes" to one of your note filter sets, or choose "Add a filter set" to make a new one.
3) The rules of that set are then shown under the setting, where you can edit them.

A note filter set is a [saved set of rules](#save-your-rules-to-reuse-them), for example "the path includes `/Projects`" and "has the tag `#project`".<br>
It comes from the [Filtered opener plugin](https://obsidian.md/plugins?id=filtered-opener), which has to be installed to use this command.

> [!NOTE]
> This setting only changes the list of this one command.<br>
> It does not change which notes a recipe with `make_for` lists.



# Examples

## My workflow
The video at the top of this page shows the workflow that I use for my projects at work.<br>
This section has the notes from the video as text, so that you can copy them.

> [!IMPORTANT]
> This example needs two other plugins to be installed:
> - [Filtered opener](https://obsidian.md/plugins?id=filtered-opener), to choose which project a note is for.
> - [Natural language dates](https://obsidian.md/plugins?id=nldates-obsidian), to type in dates like "next friday".

### The vault
Each project is a folder inside "Projects" with a main note that has the tag `#project`.

- `Common recipes`
- `Templates/`
  - `Project template`
  - `Task template`
  - `Ticket template`
- `Projects/`
  - `Mobile app/`
    - `🏗️ Mobile app`
    - `Task template`
  - `Website redesign/`
    - `🏗️ Website redesign`

### The common recipes note
The note "Common recipes" is my [common recipes note](#common-recipes). It has one Recipe to make a task and one to make a project:
```yaml
---
note_recipes:
  - make_a: "task"
    with_name: "{{task name}}"
    in_folder: "./Tasks"
    with_template: "/Templates/Task template"
    make_for:
      path_name: "/Projects"
      tags: "#project"
    with_prompts:
      - called: "task name"
      - called: "deadline"
        of_type: "natural_date"
    variations:
      - called: "ticket"
        with_template: "/Templates/Ticket template"
        with_prompts:
          - called: "ticket number"
            of_type: "number"

  - make_a: "project"
    with_name: "🏗️ {{project name}}"
    in_folder: "/Projects/{{project name}}"
    with_template: "/Templates/Project template"
    with_prompts:
      - called: "project name"
      - called: "prefix"
---
```

This is what each part of the "task" Recipe is for:
- **`make_for`** makes the Recipe [ask which project the note is for](#make-a-note-for-a-group-of-notes).<br>
  A note is in the list if it is inside "Projects" and it has the tag `#project`, so only the main note of each project is listed.
- **`in_folder`** starts with a dot-slash `./`, so the note goes into the "Tasks" folder of the project that I choose.
- **`with_template`** starts with a slash `/`, so all of my projects share the templates in the "Templates" folder.
- **The prompts** ask for a name and a date. The date is a [natural date](#natural-date-prompt), so I can type "tomorrow" or "next friday".
- **The "ticket" variation** is a [variation](#add-variations) of a task. It uses a different template and asks for one more thing, the ticket number.

The "project" Recipe does not have `make_for`, because a new project is not made for another note.<br>
The answer to "project name" is used in `in_folder`, so every project gets a folder of its own.

Every common recipe [has a command of its own](#a-command-for-each-common-recipe). I gave <code>Create <strong>task</strong></code> the hotkey `Alt + T` in the Obsidian settings under **Hotkeys**.

### The templates
The templates use the answers to the prompts. This is "Task template":
```
Deadline: {{deadline}}

- [ ] {{task name}}
```

"Ticket template" is the same, with the ticket number added:
```
Ticket number: {{ticket number}}
Deadline: {{deadline}}

- [ ] {{task name}}
```

"Project template" has a Recipe of its own in it:
```yaml
---
tags: project
note_recipes:
  - make_a: "task"
    with_name: "{{prefix}} {{task name}}"
---
# {{project name}}
- [ ] First task, now
```

When a project is made, the answers to "project name" and "prefix" are put into the template.<br>
`{{task name}}` is left as it is, because the "project" Recipe does not have a prompt with that name.

So a new project is ready straight away:
- It is inside "Projects" and it has the tag `#project`, so **it is in the list** the next time I make a task.
- It already [changes the "task" Recipe for itself](#change-a-recipe-for-a-single-note), so its tasks start with its prefix.

> [!NOTE]
> "Project template" also has the tag `#project`, but it is never in the list of projects.<br>
> This is because the "task" Recipe also has the rule `path_name: "/Projects"`, and the template is inside "Templates".

### A project that changes the Recipe
The main note of Mobile app [changes the "task" Recipe for itself](#change-a-recipe-for-a-single-note):
```yaml
---
tags: project
note_recipes:
  - make_a: "task"
    with_name: "APP {{task name}}"
    with_template: "./Task template"
    with_prompts:
      - called: "platform"
---
```

- The names of its tasks start with "APP".
- Its tasks are made from `/Projects/Mobile app/Task template`, because the dot-slash `./` is next to the note that I chose.
- It asks one more question, the platform.

Everything else stays the same, so its tasks still go into "Tasks" and still ask for a name and a deadline.

This is the "Task template" in the folder of Mobile app:
```
Deadline: {{deadline}}
Platform: {{platform}}

- [ ] {{task name}}
- [ ] Test on a phone
    - [ ] Android
    - [ ] iOS
```

### Tasks from selected text
In my meeting notes I write down what needs to be done, with a deadline after a comma:
```
- Write the homepage copy, monday
- Pick a colour palette, tomorrow
- Test the contact form, friday
```

I select the text of all three lines with [multiple cursors](https://help.obsidian.md/Editing+and+formatting/Multiple+cursors) and press my hotkey.<br>
I am asked for the project and for "task" or "ticket" **once**, and then three tasks are made without any other questions:
- [Each selection makes its own task](#create-multiple-notes-at-a-time).
- [The selected text answers the prompts](#use-selected-text-to-populate-prompts). It is split at the comma, so the first piece is the "task name" and the second piece is the "deadline".
- [Each selection is replaced with a link](#replace-selected-text) to its new task.

## My full common recipes note
This is the common recipes note from my own vault, to copy from.

- "task" and "meeting" are made for my active Projects.<br>
  They use a [saved note filter set](#save-your-rules-to-reuse-them) called "Active Project".
- "project" asks for a folder to put the new Project in, with a [folder prompt](#folder-prompt).
- "feedback request" asks for a person, with a [note prompt](#note-prompt).

```yaml
---
note_recipes:
  - make_a: task
    with_name: "{{New Note Name}}"
    with_template: "🗃 resources/⚙ system config/templates/project task template"
    make_for: "Active Project"
    with_prompts:
      - called: New Note Name
      - called: Deadline
        of_type: natural_date
    variations:
      - called: ticket
        with_template: "🗃 resources/⚙ system config/templates/task template ticket"
        with_prompts:
          - called: ticket_number
            of_type: number
            is_over: 0

  - make_a: meeting
    with_name: "{{Meeting Date}} {{New Note Name}}"
    in_folder: "./🤝 Meetings"
    make_for: "Active Project"
    with_template: "🗃 resources/⚙ system config/templates/meeting template"
    with_prompts:
      - called: New Note Name
      - called: Meeting Date
        of_type: natural_date
      - called: meeting_time
        is_required: false

  - make_a: project
    with_name: "🏗️ {{New Project Name}}"
    in_folder: "./{{Output Folder}}/{{New Project Name}}"
    with_template: "🗃 resources/⚙ system config/templates/project template"
    with_prompts:
      - called: New Project Name
      - called: Output Folder
        of_type: folder
        at_depth: 2
        includes_roots: false
        filter_set_name: Project Categories


  - make_a: person
    with_name: "{{Full Name}}"
    in_folder: "🗃 resources/👨‍👨‍👦‍👦 people"
    with_template: "🗃 resources/⚙ system config/templates/person template"
    with_prompts:
      - called: Full Name

  - make_a: feedback request
    with_name: "{{For Who}} - FR{{When}}"
    in_folder: "./🤔 Feedback Requests"
    with_template: "🗃 resources/⚙ system config/templates/feedback request template"
    with_prompts:
      - called: For Who
        of_type: note
        note_output_format: name
        filter_set_name: Person
      - called: When
        of_type: natural_date

  - make_a: template
    with_name: "{{New Template Name}}"
    in_folder: "./templates"
    with_prompts:
      - called: New Template Name
    variations:
      - called: include an existing template
        with_template: "🗃 resources/⚙ system config/templates/extend template template"
        with_prompts:
          - called: Base Template Path
            of_type: note
            include_path_name: "🗃 resources/⚙ system config/templates"
---
```

# Troubleshooting

### "No recipes found"
The plugin could not read any recipes from the note.
- Check that `note_recipes` is at the very start of the note, between two lines of `---`.
- Check that the lines are indented with spaces, in the same way as the examples.

### "All recipes are hidden"
Every recipe that was found has `hidden: true`.<br>
[Un-hide](#hiding-elements) a recipe in the note that you are in.

### "...is missing required properties"
A recipe does not have `make_a`, or a variation or a prompt does not have `called`.<br>
Add the property that the message names.

### "Found outdated properties"
A recipe uses one of four old names for the path of the new note: `output_pathname`, `output_pathname_template`, `outputs_to_pathname` or `outputs_to_templated_pathname`.<br>
These are no longer read. Use [`with_name`](#change-note-name) for the name of the note and [`in_folder`](#change-output-folder) for its folder.<br>
Other names from older versions still work.

### A property does nothing
A property that the plugin cannot use is skipped without an error.<br>
Open the developer console (**⌘ + Option + I** or **Control + Shift + I**) to see why. It shows one of these:
- **"Unrecognized ... properties"**: the name is misspelled. The message lists the names that you can use.
- **"... should be a number"**, or text, or true or false: the value is the wrong kind, such as text where a number belongs.
- **"... more than once"**: the property is written twice under two of its names, such as `type` and `of_type`. The last one that has a value is used.

### The recipes are on one line and cannot be edited
Obsidian is showing them in its Properties view.<br>
[Switch the properties to source mode](https://help.obsidian.md/Editing+and+formatting/Properties#Display+modes).

### "Please configure the note containing common recipes"
The **Common recipes note path** setting is empty, or there is no note at that path.<br>
Enter the path to your [common recipes note](#common-recipes) in the plugin settings.

### A new common recipe does not have a command
The commands are made when your common recipes note is read.<br>
Use the command <code>Reload common recipes</code>.

### "This recipe no longer exists in the common recipes note"
The command belongs to a common recipe that was renamed or removed.<br>
Use the command with the new name. The old command is gone the next time Obsidian starts.

### "The Filtered Opener plugin is not installed"
These all need the Filtered opener plugin:
- [`make_for`](#making-notes-for-other-notes)
- [note prompts](#note-prompt) and [folder prompts](#folder-prompt)
- the command <code>Create note with recipe from a note</code>

Click the message to install it.

### "Natural Language dates is required"
A [natural date prompt](#natural-date-prompt) needs the [Natural language dates](https://obsidian.md/plugins?id=nldates-obsidian) plugin.<br>
Install it and try again.

### "Invalid selection"
The [selected text](#use-selected-text-to-populate-prompts) was not a valid answer for a prompt.<br>
The prompt is shown instead, so type the answer into it.

### "Circular import"
Two notes [import recipes](#import-recipes-from-other-notes) from each other.<br>
Remove one of the two imports.

### A rule for `tags` finds no notes
The tags are not in quotes, so everything after the `#` is ignored.<br>
Put quotes around the tags, like `tags: "#project"`.

<br>

If you have any questions, please feel free to [ask for help here](https://github.com/Balibaloo/obsidian-contextual-note-templating/discussions/7). No questions are too simple :)


# Properties reference
This section is a complete list of all the properties that can be used in the different elements.
[A concise schema file](./recipeSchema.yaml) is also available.

- [Recipes](#recipes)
- [Variations](#variations)
- [Prompts](#prompts)
  - [Using the prompt value in recipe properties](#using-the-prompt-value-in-recipe-properties)
  - [Using the prompt value in a subsequent prompt](#using-the-prompt-value-in-a-subsequent-prompt)
  - [Customizing prompts](#customizing-prompts)
  - [Additional values you can use](#additional-values-you-can-use)
  - [Prompt validation](#prompt-validation)
  - [Optional prompts](#optional-prompts)
  - [Prompt types](#prompt-types)
    - [Text prompt](#text-prompt)
    - [Multiline text prompt](#multiline-text-prompt)
    - [Number prompt](#number-prompt)
    - [Natural date prompt](#natural-date-prompt)
    - [Note prompt](#note-prompt)
    - [Folder prompt](#folder-prompt)
    - [Dropdown prompt](#dropdown-prompt)
    - [Yes no prompt](#yes-no-prompt)
    - [Multi select prompt](#multi-select-prompt)
- [How recipes are combined](#how-recipes-are-combined)

Each property is listed here under one name, but the plugin accepts more:
- Capital letters, spaces and hyphens are fine: `With-Name` is read as `with_name`.
- Many properties have a shorter form, such as `type` for `of_type` or `folder` for `in_folder`.
- Names from older versions of the plugin still work, apart from [four old names for the path of the note](#found-outdated-properties).

[The schema file](./recipeSchema.yaml) lists every accepted name. In it, `a|b` means either name, and brackets mark a part that can be left out: `(of_)type` is `of_type` or `type`.

These two properties go at the start of a note, between the lines of `---`:

| Property name | Description |
|-|-|
| `note_recipes` | A list of [recipes](#recipes). |
| `note_recipes_import_from` | The path to a note to import recipes from, or a list of paths.<br>See [importing recipes](#import-recipes-from-other-notes) |



## Recipes
Recipes hold all the configuration of how to make a note.

[Introduction to recipes](#your-first-recipe)

| Property name | Required | Default | Description |
|-|-|-|-|
| `make_a` | Yes | | The name of the recipe. |
| `with_name` | | "{{recipe_name}}" | The name of the new note.<br>Defaults to the name of the recipe.<br>See [changing output note name](#change-note-name) |
| `in_folder` |  | "./" | The output folder of the new note.<br>By default is the folder of the current note.<br> See [changing output folder](#change-output-folder) |
| `replaces_selection_with` | | "\[\[{{with_name}}]]" | The text that replaces the selection when [using selected text to populate prompts](#use-selected-text-to-populate-prompts).<br>By default is a link to the new note |
| `with_template` | | | The path to the template note.<br>See [adding a template note](#add-a-template-note) |
| `make_for` | | The note that holds the recipe | The note that the new note is made for.<br>See [making a note for a different note](#making-notes-for-other-notes) |
| `variations` | | | A list of [variations](#variations) |
| `with_prompts` | | | A list of [prompts](#prompts) |
| `hidden`         |          | false   | Hides the recipe.<br>See [hiding elements](#hiding-elements) |
| `disabled`       |          | false   | Disables the recipe.<br>See [disabling elements](#disabling-elements) |




## Variations

[Introduction to variations](#add-variations)

Variations have properties that can override recipe properties when the variation is used, eg `with_name`

| Property name | Required | Default | Description |
|-|-|-|-|
| `called` | Yes | | The name of the variation |
| `with_template` | | | The path to the template |
| `with_name` | | "{{recipe_name}}" | The name of the new note.<br>Defaults to the name of the recipe.<br>See [changing output note name](#change-note-name) |
| `in_folder` |  | "./" | The output folder of the new note.<br>By default is the folder of the current note.<br> See [changing output folder](#change-output-folder) |
| `replaces_selection_with` | | "\[\[{{with_name}}]]" | The text that replaces the selection when [using selected text to populate prompts](#use-selected-text-to-populate-prompts).<br>By default is a link to the new note |
| `hidden`         |          | false   | Hides the variation.<br>See [hiding elements](#hiding-elements) |
| `disabled`       |          | false   | Disables the variation.<br>See [disabling elements](#disabling-elements) |
| `with_prompts` | | | A list of [prompts](#prompts). Like recipes, they are [combined](#how-recipes-are-combined) so that prompts with the same name are merged (the variation overrides) and new prompts are put at the end of the list. |


## Prompts
[Introduction to prompts](#add-a-prompt)

- [Using the prompt value in recipe properties](#using-the-prompt-value-in-recipe-properties)
- [Using the prompt value in a subsequent prompt](#using-the-prompt-value-in-a-subsequent-prompt)
- [Customizing prompts](#customizing-prompts)
- [Additional values you can use](#additional-values-you-can-use)
- [Prompt validation](#prompt-validation)
- [Optional prompts](#optional-prompts)
- [Prompt types](#prompt-types)
  - [Text prompt](#text-prompt)
  - [Multiline text prompt](#multiline-text-prompt)
  - [Number prompt](#number-prompt)
  - [Natural date prompt](#natural-date-prompt)
  - [Note prompt](#note-prompt)
  - [Folder prompt](#folder-prompt)
  - [Dropdown prompt](#dropdown-prompt)
  - [Yes no prompt](#yes-no-prompt)
  - [Multi select prompt](#multi-select-prompt)

| Property name    | Required | Default | Description |
|------------------|----------|---------|------------|
| `called`         | Yes      |         | The name of the prompt.<br> See [using the prompt value](#using-what-you-enter-into-the-prompt)|
| `of_type`        |          | "text"   | One of [prompt types](#prompt-types)|
| `is_required`    |          | true    | See [optional prompts](#optional-prompts) |
| `that_prompts`   |          | "{{current_prompt_name}} for {{recipe_name}}" | The main text of the prompt.<br>By default is the prompt name with a capital first letter, followed by the recipe name, eg "Deadline for task".<br>See [Customising prompts](#customizing-prompts)|
| `described_as`   |          | "Please enter the {{current_prompt_name}}" | See [Customising prompts](#customizing-prompts)|
| `is_initially`   |          |         | The value that will be in the input by default |
| `hinted_as`      |          |         | See [Customising prompts](#customizing-prompts)|
| `uses_selection` |          | true    | See [Using selected text to populate prompts](#use-selected-text-to-populate-prompts) |
| `hidden`         |          | false   | See [Hiding elements](#hiding-elements) |
| `disabled`       |          | false   | See [Disabling elements](#disabling-elements) |


#### Using the prompt value in recipe properties
The general rule is that you can use prompt values in any recipe property.<br>

Eg, [in note name](#add-a-prompt) and in [template contents](#use-prompt-values-in-templates).


For example, the note name can include the recipe name:
```yaml
with_name: "{{recipe_name}} - {{my_description}}"
```

Here `my_description` is a prompt, and `recipe_name` is one of the [additional values you can use](#additional-values-you-can-use).

A prompt can also choose the template:
```yaml
with_template: "/Templates/{{kind}} template"
with_prompts:
  - called: kind
    of_type: dropdown
    with_options: "task, ticket"
```
If the value leaves `with_template` empty, the note is made without a template.

#### Using the prompt value in a subsequent prompt
After answering a prompt, it will be available to use in subsequent prompts.

In the example below, the first prompt collects the project name which is then used in the description when prompting for the task name.

For example:
```yaml
with_prompts:
  - called: project_name
  - called: task_name
    that_prompts: "Name of the task for {{project_name}}"
```
The description of the prompt for `task_name` will include the value entered for `project_name`.


#### Customizing prompts
Prompts can be customized with additional properties.
These properties also support [using prompt values](#using-the-prompt-value-in-a-subsequent-prompt)

| Property name | Required | Default | Description |
|-|-|-|-|
| `that_prompts`   |          | "{{current_prompt_name}} for {{recipe_name}}" | The main title of the prompt.<br>By default is the prompt name with a capital first letter, followed by the recipe name, eg "Deadline for task".|
| `described_as`   |          | "Please enter the {{current_prompt_name}}" | The description before the input|
| `is_initially`   |          |         | The value that will be in the input by default |
| `hinted_as`      |          |         | The placeholder value that is in the input before anything is entered|


### Additional values you can use
In addition to the prompts you define, you also can use these values as if they were prompt values. 
- recipe_name (is the same as the recipe `make_a`)
- [with_name](#change-note-name)
- [in_folder](#change-output-folder)
- [replaces_selection_with](#replace-selected-text)
- current_prompt_name (only available in prompt properties)

These values are also used as the defaults of some properties.

So for example,
if you don't provide a note name, it will be set to the recipe name<br>
and by default, if you select text, it is replaced with a link to the note.

And this is how that works:
```yaml
with_name: "{{recipe_name}}"
in_folder: "./"
replaces_selection_with: "[[{{with_name}}]]"
```

### Prompt validation
Prompts check the values that you enter.

If you enter a value that is not valid, you see an error message and the prompt stays open so that you can change the value.<br>
Each [type of prompt](#prompt-types) has its own rules. For example, a number prompt can have a lowest and a highest value.

Text that you [select](#use-selected-text-to-populate-prompts) is checked in the same way.<br>
If it is not valid, the prompt is shown so that you can type in a value.

### Optional prompts
By default every prompt needs an answer.<br>
If you close a prompt without answering it, by pressing Escape or clicking Cancel, you see an error and the note is not made.

To make a prompt optional, add `is_required: false` to it:
```yaml
---
with_prompts:
  - called: "ticket number"
    of_type: "number"
    is_required: false
---
```

Now you can close the prompt to skip it, and the note is still made.

Optional means that a prompt can be skipped. It does not mean that anything is accepted, so a value that you do enter still has to be valid.



### Prompt types

This section is a list of all the types of prompt available.

To choose the type of prompt you want to use, add the `of_type` property to your prompt like so:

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

#### Multiline text prompt
A text prompt with room for more than one line.

Press Enter to start a new line.<br>
Press Ctrl+Enter (Cmd+Enter on a Mac) or click Ok to finish.

This prompt type is called `text_multiline`

| Property name | Required | Default | Description |
| ---- | ---- | ---- | ---- |
| `matches_regex`| | |A regular expression used to validate the text

Example:
```yaml
---
with_prompts:
  - called: summary
    of_type: text_multiline
---
```

With [selected text](#use-selected-text-to-populate-prompts), this prompt gets one piece of the selection like any other prompt.<br>
Line breaks in that piece are kept.

The name of a note cannot have more than one line.<br>
If you use this prompt in `with_name` and enter several lines, you see an error and the note is not made.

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
A natural date from the [natural language dates](https://obsidian.md/plugins?id=nldates-obsidian) plugin.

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
    format: "YYYY-MM-DD"
    is_after: yesterday # today or later
    is_before: next year
---
```

#### Note prompt
Gets a note from a list of notes.
This prompt uses the [Filtered opener plugin](https://obsidian.md/plugins?id=filtered-opener) to display a list of notes to choose from.
The selected note can be output as the path to the note or just its name.

This prompt type is called `note`.

By default all notes will be shown.
You can filter down the list by specifying a `filter_set_name` from the Filtered Opener plugin settings or by specifying the individual properties of a filter set.
If both the `filter_set_name` and other properties are defined, the properties will override the properties in the filter set.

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
This prompt uses the [Filtered opener plugin](https://obsidian.md/plugins?id=filtered-opener) to display a list of folders to choose from.
The selected folder can be output as the path to the folder or just its name.

This prompt type is called `folder`.

By default all folders will be shown.
You can filter down the list by specifying a `filter_set_name` from the Filtered Opener plugin settings or by specifying the individual properties of a filter set.
If both the `filter_set_name` and other properties are defined, the properties will override the properties in the filter set.

If this overriding behaviour is active, the `filter_set_name` will include a "+" character to show that some of its properties have been overridden.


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

#### Dropdown prompt
A list of options to choose one from.

Use the Up and Down keys to move through the options and press Enter to choose.<br>
You can also type the first letter of an option to go to it, or click an option to choose it.

The first option is highlighted when the prompt opens. Use `is_initially` to start on another option.

This prompt type is called `dropdown`.

| Property name | Required | Default | Description |
| ---- | ---- | ---- | ---- |
| `with_options` | Yes | | The options, as text or as a list |
| `options_delimiter` | | "," | The text that separates the options. It splits the options text and every item of the list |

Example:
```yaml
---
with_prompts:
  - called: priority
    of_type: dropdown
    with_options: "low, medium, high"
    is_initially: medium
---
```

The options can also be written as a list. These two prompts have the same three options:
```yaml
---
with_prompts:
  - called: priority
    of_type: dropdown
    with_options:
      - low
      - medium
      - high
  - called: priority
    of_type: dropdown
    with_options:
      - low | medium
      - high
    options_delimiter: "|"
---
```

Spaces around an option are removed.

The options can use the values of earlier prompts. A value is split by the delimiter too, so one value can add several options:
```yaml
---
with_prompts:
  - called: more
    of_type: yes_no
    yes_value: "four, five"
    no_value: ""
  - called: number
    of_type: dropdown
    with_options: [ one, two, three, "{{more}}" ]
---
```

[Selected text](#use-selected-text-to-populate-prompts) has to be one of the options. Capital letters do not matter.

#### Yes no prompt
A question that is answered with yes or no.

Press Y or N to answer straight away.<br>
You can also use the Left and Right keys and press Enter, or click an answer.

Yes is highlighted when the prompt opens. Use `is_initially: no` to start on No.

This prompt type is called `yes_no`.

| Property name | Required | Default | Description |
| ---- | ---- | ---- | ---- |
| `yes_value` | | "yes" | The value of the prompt when the answer is yes |
| `no_value` | | "no" | The value of the prompt when the answer is no |
| `yes_label` | | "Yes" | The text of the yes answer in the prompt |
| `no_label` | | "No" | The text of the no answer in the prompt |

Example:
```yaml
---
with_prompts:
  - called: urgent
    of_type: yes_no
    that_prompts: "Is this urgent?"
    yes_value: "true"
    no_value: "false"
    yes_label: "Do it today"
    no_label: "It can wait"
---
```

Y and N still answer when you change the labels.

[Selected text](#use-selected-text-to-populate-prompts) can be yes, y, true, no, n, false or one of the labels.

#### Multi select prompt
A list of options to choose one or more from.

Use the Up and Down keys to move through the options and press Enter or Space to tick or untick an option.<br>
You can also click an option to tick it.<br>
Press Ctrl+A (Cmd+A on a Mac) to tick every option, or to untick them when all of them are ticked.<br>
Press Ctrl+Enter (Cmd+Enter on a Mac) or click Ok when you are done.

To have options ticked when the prompt opens, write them in `is_initially`, separated in the same way as the options.

This prompt type is called `multi_select`.

| Property name | Required | Default | Description |
| ---- | ---- | ---- | ---- |
| `with_options` | Yes | | The options, as text or as a list, see the [dropdown prompt](#dropdown-prompt) |
| `options_delimiter` | | "," | The text that separates the options. It splits the options text and every item of the list |
| `multi_select_output_layout` | | "commas" | How the chosen options are laid out, see below |
| `multi_select_output_as_links` | | false | When `true` every chosen option is written as a link: `[[home]]`.<br>An option that is already a link is left as it is. |

| Output layout | Result |
| ---- | ---- |
| `commas` | `home, work` |
| `bullet_list` | A list with one option per line, each starting with `- ` |

The options are written in the order they have in the recipe.

Example:
```yaml
---
with_prompts:
  - called: areas
    of_type: multi_select
    with_options: [ home, work, health ]
    is_initially: "home, work"
    multi_select_output_layout: bullet_list
    multi_select_output_as_links: true
---
```

What you tick can be the options of a later dropdown or multi select prompt.<br>
Keep the `commas` layout for this, so that the later prompt can split the value into options:
```yaml
---
with_prompts:
  - called: areas
    of_type: multi_select
    with_options: [ home, work, health ]
  - called: main_area
    of_type: dropdown
    with_options: "{{areas}}"
---
```

[Selected text](#use-selected-text-to-populate-prompts) has to be one of the options. Capital letters do not matter.

## How recipes are combined
Whenever two recipes have the same name, they are combined into one recipe.<br>
A recipe and the [variation](#add-variations) that you choose are combined in the same way.

One of the two is always the later one, and **the later one changes the earlier one**:
1) Anything in the later recipe **replaces** the same property in the earlier recipe.
2) Prompts and variations **with the same names are merged together**, and new ones are added to the end.
3) Anything that the later recipe does not mention is left as it was.

A recipe with the same name can come from five places.<br>
They are combined in this order, and **each one changes the ones before it**:

1) Your [common recipes](#common-recipes)
2) The recipes that the note you are in [imports](#import-recipes-from-other-notes)
3) The recipes that are written in the note you are in
4) The recipes in the note that you chose with [`make_for`](#change-a-recipe-for-a-single-note), and the recipes that it imports
5) The [variation](#adding-prompts-to-a-variation) that you chose

For example, if "task" is a common recipe and the note you are in also has a recipe called "task", the one in your note wins.

`hidden` is combined like any other property, so a later recipe can [un-hide](#hiding-elements) an earlier one.<br>
A [disabled](#disabling-elements) recipe is left out before anything is combined, so it never changes another recipe.

> [!NOTE]
> Combining recipes can also change where the dot-slash `./` is:
> - If you chose a note with `make_for`, it is next to **the note that you chose**.
> - If not, and the recipe is written in or imported by the note you are in, it is next to **the note you are in**.
> - If the recipe is only a common recipe, it is **the top of your vault**.


# Similar plugins
Contextual Note Templating (CNT) functionality compared to:
- [Note from template](https://github.com/mo-seph/obsidian-note-from-template): Both plugins show prompts and use the selection to pre-populate fields that can be inserted into many note properties eg output folder, name, note title and body.
  - The major difference is that CNT shows one field at a time and extends the functionality of a single field.
  - CNT extends fields into [Prompts](#add-a-prompt). 
    - Each variable has its own configurable prompt and its type adds validation and post processing.
- [Hotkeys for templates](https://github.com/Vinzent03/obsidian-hotkeys-for-templates):
  - Instead of creating hotkeys (commands) for each template, this plugin creates commands for each [recipe](#recipes).
- [Templater](https://github.com/SilentVoid13/Templater): CNT does everything before a note is created, Templater does everything after a note is created. They are compatible and complementary together.

# Roadmap

- Plannning to do:
  - Add note name in the default prompt header
  - regex validation capturing groups into namespaced sub variables


- Mulling over
  - use frontmatter properties like prompt values
    - {{fm:property}}
    - what to do about non-strings?
  - using the first part of selected to filter the make_for list
  - [ ] improve multi create
    - [ ] all at once mode, one after another mode
    - [ ] multi create confirm dialogue
      - [ ] use table?
  - insert into note mode/method/whole new thing??
  - calculated values? transformed, retreived, fetched
      - get list of folders/notes
      - counts?
      - references to active/recipe source note?
      - get note headings? works with insert into heading thing?
      - get note links?
      - text transforms?
      - value mapping? like case statements
      - list operations, join, sort, take(first/last/etc)
        - edge case handling complexxx
      - random string/number?
      - clipboard?
      - other apis, eg templater, dataview
        - casting the api is harddd
      - eg to get time now, or maths operations
        - workarround: use the templater plugin
      - yes/no prompt can toggle hidden/disabled? for others?

