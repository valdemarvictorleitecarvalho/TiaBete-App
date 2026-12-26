import { ConfirmButton } from '@shared/components/confirm-button';
import { GlucoseGeneralForm } from '@shared/components/glucose-general-form';
import { ReturnArrow } from '@shared/components/return-arrow';
import { Header } from '@shared/components/header';
import { useConfigGlucose } from './hooks/use-config-glucose';
import { ErrorToast } from '@shared/components/error-toast';

import './config-glucose-page.css';

export const ConfigGlucosePage = () => {
    const { 
        value, 
        setValue, 
        save, 
        saving, 
        error 
    } = useConfigGlucose();

    return (
        <div className="config-glucose-page">
            <Header leftComponent={<ReturnArrow />} showProfileButton={false} />

            <div className="config-glucose-container">   
                <div className="config-glucose-content">
                    <h1 className="config-glucose-title">Glicemia</h1>
                    <p className="config-glucose-description">
                        Qual o valor da sua glicose agora? Digite o número que apareceu no seu aparelho
                    </p>

                    <GlucoseGeneralForm value={value} onChange={setValue} />
                </div>
        
                <div className="continue-button-glucose-config">
                    <ConfirmButton onClick={save} labelButton="Finalizar" disabled={saving} />
                </div>

                {error && <ErrorToast message={error} />}
            </div>
        </div>
    );
}