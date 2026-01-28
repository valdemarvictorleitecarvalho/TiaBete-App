import { 
  FireIcon, 
  HeartIcon, 
  DropIcon, 
  StarIcon, 
  CrownIcon, 
  ShieldCheckIcon,
  StethoscopeIcon, // Novo ícone para médicos
  CodeIcon         // Novo ícone para devs
} from "@phosphor-icons/react";
import type { Achievement } from "../@types";

export const MOCK_ACHIEVEMENTS: Achievement[] = [
  // --- Habit Achievements (Evolutionary) ---
  {
    id: "streak-master",
    title: "Disciplina de Ferro",
    description: "Dias seguidos registrando a glicemia.",
    tier: "GOLD", 
    currentProgress: 45,
    maxProgress: 60,
    icon: FireIcon,
    isEquipped: true,
    isUnlocked: true,
  },
  {
    id: "glucose-logger",
    title: "Senhor dos Registros",
    description: "Total de medições de glicemia realizadas.",
    tier: "SILVER",
    currentProgress: 120,
    maxProgress: 200,
    icon: DropIcon,
    isEquipped: false,
    isUnlocked: true,
  },
  {
    id: "community-helper",
    title: "Coração da Comunidade",
    description: "Curtidas recebidas em comentários de ajuda.",
    tier: "PLATINUM",
    currentProgress: 450,
    maxProgress: 500,
    icon: HeartIcon,
    isEquipped: true,
    isUnlocked: true,
  },
  
  // --- Status Achievements (Top %) ---
  {
    id: "top-contributor",
    title: "Top 1% Colaborador",
    description: "Você está entre os usuários que mais ajudam no mês.",
    tier: "MASTER", 
    currentProgress: 1,
    maxProgress: 1,
    icon: CrownIcon,
    isEquipped: true,
    isUnlocked: true,
  },

  // --- Unique Achievements (Legacy/Elder/Professional) ---
  {
    id: "beta-tester",
    title: "Pioneiro (Elder)",
    description: "Esteve conosco desde as primeiras versões do app.",
    tier: "UNIQUE",
    currentProgress: 1,
    maxProgress: 1,
    icon: ShieldCheckIcon,
    isEquipped: false,
    isUnlocked: true,
  },
  {
    id: "mentor",
    title: "Mentor Verificado",
    description: "Reconhecido pela equipe como especialista em vivência.",
    tier: "UNIQUE",
    currentProgress: 1,
    maxProgress: 1,
    icon: StarIcon,
    isEquipped: false,
    isUnlocked: false, 
  },
  
  // --- NOVAS CONQUISTAS ADICIONADAS ---
  
  {
    id: "medical-partner",
    title: "Médico Parceiro",
    description: "Profissional de saúde verificado com CRM ativo.",
    tier: "UNIQUE", // Cor Azul Especial
    currentProgress: 1,
    maxProgress: 1,
    icon: StethoscopeIcon,
    isEquipped: false,
    isUnlocked: true, // Mockado como desbloqueado para visualização
  },
  {
    id: "app-developer",
    title: "Time TiaBete",
    description: "Desenvolvedor e contribuidor do código do aplicativo.",
    tier: "UNIQUE", // Cor Azul Especial
    currentProgress: 1,
    maxProgress: 1,
    icon: CodeIcon,
    isEquipped: false,
    isUnlocked: true, // Mockado como desbloqueado para visualização
  }
];