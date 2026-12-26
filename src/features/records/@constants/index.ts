import type { HelpSection } from "@shared/components/help-modal/@types";
import type { InsulinReason, InsulinType } from "../@types";

export const INSULIN_TYPE_LABELS: Record<InsulinType, string> = {
  basal: "Basal",
  rapid: "Rápida",
  mixed: "Mista",
};

export const INSULIN_REASON_LABELS: Record<InsulinReason, string> = {
  meal: "Refeição",
  correction: "Correção",
  other: "Outro",
};

/**
 * Help text of the records screen. It describes the calculations to the user, so keep it
 * in step with them.
 */
export const RECORDS_GUIDE_DATA: HelpSection[] = [
  {
    title: "O que é este prontuário?",
    items: [
      {
        label: "Prontuário Digital",
        desc: "Aqui você vê a glicose que digitou, a insulina e as refeições registradas, com gráficos, tabela e métricas. As leituras do sensor não são gravadas e não aparecem aqui."
      },
      {
        label: "Objetivo",
        desc: "Reunir o que você registrou para acompanhar o dia a dia e conversar com sua equipe de saúde. Não substitui orientação profissional."
      },
    ],
  },
  {
    title: "Visualização por Período",
    items: [
      {
        label: "Dia Específico",
        desc: "Permite ver os registros de um único dia. Ideal para acompanhar seu controle diário e identificar variações em horários específicos."
      },
      {
        label: "Visão Geral (7 ou 30 dias)",
        desc: "Permite ver os registros acumulados de 7 ou 30 dias. Útil para identificar padrões de longo prazo e avaliar tendências na glicose, insulina e refeições."
      },
    ],
  },
  {
    title: "Exportando Dados",
    items: [
        {
        label: "Botão de Exportar CSV",
        desc: "O botão 'Exportar' gera um arquivo de planilha com os registros de glicose, insulina e refeições do período na tela. Isso facilita levar as informações à sua equipe de saúde ou guardar uma cópia."
        },
        {
        label: "Como usar",
        desc: "Toque em Exportar. No navegador o arquivo é baixado; no aplicativo, abre a tela de compartilhamento. O arquivo contém dados de saúde: envie só para quem você confia."
        }
    ]
  },
  {
    title: "Métricas Clínicas",
    items: [
      {
        label: "Glicose Média",
        desc: "Mostra a média de todas as suas medições de glicose no período selecionado. Ajuda a entender seu controle geral."
      },
      {
        label: "Variabilidade (CV)",
        desc: "Mostra o quanto sua glicose varia ao longo do período. Um CV de até 36% é considerado estável; acima disso indica grandes oscilações de glicose e maior risco de picos e quedas. Precisa de pelo menos 2 leituras."
      },
      {
        label: "Insulina Total",
        desc: "Média de unidades por dia, somando basal, rápida e mista, contando só os dias com pelo menos uma dose registrada. O dia de hoje entra com o que foi registrado até agora."
      },
    ],
  },
  {
    title: "Gráficos e Padrões",
    items: [
      {
        label: "Visão Geral da Glicose",
        desc: "O gráfico mostra a evolução da glicose ao longo do dia ou do período escolhido. Permite identificar picos, quedas e padrões de glicose."
      },
      {
        label: "Padrões de Horário (Heatmap)",
        desc: "Mapa de calor que indica horários com glicose baixa, dentro da meta ou alta, ajudando a identificar momentos críticos e ajustar hábitos."
      },
      {
        label: "Leituras no alvo",
        desc: "Porcentagem das leituras registradas que ficaram entre 70 e 180 mg/dL, abaixo ou acima dessa faixa. Conta leituras, não tempo."
      },
    ],
  },
  {
    title: "Impacto das Refeições",
    items: [
      {
        label: "Gráfico de Impacto Alimentar",
        desc: "Mostra, no horário de cada registro, a glicose medida, os carboidratos das refeições e a insulina aplicada."
      },
    ],
  },
  {
    title: "Timeline de Registros",
    items: [
      {
        label: "Registros Detalhados",
        desc: "Tabela com hora, tipo, valor e detalhes de cada registro de glicose, insulina ou refeição."
      },
      {
        label: "Expansão da Tabela",
        desc: "Toque no cabeçalho da tabela para expandir ou recolher os detalhes, facilitando a navegação entre muitos registros."
      },
      {
        label: "Expansão da Refeição",
        desc: "Toque na linha de uma refeição para ver os detalhes completos, incluindo os alimentos ingeridos, suas quantidades e valores nutricionais."
      }
    ],
  },
  {
    title: "Dicas de Uso",
    items: [
      {
        label: "Atualize diariamente",
        desc: "Registrar suas glicemias, refeições e insulina diariamente garante um histórico confiável e insights mais precisos."
      },
      {
        label: "Use o guia sempre que precisar",
        desc: "O botão '?' está sempre disponível para te orientar sobre funcionalidades e gráficos."
      },
    ],
  },
];
