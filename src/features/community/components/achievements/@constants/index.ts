import { 
  FireIcon, 
  HeartIcon, 
  DropIcon, 
  StarIcon, 
  CrownIcon, 
  ShieldCheckIcon,
  StethoscopeIcon, 
  CodeIcon,
  ForkKnifeIcon, 
  SyringeIcon,   
  TargetIcon,    
  CalculatorIcon,
  FirstAidIcon,  
  ChartLineUpIcon
} from "@phosphor-icons/react";
import type { AchievementDefinition } from "../@types";

/** What each achievement is. Progress and goals come from the database (`get_achievements`). */
export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: "streak-master",
    title: "Disciplina de Ferro",
    description: "Dias seguidos registrando a glicemia.",
    tier: "GOLD", 
    icon: FireIcon,
  },
  {
    id: "glucose-logger",
    title: "Senhor dos Registros",
    description: "Total de medições de glicemia realizadas.",
    tier: "SILVER",
    icon: DropIcon,
  },
  
  // NUTRITION & MEALS ---
  {
    id: "meal-master",
    title: "Prato Cheio",
    description: "Registrou refeições por 7 dias seguidos.",
    tier: "BRONZE",
    icon: ForkKnifeIcon,
  },
  {
    id: "carb-counter",
    title: "Calculadora Humana",
    description: "Registrou refeições 100 vezes.",
    tier: "PLATINUM",
    icon: CalculatorIcon,
  },

  // --- INSULIN & MEDICATION ---
  {
    id: "insulin-tracker",
    title: "Dose Precisa",
    description: "Registrou doses de insulina por 30 dias seguidos.",
    tier: "GOLD",
    icon: SyringeIcon,
  },

  // --- STATISTICS & GOALS ---
  {
    id: "time-in-range",
    title: "Na Meta (70%+)",
    description: "Teve 70% ou mais das glicemias do dia entre 70 e 180 mg/dL, com pelo menos 4 medições, por 14 dias seguidos.",
    tier: "DIAMOND",
    icon: TargetIcon,
  },
  {
    id: "data-analyst",
    title: "Analista de Dados",
    description: "Abriu o prontuário digital em 4 dias do mesmo mês.",
    tier: "SILVER",
    icon: ChartLineUpIcon,
  },
  {
    id: "safety-first",
    title: "Segurança Primeiro",
    description: "Registrou uma hipoglicemia e a volta à faixa de 70 a 180 mg/dL em até 1 hora.",
    tier: "BRONZE",
    icon: FirstAidIcon,
  },
  {
    id: "community-helper",
    title: "Coração da Comunidade",
    description: "Curtidas recebidas em comentários de ajuda.",
    tier: "PLATINUM",
    icon: HeartIcon,
  },
  {
    id: "top-contributor",
    title: "Top 1% Colaborador",
    description: "Você está entre os usuários que mais ajudam no mês.",
    tier: "MASTER", 
    icon: CrownIcon,
    isGranted: true,
  },

  // --- EXISTING UNIQUE ROLES ---
  {
    id: "beta-tester",
    title: "Pioneiro (Elder)",
    description: "Esteve conosco desde as primeiras versões do app.",
    tier: "UNIQUE",
    icon: ShieldCheckIcon,
    isGranted: true,
  },
  {
    id: "mentor",
    title: "Mentor Verificado",
    description: "Reconhecido pela equipe como especialista em vivência.",
    tier: "UNIQUE",
    icon: StarIcon,
    isGranted: true,
  },
  {
    id: "medical-partner",
    title: "Médico Parceiro",
    description: "Profissional de saúde verificado com CRM ativo.",
    tier: "UNIQUE", 
    icon: StethoscopeIcon,
    isGranted: true,
  },
  {
    id: "app-developer",
    title: "Time TiaBete",
    description: "Desenvolvedor e contribuidor do código do aplicativo.",
    tier: "UNIQUE", 
    icon: CodeIcon,
    isGranted: true,
  }
];
