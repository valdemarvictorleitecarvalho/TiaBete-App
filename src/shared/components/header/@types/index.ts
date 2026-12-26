import type { ReactNode } from "react";

export interface HeaderProps {
  /** Replaces `title` and `highlight`. */
  leftComponent?: ReactNode;
  title?: ReactNode;
  /** Emphasised text after the title. */
  highlight?: ReactNode;
  /** Avatar shortcut to `/profile`. Defaults to true. */
  showProfileButton?: boolean;
}