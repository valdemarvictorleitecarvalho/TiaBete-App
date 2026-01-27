import { ConfirmButton } from "@shared/components/confirm-button";
import { GoalsGeneralForm } from "@shared/components/goals-general-form";
import { ReturnArrow } from "@shared/components/return-arrow";
import { Header } from "@shared/components/header";
import { useConfigGoals } from "./hooks/use-config-goals";

import './config-goals-page.css';

export const ConfigGoalsPage = () => {
    const { 
        value, 
        setValue, 
        save, 
        loading, 
        saving 
    } = useConfigGoals();

    return (
        <div className="config-goals-page">
            <Header leftComponent={<ReturnArrow />} showProfileButton={false} />

            <div className="config-goals-container">
                <div className="config-goals-content">
                    <h1 className="config-goals-title">Definir Metas de Glicemia</h1>
                    <p className="config-goals-description">Insira seu intervalo alvo para personalizar alertas e relatórios</p>

                    <GoalsGeneralForm value={value} onChange={setValue} />
                </div>
        
                <div className="continue-button-goals-config">
                    <ConfirmButton onClick={save} labelButton="Finalizar" disabled={loading || saving} />
                </div>
            </div>
        </div>
    );
}