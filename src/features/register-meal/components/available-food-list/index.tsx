import type { AvailableFoodListProps } from "./@types";

import "./available-food-list.css";

export function AvailableFoodList({
  foods,
  onAddFood,
}: Readonly<AvailableFoodListProps>) {
  return (
    <section className="available-foods">
      <h2 className="section-title">Alimentos possíveis</h2>

      {foods.length === 0 ? (
        <p className="empty-indicator">Nenhum alimento disponível</p>
      ) : (
        foods.map((food, index) => (
          <div 
            key={food.id} 
            style={{ '--i': index } as React.CSSProperties}
            className="food-row"
          >
            <img src={food.image_url} alt={food.name} />

            <div className="food-content">
              <strong className="food-name">{food.name}</strong>

              <button
                className="add-food-button"
                onClick={() => onAddFood(food)}
              >
                Adicionar
              </button>
            </div>
          </div>
        ))
      )}
    </section>
  );
}
