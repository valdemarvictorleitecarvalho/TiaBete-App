import { XIcon } from "@phosphor-icons/react";

const INSULIN_INFO = {
  types: [
    { 
      label: "Basal (Lenta)", 
      desc: "É a insulina de 'fundo'. Tem longa duração e age o dia todo (geralmente 1x ao dia) para manter a glicose estável nos intervalos." 
    },
    { 
      label: "Rápida", 
      desc: "Age em poucos minutos. É usada especificamente na hora de comer ou para baixar rapidamente a glicose quando ela está muito alta." 
    },
    { 
      label: "Mista", 
      desc: "Uma mistura pronta (já vem na caneta/frasco) contendo um pouco de insulina lenta e um pouco de rápida juntas." 
    },
  ],
  reasons: [
    { 
      label: "Refeição", 
      desc: "Dose calculada para 'cobrir' a comida (carboidratos) que você vai ingerir agora." 
    },
    { 
      label: "Correção", 
      desc: "Dose extra apenas para baixar uma glicose que já está alta no momento (sem contar comida)." 
    },
    { 
      label: "Outro", 
      desc: "Doses para testes, recomendações médicas específicas ou ajustes manuais." 
    },
  ]
};

type HelpModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const InsulinHelpModal = ({ isOpen, onClose }: HelpModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="insulin-help-overlay" onClick={onClose}>
      <div className="insulin-help-card" onClick={(e) => e.stopPropagation()}>
        <div className="insulin-help-header">
          <h3>Guia de Insulina</h3>
          <button onClick={onClose} className="close-btn">
            <XIcon size={20} weight="bold" />
          </button>
        </div>
        
        <div className="insulin-help-content">
          <div className="help-section">
            <h4>Tipos de Insulina</h4>
            {INSULIN_INFO.types.map((item) => (
              <div key={item.label} className="help-item">
                <span className="help-label">{item.label}</span>
                <p className="help-desc">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="help-divider" />

          <div className="help-section">
            <h4>Motivos da Aplicação</h4>
            {INSULIN_INFO.reasons.map((item) => (
              <div key={item.label} className="help-item">
                <span className="help-label">{item.label}</span>
                <p className="help-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};