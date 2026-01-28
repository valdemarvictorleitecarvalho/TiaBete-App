import { CheckCircleIcon, LockKeyIcon } from "@phosphor-icons/react";
import type { Achievement } from "../../@types";

export const AchievementCard = ({ 
  achievement, 
  onToggle, 
  color, 
  tierLabel,
  index 
}: { 
  achievement: Achievement; 
  onToggle: () => void; 
  color: string; 
  tierLabel: string;
  index: number;
}) => {
  const percent = Math.min(100, (achievement.currentProgress / achievement.maxProgress) * 100);

  return (
    <div 
      className={`achievement-card ${!achievement.isUnlocked ? "locked" : ""} ${achievement.isEquipped ? "active" : ""}`}
      onClick={onToggle}
      style={{ '--i': index, '--tier-color': color } as React.CSSProperties}
    >
        
      <div className="achievement-icon-wrapper">
        {achievement.isUnlocked ? (
          <achievement.icon size={32} weight={achievement.tier === "UNIQUE" ? "duotone" : "fill"} />
        ) : (
          <LockKeyIcon size={24} weight="regular" />
        )}
      </div>

      <div className="achievement-info">
        <div className="achievement-header">
          <h3>{achievement.title}</h3>
          {achievement.isUnlocked && <span className="tier-badge">{tierLabel}</span>}
        </div>
        <p className="achievement-desc">{achievement.description}</p>
        
        {achievement.tier !== "UNIQUE" && achievement.tier !== "MASTER" && (
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${percent}%` }} />
            <span className="progress-text">{achievement.currentProgress}/{achievement.maxProgress}</span>
          </div>
        )}
      </div>

      {achievement.isEquipped && (
        <div className="equip-check">
          <CheckCircleIcon size={24} weight="fill" />
        </div>
      )}
    </div>
  );
};