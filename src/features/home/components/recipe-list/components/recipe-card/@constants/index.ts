import { ArrowCircleRightIcon, ArrowCircleUpRightIcon, ArrowCircleDownRightIcon } from "@phosphor-icons/react";

export const statusConfig = {
  normal: {
    label: "Dentro da Meta",
    cardClass: "glucose-card-normal",
    icon: ArrowCircleRightIcon,
  },
  low: {
    label: "Hipoglicemia",
    cardClass: "glucose-card-low",
    icon: ArrowCircleDownRightIcon,
  },
  high: {
    label: "Hiperglicemia",
    cardClass: "glucose-card-high",
    icon: ArrowCircleUpRightIcon,
  },
};