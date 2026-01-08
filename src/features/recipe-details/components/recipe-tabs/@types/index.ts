export type RecipeTabsProps = {
  activeTab: "ingredients" | "preparation";
  onChange: (tab: "ingredients" | "preparation") => void;
};
