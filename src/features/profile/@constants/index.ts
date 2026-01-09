import { LinkIcon, TargetIcon, BasketIcon, UserCircleGearIcon, TestTubeIcon } from "@phosphor-icons/react";

export const menuMyHealthItems = [
  { icon: LinkIcon, label: "Conexão do Sensor", path: "/config/sensor" },
  { icon: TargetIcon, label: "Metas de Glicemia", path: "/config/goals" },
  { icon: BasketIcon, label: "Despensa Inteligente", path: "/config/pantry" },
  { icon: TestTubeIcon, label: "Insulina/Carboidratos", path: "/config/insulin-ratio"},
];

export const menuPreferencesItems = [
  { icon: UserCircleGearIcon, label: "Conta e Segurança", path: "/config/profile" },
];