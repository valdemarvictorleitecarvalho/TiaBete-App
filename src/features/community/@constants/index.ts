import medicineAd from "@assets/medicinead.png";
import insulineAd from '@assets/insulinead.png';
import type { HelpSection } from "@shared/components/help-modal/@types";

/** Placeholder ads: there is no ads backend. */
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
    title: "Bem-vindo à Comunidade",
    items: [
      {
        label: "O que é este espaço?",
        desc: "Um lugar seguro para você não se sentir sozinho. Aqui trocamos experiências, tiramos dúvidas e damos força uns aos outros."
      },
      {
        label: "Respeito e Apoio",
        desc: "Este é um ambiente de acolhimento. Lembre-se sempre de ser gentil e respeitar a jornada de cada um."
      }
    ]
  },
  {
    title: "Destaques e Locais de Apoio", 
    items: [
      {
        label: "Card 'Locais de Apoio'",
        desc: "No topo da tela, o primeiro card azul serve para encontrar ajuda. Toque nele para ver o mapa com farmácias e redes de apoio próximas a você."
      },
      {
        label: "Navegar nos Destaques",
        desc: "O carrossel muda automaticamente, mas você pode deslizar o dedo para o lado para ver ofertas de parceiros e novidades."
      }
    ]
  },
  {
    title: "Como interagir",
    items: [
      {
        label: "Curtir (Coração)",
        desc: "Viu algo legal ou quer mandar apoio? Toque no coração. É um jeito rápido de dizer 'estou com você'."
      },
      {
        label: "Ler Comentários (Jornal)",
        desc: "Toque no ícone de jornalzinho para abrir a conversa e ver o que as outras pessoas responderam sobre aquele assunto."
      },
      {
        label: "Responder (Seta)",
        desc: "Quer participar da conversa? Toque na seta para escrever sua resposta ou opinião sobre a postagem."
      }
    ]
  },
  {
    title: "Suas Publicações",
    items: [
      {
        label: "Criar Postagem (+)",
        desc: "Use o botão azul com um '+' no canto inferior para contar como foi seu dia, pedir uma dica ou desabafar."
      },
      {
        label: "Ver apenas meus posts",
        desc: "Quer achar algo que você escreveu? Toque no ícone de lista no topo da tela. O feed mostrará apenas as suas publicações."
      }
    ]
  },
  {
    title: "Dicas de Segurança",
    items: [
      {
        label: "Dados Pessoais",
        desc: "Evite compartilhar seu endereço exato ou telefone nas postagens públicas. Se precisar de ajuda médica urgente, procure um profissional."
      }
    ]
  }
];
