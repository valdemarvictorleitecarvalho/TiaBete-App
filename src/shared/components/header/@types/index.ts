import type { ReactNode } from "react";

export interface HeaderProps {
  leftComponent?: ReactNode;
  title?: ReactNode;
  highlight?: ReactNode;
  showProfileButton?: boolean;
}