import type { HelpSection } from "@shared/components/help-modal/@types";

export const FOOD_GUIDE_DATA: HelpSection[] = [
  {
    title: "O que é este registro?",
    items: [
      {
        label: "Registro de Refeição",
        desc: "Nesta tela você monta e registra uma refeição informando os alimentos consumidos e suas quantidades.",
      },
      {
        label: "Para que serve?",
        desc: "O registro ajuda a acompanhar calorias, carboidratos e outros nutrientes de forma organizada e precisa.",
      },
    ],
  },
  {
    title: "Buscar Alimentos",
    items: [
      {
        label: "Campo de busca",
        desc: "Use a busca para encontrar alimentos pelo nome. Apenas alimentos cadastrados no sistema aparecerão nos resultados.",
      },
      {
        label: "Lista disponível",
        desc: "Os alimentos exibidos são aqueles que ainda não foram adicionados à refeição atual.",
      },
    ],
  },
  {
    title: "Adicionar Alimentos",
    items: [
      {
        label: "Adicionar à refeição",
        desc: "Toque em “Adicionar” para incluir o alimento selecionado na refeição.",
      },
      {
        label: "Porção inicial",
        desc: "Ao adicionar, o alimento começa sempre com a primeira medida disponível (geralmente gramas ou unidade padrão).",
      },
    ],
  },
  {
    title: "Quantidade e Medidas",
    items: [
      {
        label: "Gramas (g)",
        desc: "Gramas permitem maior precisão. Ao escolher 25g, 50g ou 100g, os botões + e − ajustam sempre nesse mesmo intervalo.",
      },
      {
        label: "Medidas alternativas",
        desc: "Alguns alimentos possuem medidas como colher de sopa, concha ou unidade, facilitando o uso no dia a dia.",
      },
    ],
  },
  {
    title: "Trocar a Medida",
    items: [
      {
        label: "Alternar medida",
        desc: "Toque sobre a quantidade exibida para alternar entre gramas e as medidas alternativas disponíveis.",
      },
      {
        label: "O que acontece com a quantidade",
        desc: "Ao passar para uma medida contada, como colher ou unidade, a quantidade volta para uma. Ao passar para uma medida em gramas, o peso atual é mantido.",
      },
    ],
  },
  {
    title: "Ajustar Quantidade",
    items: [
      {
        label: "Botões + e −",
        desc: "Use os botões para aumentar ou diminuir a quantidade do alimento de acordo com a medida selecionada.",
      },
      {
        label: "Incrementos inteligentes",
        desc: "Os ajustes seguem sempre o passo correto da medida (ex: 50g em 50g, 1 concha em 1 concha).",
      },
    ],
  },
  {
    title: "Informações Nutricionais",
    items: [
      {
        label: "Calorias",
        desc: "Mostram a energia total do alimento considerando exatamente a quantidade selecionada.",
      },
      {
        label: "Carboidratos, Proteínas e Gorduras",
        desc: "Os valores são recalculados automaticamente sempre que a quantidade ou a medida muda.",
      },
      {
        label: "Fibras",
        desc: "Indicam a quantidade de fibras presente na porção escolhida.",
      },
    ],
  },
  {
    title: "Registrar Refeição",
    items: [
      {
        label: "Resumo da refeição",
        desc: "Antes de salvar, você pode revisar todos os alimentos adicionados e o total de calorias.",
      },
      {
        label: "Confirmar registro",
        desc: "Toque em “Registrar Refeição” para salvar a refeição no seu histórico.",
      },
    ],
  },
  {
    title: "Dicas Importantes",
    items: [
      {
        label: "Precisão",
        desc: "Sempre que possível, prefira gramas para obter valores nutricionais mais exatos.",
      },
      {
        label: "Registro consciente",
        desc: "Registrar as refeições ajuda a entender padrões alimentares e a melhorar o controle diário.",
      },
    ],
  },
];
