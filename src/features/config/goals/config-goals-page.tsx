import { ConfirmButton } from "@shared/components/confirm-button";
import { GoalsGeneralForm } from "@shared/components/goals-general-form";
import { ReturnArrow } from "@shared/components/return-arrow";
import { Header } from "@shared/components/header";
import { useConfigGoals } from "./hooks/use-config-goals";
import { ErrorToast } from "@shared/components/error-toast";

import './config-goals-page.css';

export const ConfigGoalsPage = () => {
    const { 
        value, 
        setValue, 
        save, 
        loading, 
        saving, 
        error,
        loadFailed
    } = useConfigGoals();

    return (
        <div className="config-goals-page">
            <Header leftComponent={<ReturnArrow />} showProfileButton={false} />

            <div className="config-goals-container">
                <div className="config-goals-content">
                    <h1 className="config-goals-title">Definir Metas de Glicemia</h1>
                    <p className="config-goals-description">
                        Defina os valores mínimo e máximo ideais para sua glicose. Assim, saberemos avisar se ela estiver alta ou baixa demais
                    </p>

                    <GoalsGeneralForm value={value} onChange={setValue} />
                </div>
        
                <div className="continue-button-goals-config">
                    <ConfirmButton onClick={save} labelButton="Finalizar" disabled={loading || saving || loadFailed} />
                </div>

                {error && <ErrorToast message={error} />}
            </div>
        </div>
    );
}