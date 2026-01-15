export interface RecipeCardProps {
  id: string;
  name: string;
  image: string;
  onClick: (id: string) => void;
  matchPercentage?: number; 
}