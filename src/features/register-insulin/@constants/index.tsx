import { SyringeIcon, PillIcon, ArrowsLeftRightIcon, BowlFoodIcon, ChartLineUpIcon, BandaidsIcon } from "@phosphor-icons/react";

export const typeOptions = [
    { value: "rapida", label: "Rápida", icon: <SyringeIcon size={21} /> },
    { value: "basal", label: "Basal", icon: <PillIcon size={21} /> },
    { value: "mista", label: "Mista", icon: <ArrowsLeftRightIcon size={21} /> },
];

export const reasonOptions = [
    { value: "refeicao", label: "Refeição", icon: <BowlFoodIcon size={21} /> },
    { value: "correcao", label: "Correção", icon: <ChartLineUpIcon size={21} /> },
    { value: "outro", label: "Outro", icon: <BandaidsIcon size={21} /> },
];