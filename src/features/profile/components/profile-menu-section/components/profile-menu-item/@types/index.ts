export interface ProfileMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  path: string;
  icon: React.ComponentType<{ size?: number }>;
  hasDivider?: boolean;
}