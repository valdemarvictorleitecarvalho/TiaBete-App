import type { HelpSection } from "@shared/components/help-modal/@types";

export const RECORDS_GUIDE_DATA: HelpSection[] = [
  {
    title: "O que é este prontuário?",
    items: [
      {
        label: "Prontuário Digital",
        desc: "Aqui você visualiza seu histórico completo de glicose, insulina e refeições, com gráficos, tabelas e métricas clínicas."
      },
      {
        label: "Objetivo",
        desc: "Auxiliar no acompanhamento diário, identificando padrões e permitindo ajustes seguros com base nos dados."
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
        desc: "O botão 'Exportar' permite baixar todos os seus registros de glicose, insulina e refeições em um arquivo de planilha. Isso facilita compartilhar informações com seu médico ou manter um backup do histórico."
        },
        {
        label: "Como usar",
        desc: "Basta clicar no botão ao lado do '?' na tela do prontuário digital. O arquivo será gerado imediatamente, contendo os dados do período selecionado (dia específico ou visão geral de 7/30 dias)."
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
        label: "GMI (A1c estimado)",
        desc: "O GMI é uma estimativa de como estaria seu A1c, que é o exame de sangue usado para avaliar o controle da glicose nos últimos 2 a 3 meses. Valores mais baixos indicam melhor controle da glicose ao longo do tempo."
      },
      {
        label: "Variabilidade (CV)",
        desc: "Mostra o quanto sua glicose varia ao longo do período. Um CV abaixo de 36% é considerado normal (controle estável), enquanto acima de 36% indica grandes oscilações de glicose e maior risco de picos e quedas."
      },
      {
        label: "Insulina Total",
        desc: "Quantidade média de insulina aplicada por dia, incluindo basal e rápida. Permite acompanhar seu consumo diário e comparar com padrões ideais."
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
        label: "Tempo no Alvo (TIR)",
        desc: "Indica a porcentagem de tempo que sua glicose esteve dentro da faixa ideal. Quanto maior a porcentagem, melhor o controle glicêmico."
      },
    ],
  },
  {
    title: "Impacto das Refeições",
    items: [
      {
        label: "Gráfico de Impacto Alimentar",
        desc: "Mostra como cada refeição impactou sua glicose e a insulina aplicada. Permite avaliar o efeito dos carboidratos, horários das refeições e ajustes de doses."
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
