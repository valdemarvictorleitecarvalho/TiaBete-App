export interface ProfileMenuItemProps {
  label: string;
  path: string;
  icon: React.ComponentType<{ size?: number }>;
  hasDivider?: boolean;
}