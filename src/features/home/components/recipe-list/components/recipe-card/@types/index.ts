import type { ReactNode } from "react";

export interface RecipeCardProps {
  id: string;
  name: string;
  image: string;
  onClick: (id: string) => void;
  rightSlot?: ReactNode; 
}