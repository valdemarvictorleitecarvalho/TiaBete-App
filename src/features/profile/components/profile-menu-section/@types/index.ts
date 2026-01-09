export interface ProfileMenuSectionProps {
  title: string;
  items: MenuItem[];
}

interface MenuItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ size?: number }>;
}
