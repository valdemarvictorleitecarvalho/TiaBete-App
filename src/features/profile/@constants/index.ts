import { LinkIcon, TargetIcon, BasketIcon, UserCircleGearIcon } from "@phosphor-icons/react";

export const menuMyHealthItems = [
  { icon: LinkIcon, label: "Conexão do Sensor", path: "/onboarding/sensor" },
  { icon: TargetIcon, label: "Metas de Glicemia", path: "/onboarding/goals" },
  { icon: BasketIcon, label: "Despensa Inteligente", path: "/onboarding/pantry" },
];

export const menuPreferencesItems = [
  { icon: UserCircleGearIcon, label: "Conta e Segurança", path: "/onboarding/profile" },
];