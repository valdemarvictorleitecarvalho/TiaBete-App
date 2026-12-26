import { ConfirmButton } from "@shared/components/confirm-button";
import { PantryGeneralForm } from "@shared/components/pantry-general-form";
import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { useConfigPantry } from "./hooks/use-config-pantry";
import { ErrorToast } from "@shared/components/error-toast";

import './config-pantry-page.css';

export const ConfigPantryPage = () => {
    const { 
        value, 
        toggleItem, 
        save, 
        loading, 
        saving, 
        error,
        loadFailed,
    } = useConfigPantry();

    return (
        <>
            <Header leftComponent={<ReturnArrow />} showProfileButton={false} />

            <div className="config-pantry-container">
                <div className="config-pantry-content">
                    <h1 className="config-pantry-title">Despensa Inteligente</h1>
                    <p className="config-pantry-description">
                        Marque os alimentos que você costuma ter em casa. Vamos usar isso para sugerir receitas práticas para o seu dia a dia
                    </p>

                    <PantryGeneralForm value={value} onToggle={toggleItem} />
                </div>
        
                <div className="continue-button-pantry-config">
                    <ConfirmButton onClick={save} labelButton="Finalizar" disabled={saving || loading || loadFailed} />
                </div>

                {error && <ErrorToast message={error} />}
            </div>
        </>
    );
}