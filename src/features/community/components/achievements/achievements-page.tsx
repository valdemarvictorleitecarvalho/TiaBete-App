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
    equippedCount,
    loading,
    hasError,
    saveFailed
  } = useAchievements();

  const unlockedAchievements = achievements.filter(a => a.isUnlocked);
  const lockedAchievements = achievements.filter(a => !a.isUnlocked);

  return (
    <div className="achievements-page">
      <Header 
        leftComponent={<ReturnArrow />} 
        highlight="Conquistas"
        showProfileButton={false}
      />

      <div className="achievements-content">
        <h1 className="achievements-page-title" style={{ '--i': 0 } as React.CSSProperties}>Minhas Conquistas</h1>
        
        {hasError && (
          <p className="achievements-error" role="alert">
            Não foi possível carregar suas conquistas. Verifique a conexão e abra a tela de novo.
          </p>
        )}

        {saveFailed && (
          <p className="achievements-error" role="alert">
            Não foi possível salvar sua escolha. Verifique a conexão e tente de novo.
          </p>
        )}

        {!hasError && <section className="achievements-section" style={{ '--i': 1 } as React.CSSProperties}>
          <div className="equipped-panel">
            <p className="equipped-subtitle">Exibidos no Perfil ({equippedCount}/3)</p>
            
            <div className="equipped-slots">
              {!loading && achievements.filter(a => a.isEquipped).map((ach, index) => (
                <button
                  type="button"
                  key={ach.id} 
                  aria-label={`Remover ${ach.title} do perfil`}
                  className="equipped-badge"
                  style={{ 
                    '--tier-color': getTierColor(ach.tier),
                    '--i': index 
                  } as React.CSSProperties}
                  onClick={() => toggleEquip(ach.id)}
                >
                  <ach.icon size={24} weight="fill" />
                  <span className="equipped-tier-label">{getTierLabel(ach.tier)}</span>
                </button>
              ))}
              
              {[...Array(3 - (loading ? 0 : equippedCount))].map((_, i) => (
                <div key={i} className="empty-slot" />
              ))}
            </div>
            <p className="instruction-text">Toque em uma conquista desbloqueada para exibir</p>
          </div>
        </section>}

        {!loading && unlockedAchievements.length > 0 && (
          <section className="achievements-section" style={{ '--i': 2 } as React.CSSProperties}>
            <h2 className="section-title">Minhas Conquistas</h2>
            <div className="achievements-list">
              {unlockedAchievements.map((ach, index) => (
                <AchievementCard 
                  key={ach.id} 
                  achievement={ach} 
                  onToggle={() => toggleEquip(ach.id)}
                  color={getTierColor(ach.tier)}
                  tierLabel={getTierLabel(ach.tier)}
                  index={index} 
                />
              ))}
            </div>
          </section>
        )}

        {!loading && lockedAchievements.length > 0 && (
          <section className="achievements-section" style={{ '--i': 3 } as React.CSSProperties}>
            <h2 className="section-title">Conquistas Disponíveis</h2>
            <div className="achievements-list">
              {lockedAchievements.map((ach, index) => (
                <AchievementCard 
                  key={ach.id} 
                  achievement={ach} 
                  onToggle={() => {}} 
                  color={getTierColor(ach.tier)}
                  tierLabel={getTierLabel(ach.tier)}
                  index={index} 
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};