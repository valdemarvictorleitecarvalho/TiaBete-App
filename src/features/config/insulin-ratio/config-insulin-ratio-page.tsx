import { ConfirmButton } from "@shared/components/confirm-button";
import { InsulinRatioGeneralForm } from "@shared/components/insulin-ratio-general-form";
import { ReturnArrow } from "@shared/components/return-arrow";
import { Header } from "@shared/components/header";

import './config-insulin-ratio-page.css';

export const ConfigInsulinRatioPage = () => {
    return (
        <>
            <Header leftComponent={<ReturnArrow />} showProfileButton={false} /> 

            <div className="config-insulin-ratio-container">   
                <div className="config-insulin-ratio-content">
                    <h1 className="config-insulin-ratio-title">Relação Insulina/Carboidrato</h1>
                    <p className="config-insulin-ratio-description">
                        Insira sua Razão I:C prescrita pelo médico. Ela define quantos gramas de carboidrato são cobertos por 1 unidade de insulina
                    </p>

                    <InsulinRatioGeneralForm />
                </div>

                <div className="finish-button-insulin-ratio-config">
                    <ConfirmButton urlToNavigate="/profile" labelButton="Finalizar" />
                </div>
            </div>
        </>
    );
}