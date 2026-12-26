import {
  SyringeIcon,
  PillIcon,
  ArrowsLeftRightIcon,
  BowlFoodIcon,
  ChartLineUpIcon,
  BandaidsIcon,
} from "@phosphor-icons/react";
import type { HelpSection } from "@shared/components/help-modal/@types";
import type { InsulinReason, InsulinType } from "@shared/services/register-insulin/@types";

export const typeOptions: { value: InsulinType; label: string; icon: React.ReactNode }[] = [
  { value: "rapid", label: "Rápida", icon: <SyringeIcon size={21} /> },
  { value: "basal", label: "Basal", icon: <PillIcon size={21} /> },
  { value: "mixed", label: "Mista", icon: <ArrowsLeftRightIcon size={21} /> },
];

export const reasonOptions: { value: InsulinReason; label: string; icon: React.ReactNode }[] = [
  { value: "meal", label: "Refeição", icon: <BowlFoodIcon size={21} /> },
  { value: "correction", label: "Correção", icon: <ChartLineUpIcon size={21} /> },
  { value: "other", label: "Outro", icon: <BandaidsIcon size={21} /> },
];

/** Help text of this screen. It describes the form rules, so keep it in step with them. */
export const INSULIN_GUIDE_DATA: HelpSection[] = [
  {
    title: "O que é este registro?",
    items: [
      {
        label: "Registro de Insulina",
        desc: "Aqui você registra cada aplicação de insulina para manter um histórico claro, organizado e confiável do seu tratamento diário.",
      },
      {
        label: "Por que registrar?",
        desc: "O histórico ajuda você (e seu médico) a entender padrões, ajustar doses e evitar erros ou esquecimentos.",
      },
    ],
  },
  {
    title: "Selecionando o Tipo de Insulina",
    items: [
      {
        label: "Basal (Lenta)",
        desc: "Insulina de ação prolongada, usada para manter a glicose estável ao longo do dia e da noite, mesmo sem refeições.",
      },
      {
        label: "Rápida",
        desc: "Insulina de ação rápida, usada principalmente antes das refeições ou para corrigir picos de glicose.",
      },
      {
        label: "Mista",
        desc: "Combinação pronta de insulina lenta e rápida, geralmente aplicada em horários fixos conforme orientação médica.",
      },
    ],
  },
  {
    title: "Quantidade de Unidades",
    items: [
      {
        label: "Contador de Unidades",
        desc: "Use os botões + e − para ajustar a quantidade de unidades aplicadas. Cada toque aumenta ou diminui uma unidade.",
      },
      {
        label: "Valor mínimo",
        desc: "É necessário registrar ao menos 1 unidade para salvar a aplicação.",
      },
    ],
  },
  {
    title: "Motivo da Aplicação",
    items: [
      {
        label: "Refeição",
        desc: "Use quando a insulina foi aplicada para cobrir uma refeição (carboidratos que você vai ingerir).",
      },
      {
        label: "Correção",
        desc: "Use quando a aplicação foi feita apenas para reduzir uma glicemia elevada, sem relação direta com comida.",
      },
      {
        label: "Outro",
        desc: "Use para situações específicas, ajustes manuais, testes ou orientações médicas fora do padrão.",
      },
    ],
  },
  {
    title: "Data e Horário",
    items: [
      {
        label: "Registro automático",
        desc: "A data e o horário da aplicação são definidos automaticamente com base no momento do registro.",
      },
      {
        label: "Precisão",
        desc: "Isso garante que o histórico reflita com fidelidade quando a insulina foi aplicada.",
      },
    ],
  },
  {
    title: "Confirmando a Aplicação",
    items: [
      {
        label: "Confirmar Aplicação",
        desc: "Após escolher o tipo, a quantidade e o motivo, toque em 'Confirmar Aplicação' para salvar o registro.",
      },
      {
        label: "Erro comum",
        desc: "Se nenhuma unidade for selecionada, o sistema exibirá um aviso pedindo para ajustar a dose.",
      },
    ],
  },
  {
    title: "Dicas Importantes",
    items: [
      {
        label: "Registre sempre",
        desc: "Evite confiar apenas na memória. Registrar logo após a aplicação reduz erros e esquecimentos.",
      },
      {
        label: "Não substitui orientação médica",
        desc: "Este registro é um apoio ao tratamento, mas não substitui o acompanhamento profissional.",
      },
    ],
  },
];
