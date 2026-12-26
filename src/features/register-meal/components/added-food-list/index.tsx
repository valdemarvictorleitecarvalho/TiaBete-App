import { PlusIcon, MinusIcon } from "@phosphor-icons/react";
import { ConfirmButton } from "@shared/components/confirm-button";
import type { AddedFoodListProps } from "./@types";

import "./added-food-list.css";
import { pluralize } from "@features/register-meal/utils";

export const AddedFoodList = ({
  foods,
  onUpdateQuantity,
  totalCalories,
  onRegister, 
  onCyclePortion,
  loading,
}: Readonly<AddedFoodListProps>) => {
  return (
    <section className="added-foods">
      <h2 className="section-title">Alimentos adicionados</h2>

      {foods.length === 0 ? (
        <p className="empty-indicator">Nenhum alimento adicionado</p>
      ) : (
        <>
          {foods.map((food) => (
            <div key={food.id} className="food-row">
              <img src={food.image_url} alt={food.name} />

              <div className="food-content">
                <strong className="food-name">{food.name}</strong>

                <div className="quantity-pill">
                  <button onClick={() => onUpdateQuantity(food.id, -1)}>
                    <MinusIcon size={14} weight="bold" />
                  </button>

                  {(() => {
                    const portion = food.portions[food.selectedPortionIndex];
                    const amount = Math.round(food.grams / portion.grams);
                    const quantity =
                      portion.kind === "GRAM"
                        ? `${food.grams} g`
                        : `${amount} ${pluralize(portion.label, amount)}`;

                    return (
                      <button
                        type="button"
                        className="quantity-value"
                        aria-label={`Trocar medida, atual: ${quantity}`}
                        onClick={() => onCyclePortion(food.id)}
                      >
                        {quantity}
                      </button>
                    );
                  })()}

                  <button onClick={() => onUpdateQuantity(food.id, 1)}>
                    <PlusIcon size={14} weight="bold" />
                  </button>
                </div>
              </div>

              <div className="food-infos">
                  <span className="food-calories">
                    {food.totalCarbs}g carbs
                  </span>
                  <span className="food-calories">
                    {food.totalProtein}g prot
                  </span>
                  <span className="food-calories">
                    {food.totalFat}g gord
                  </span>
                  <span className="food-calories">
                    {food.totalFiber}g fibra
                  </span>
                  <span className="food-calories highlight">
                    {food.totalCalories} kcal
                  </span>
                </div>
            </div>
          ))}

          <div className="added-foods-footer">
            <div className="added-foods-total">
              <span>Total:</span>
              <span className="total-food-calories">{Math.round(totalCalories)} kcal</span>
            </div>

            <div className="register-meal-button">
                <ConfirmButton 
                    labelButton="Registrar Refeição"
                    onClick={onRegister}
                    disabled={loading}
                />
            </div>
          </div>
        </>
      )}
    </section>
  );
};