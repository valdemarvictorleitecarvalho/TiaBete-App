import medicineAd from "@assets/medicinead.png";
import insulineAd from '@assets/insulinead.png';
import type { HelpSection } from "@shared/components/help-modal/@types";

export const mockAds = [
    {
      id: "1",
      title: "TioPharma",
      oldPrice: "126,54",
      price: "57,99",
      phone: "(83) 99763-2020",
      image: medicineAd,
      gradient: "linear-gradient(135deg, #093952 0%, #062335 100%)",
    },
    {
      id: "2",
      title: "Drogatil",
      oldPrice: "59,99",
      price: "39,90",
      phone: "(11) 99599-7654",
      image: insulineAd,
      gradient: "linear-gradient(90deg, #16a34a, #4ade80)",
    },
]

export const COMMUNITY_GUIDE_DATA: HelpSection[] = [
  {
    title: "O que é o Espaço Comunitário?",
    items: [
      {
        label: "Comunidade",
        desc: "Este espaço permite que você compartilhe experiências, faça perguntas e interaja com outros membros da comunidade de forma segura e acolhedora."
      },
      {
        label: "Objetivo",
        desc: "Promover troca de apoio, aprendizado coletivo e engajamento entre os usuários, fortalecendo o cuidado em conjunto."
      }
    ]
  },
  {
    title: "Publicações",
    items: [
      {
        label: "Criar novo tópico",
        desc: "Use o botão '+' no canto da tela para criar um novo tópico. Você pode compartilhar uma mensagem, experiência ou dúvida com a comunidade."
      },
      {
        label: "Feed de tópicos",
        desc: "Os tópicos são exibidos em ordem do mais recente para o mais antigo. Ao abrir a tela, você visualiza todos os tópicos da comunidade."
      }
    ]
  },
  {
    title: "Interações",
    items: [
      {
        label: "Curtir tópico",
        desc: "Ao tocar no coração de curtida, você demonstra apoio ao autor do tópico. A curtida é registrada imediatamente."
      },
      {
        label: "Visualizar comentários",
        desc: "Toque no ícone de jornal para expandir a conversa daquele tópico e visualizar as respostas de outros membros."
      },
      {
        label: "Responder tópico ou comentário",
        desc: "Ao responder, clicando na seta virada para a direita, sua mensagem aparece logo abaixo do tópico, contribuindo para a discussão e interação."
      }
    ]
  },
  {
    title: "Filtro de Conteúdo",
    items: [
      {
        label: "Botão 'Meus posts'",
        desc: "Ao clicar no ícone de lista de usuários, ao lado do botão de guia, o feed passa a mostrar apenas os tópicos criados por você."
      },
      {
        label: "Alternar visualização",
        desc: "Ao clicar novamente no botão de filtro, o feed retorna para a visualização com todos os tópicos da comunidade."
      }
    ]
  },
  {
    title: "Anúncios em Destaque",
    items: [
      {
        label: "Anúncios Parceiros",
        desc: "Os anúncios exibidos no topo são parceiros da plataforma. Ao clicar em um anúncio, você será direcionado para a página de locais de apoio próximos, incluindo o do parceiro."
      },
    ]
  },
  {
    title: "Dicas de Uso",
    items: [
      {
        label: "Participe ativamente",
        desc: "Curtir, comentar e criar tópicos ajuda a fortalecer a comunidade e torna o espaço mais rico para todos."
      },
      {
        label: "Use o guia sempre que precisar",
        desc: "O botão '?' está disponível nesta tela para explicar rapidamente cada funcionalidade do espaço comunitário."
      }
    ]
  }
];
