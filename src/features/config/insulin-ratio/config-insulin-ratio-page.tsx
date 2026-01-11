import { ConfirmButton } from "@shared/components/confirm-button";
import { InsulinRatioGeneralForm } from "@shared/components/insulin-ratio-general-form";
import { ReturnArrow } from "@shared/components/return-arrow";
import { Header } from "@shared/components/header";
import { useConfigInsulinRatio } from "./hooks/use-config-insulin-ratio";
import { ErrorToast } from "@shared/components/error-toast";

import './config-insulin-ratio-page.css';

export const ConfigInsulinRatioPage = () => {
    const {
        customByTime,
        toggleCustom,
        singleRatio,
        onSingleRatioChange,
        timeRatios,
        onTimeRatioChange,
        save,
        loading,
        saving,
        error,
    } = useConfigInsulinRatio();

    return (
        <>
            <Header leftComponent={<ReturnArrow />} showProfileButton={false} /> 

            <div className="config-insulin-ratio-container">   
                <div className="config-insulin-ratio-content">
                    <h1 className="config-insulin-ratio-title">Relação Insulina/Carboidrato</h1>
                    <p className="config-insulin-ratio-description">
                        Insira sua Razão I:C prescrita pelo médico. Ela define quantos gramas de carboidrato são cobertos por 1 unidade de insulina
                    </p>

                    <InsulinRatioGeneralForm
                        customByTime={customByTime}
                        onToggleCustom={toggleCustom}
                        timeRatios={timeRatios}
                        onTimeRatioChange={onTimeRatioChange}
                        singleRatio={singleRatio}
                        onSingleRatioChange={onSingleRatioChange}
                    />
                </div>

                <div className="finish-button-insulin-ratio-config">
                    <ConfirmButton onClick={save} labelButton="Finalizar" disabled={saving || loading} />
                </div>

                {error && <ErrorToast message={error} />}
            </div>
        </>
    );
}