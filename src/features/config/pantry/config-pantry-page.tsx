import { ConfirmButton } from "@shared/components/confirm-button";
import { PantryGeneralForm } from "@shared/components/pantry-general-form";
import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";

import './config-pantry-page.css';

export const ConfigPantryPage = () => {
    return (
        <>
            <Header leftComponent={<ReturnArrow />} showProfileButton={false} />

            <div className="config-pantry-container">
                <div className="config-pantry-content">
                    <h1 className="config-pantry-title">Despensa Inteligente</h1>
                    <p className="config-pantry-description">Marque os itens que você costumar ter em casa para receber sugestões de receitas</p>

                    <PantryGeneralForm />
                </div>
        
                <div className="continue-button-pantry-config">
                    <ConfirmButton urlToNavigate="/profile" labelButton="Finalizar" />
                </div>
            </div>
        </>
    );
}