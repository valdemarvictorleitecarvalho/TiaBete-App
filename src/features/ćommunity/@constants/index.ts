import type { Post } from "../@types";
import medicineAd from "@assets/medicinead.png";
import insulineAd from '@assets/insulinead.png';

export const mockPosts: Post[] = [
  {
    id: 1,
    author: "Persona",
    avatar:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=100&h=100&fit=crop&crop=face",
    time: "agora mesmo",
    content: "Quais são os hobbies de vocês, enquanto o sono não chega?",
    likes: 2,
    comments: 0,
  },
  {
    id: 2,
    author: "Bobbiye",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face",
    time: "3 horas atrás",
    content: "Essa comunidade é simplesmente incrível e aconchegante!",
    likes: 14,
    comments: 3,
  },
  {
    id: 3,
    author: "Michael",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
    time: "12 minutos atrás",
    content: "Quais são as farmácias mais próximas da Rua de Cima?",
    likes: 22,
    comments: 0,
  },
];

export const mockAds = [
    {
      id: "1",
      title: "TioPharma",
      oldPrice: "126,54",
      price: "57,99",
      phone: "(83) 99763-2020",
      image: medicineAd,
      gradient: "linear-gradient(90deg, #02a0db, #0294c9)",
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