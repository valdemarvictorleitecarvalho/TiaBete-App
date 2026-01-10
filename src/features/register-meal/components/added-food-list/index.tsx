import { PlusIcon, MinusIcon } from "@phosphor-icons/react";
import type { AddedFoodListProps } from "./@types";

import "./added-food-list.css";
import { ConfirmButton } from "@shared/components/confirm-button";

export const AddedFoodList = ({
  foods,
  onUpdateQuantity,
}: Readonly<AddedFoodListProps>) => {
  const totalCalories = foods.reduce(
    (sum, food) => sum + food.calories,
    0
  );

  return (
    <section className="added-foods">
      <h2 className="section-title">Alimentos adicionados</h2>

      {foods.length === 0 ? (
        <p className="empty-indicator">Nenhum alimento adicionado</p>
      ) : (
        <>
          {foods.map((food) => (
            <div key={food.id} className="food-row">
              <img src={food.image} alt={food.name} />

              <div className="food-content">
                <strong className="food-name">{food.name}</strong>

                <div className="quantity-pill">
                  <button onClick={() => onUpdateQuantity(food.id, -1)}>
                    <MinusIcon size={14} weight="bold" />
                  </button>

                  <span>{food.displayQuantity}</span>

                  <button onClick={() => onUpdateQuantity(food.id, 1)}>
                    <PlusIcon size={14} weight="bold" />
                  </button>
                </div>

                <span className="food-calories">
                  {food.calories} kcal
                </span>
              </div>
            </div>
          ))}

          {/* footer do card */}
          <div className="added-foods-footer">


            <div className="added-foods-total">
              <span>Total:</span>
              <span className="total-food-calories">{totalCalories} kcal</span>
            </div>

            <div className="register-meal-button">
                <ConfirmButton labelButton="Registrar Refeição" urlToNavigate="/records" />
            </div>
          </div>
        </>
      )}
    </section>
  );
};

