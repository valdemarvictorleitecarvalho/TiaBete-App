export type PantryItem = {
  id: string;
  item: string;
};

export type SavePantryDTO = {
  /** Pantry item ids, as in `pantryItems`. */
  items: string[];
};
