import { hasNewNoteProperties } from "../recipes";
import { getRecipeTemplate } from "./templates";

export type Template = hasNewNoteProperties & {
  name: string;
  path: string;
  disabled: boolean;
  hidden: boolean;
}

export { 
  getRecipeTemplate 
};