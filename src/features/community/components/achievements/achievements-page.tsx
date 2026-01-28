import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { useAchievements } from "./hooks/use-achievements";
import { AchievementCard } from "./components/achievement-card";

import "./achievements-page.css";

export const AchievementsPage = () => {
  const { 
    achievements, 
    toggleEquip, 
    getTierColor, 
    getTierLabel,
    equippedCount
  } = useAchievements();

  return (
    <div className="achievements-page">
      <Header 
        leftComponent={<ReturnArrow />} 
        highlight="Conquistas"
        showProfileButton={false}
      />

      <div className="achievements-content">
        <section className="equipped-section">
          <p className="section-subtitle">Exibidos no Perfil ({equippedCount}/3)</p>
          <div className="equipped-slots">
            {achievements.filter(a => a.isEquipped).map(ach => (
              <div 
                key={ach.id} 
                className="equipped-badge"
                style={{ '--tier-color': getTierColor(ach.tier) } as React.CSSProperties}
                onClick={() => toggleEquip(ach.id)}
              >
                <ach.icon size={24} weight="fill" />
                <span className="equipped-tier-label">{getTierLabel(ach.tier)}</span>
              </div>
            ))}
            
            {[...Array(3 - equippedCount)].map((_, i) => (
              <div key={i} className="empty-slot" />
            ))}
          </div>
          <p className="instruction-text">Toque em uma conquista abaixo para exibir.</p>
        </section>

        <section className="achievements-list">
          {achievements.map((ach, index) => (
            <AchievementCard 
              key={ach.id} 
              achievement={ach} 
              onToggle={() => ach.isUnlocked && toggleEquip(ach.id)}
              color={getTierColor(ach.tier)}
              tierLabel={getTierLabel(ach.tier)}
              index={index}
            />
          ))}
        </section>
      </div>

    </div>
  );
};