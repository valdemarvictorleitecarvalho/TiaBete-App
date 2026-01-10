import { ConfirmButton } from '@shared/components/confirm-button';
import { GlucoseGeneralForm } from '@shared/components/glucose-general-form';
import { ReturnArrow } from '@shared/components/return-arrow';
import { Header } from '@shared/components/header';

import './config-glucose-page.css';

export const ConfigGlucosePage = () => {
    return (
        <>
            <Header leftComponent={<ReturnArrow />} showProfileButton={false} />

            <div className="config-glucose-container">   
                <div className="config-glucose-content">
                    <h1 className="config-glucose-title">Glicemia</h1>
                    <p className="config-glucose-description">Insira manualmente a sua glicemia no momento</p>

                    <GlucoseGeneralForm />
                </div>
        
                <div className="continue-button-glucose-config">
                    <ConfirmButton urlToNavigate="/profile" labelButton="Finalizar" />
                </div>
            </div>
        </>
    );
}