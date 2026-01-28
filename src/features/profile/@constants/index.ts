import { LinkIcon, TargetIcon, BasketIcon, UserCircleGearIcon, TestTubeIcon, ShareNetworkIcon, TrophyIcon } from "@phosphor-icons/react";

export const menuCommunityItems = [
  { label: "Minhas Conquistas", path: "/profile/achievements", icon: TrophyIcon }, 
];

export const menuMyHealthItems = [
  { icon: LinkIcon, label: "Conexão do Sensor", path: "/config/sensor" },
  { icon: TargetIcon, label: "Metas de Glicemia", path: "/config/goals" },
  { icon: BasketIcon, label: "Despensa Inteligente", path: "/config/pantry" },
  { icon: TestTubeIcon, label: "Insulina/Carboidratos", path: "/config/insulin-ratio"},
  { icon: ShareNetworkIcon, label: "Rede de Apoio", path: "/config/support-network" },
];

export const menuPreferencesItems = [
  { icon: UserCircleGearIcon, label: "Conta e Segurança", path: "/config/profile" },
];