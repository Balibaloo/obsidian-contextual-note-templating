import { hasNewNoteProperties } from "../recipes";
import { getRecipeVariation } from "./variations";

export type Variation = hasNewNoteProperties & {
  name: string;
  disabled?: boolean;
  hidden?: boolean;
}

export { 
  getRecipeVariation as getRecipeVariation 
};