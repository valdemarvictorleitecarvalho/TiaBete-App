import { SmileySadIcon } from "@phosphor-icons/react";

import './empty-recipes.css';

export const EmptyRecipes = () => {
    return (
        <div className="empty-recipes-container">
            <SmileySadIcon size={49} className="empty-recipes-icon" />
            <p className="empty-recipes-text">
                Nenhuma receita encontrada com os itens da sua despensa. Tente adicionar mais ingredientes!
            </p>
        </div>
        
    );
}