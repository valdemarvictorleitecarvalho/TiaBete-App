import { ErrorToast } from "@shared/components/error-toast";
import { Header } from "@shared/components/header";
import { ConfirmButton } from "@shared/components/confirm-button";
import { DateLabel } from "./components/data-label";
import { PillSection } from "./components/pill-section";
import { UnitsCounter } from "./components/units-counter";
import { ReturnArrow } from "@shared/components/return-arrow";
import { reasonOptions, typeOptions } from "./@constants";
import { useRegisterInsulin } from "./hooks/use-register-insulin";

import "./register-insulin-page.css";

export const RegisterInsulinPage = () => {
  const {
    units,
    insulinType,
    reason,
    dateStr,
    error,
    setInsulinType,
    setReason,
    incrementUnits,
    decrementUnits,
    register
  } = useRegisterInsulin();

  return (
    <>
        <Header leftComponent={<ReturnArrow />} />

        <div className="insulin-page">
            <main className="insulin-main">
                <h2 style={{ '--i': 0 } as React.CSSProperties}>Registrar Insulina</h2>

                <div className="register-insulin-selectors" style={{ '--i': 1 } as React.CSSProperties}>
                    <DateLabel date={dateStr} />

                    <PillSection
                        title="Tipo"
                        options={typeOptions}
                        value={insulinType}
                        onChange={setInsulinType}
                    />
                </div>

                <div style={{ '--i': 2 } as React.CSSProperties}>
                  <UnitsCounter
                    value={units}
                    onIncrement={incrementUnits}
                    onDecrement={decrementUnits}
                  />
                </div>

                <div className="register-insulin-selectors" style={{ '--i': 3 } as React.CSSProperties}>
                    <PillSection
                        title="Motivo"
                        options={reasonOptions}
                        value={reason}
                        onChange={setReason}
                    />
                </div>

                <div className="register-insuline-confirm-button" style={{ '--i': 4 } as React.CSSProperties}>
                    <ConfirmButton labelButton={"Confirmar Aplicação"} onClick={register} />
                </div>

                <div className="register-insuline-error">
                    {error && <ErrorToast message="Adicione ao menos uma unidade de insulina" />}
                </div>
            </main>
        </div>
    </>
  );
}
