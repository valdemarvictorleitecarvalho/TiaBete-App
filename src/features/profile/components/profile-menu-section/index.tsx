import type { ProfileMenuSectionProps } from "./@types";
import { ProfileMenuItem } from "./components/profile-menu-item";

import './profile-menu-section.css';

export const ProfileMenuSection = ({
  title,
  items,
}: ProfileMenuSectionProps) => {
  return (
    <section>
      <p className="profile-section-title">{title}</p>

      <div className="profile-menu">
        {items.map((item, index) => (
          <ProfileMenuItem
            key={item.label}
            {...item}
            hasDivider={index < items.length - 1}
            style={{ '--i': index } as React.CSSProperties}
          />
        ))}
      </div>
    </section>
  );
};
