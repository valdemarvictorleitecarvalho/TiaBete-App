import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorToast } from "@shared/components/error-toast";
import { Header } from "@shared/components/header";
import { ConfirmButton } from "@shared/components/confirm-button";
import { DateLabel } from "./components/data-label";
import { PillSection } from "./components/pill-section";
import { UnitsCounter } from "./components/units-counter";
import { ReturnArrow } from "@shared/components/return-arrow";
import { reasonOptions, typeOptions } from "./@constants";

import "./register-insulin-page.css";

export const RegisterInsulinPage = () => {
  const navigate = useNavigate();
  const [units, setUnits] = useState(0);
  const [insulinType, setInsulinType] = useState("rapida");
  const [reason, setReason] = useState("refeicao");
  const [error, setError] = useState(false);

  const now = new Date();
  const dateStr = `Hoje, ${now.getHours().toString().padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;

  const handleConfirm = () => {
    if (units === 0) {
      setError(true);
      return;
    }
    setError(false);
    navigate("/records");
  };

  const incrementUnits = () => setUnits((u) => u + 1);
  const decrementUnits = () => setUnits((u) => Math.max(0, u - 1));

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
                    <ConfirmButton labelButton={"Confirmar Aplicação"} onClick={handleConfirm} />
                </div>

                <div className="register-insuline-error">
                    {error && <ErrorToast message="Adicione ao menos uma unidade de insulina" />}
                </div>
            </main>
        </div>
    </>
  );
}
