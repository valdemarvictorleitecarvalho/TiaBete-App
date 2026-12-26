import { useLocation, useNavigate } from "react-router-dom";
import { navItems } from "./@constants";

import "./bottom-nav.css";

/** Main navigation. The active item requires an exact path match. */
export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="bottom-nav">
      <div className="bottom-nav-content">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`nav-item ${isActive ? "nav-item-active" : ""}`}
            >
              <Icon size={34} weight="regular" />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
