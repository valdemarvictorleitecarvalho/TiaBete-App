import { useEffect, useState } from "react";
import { BottomNav } from "@shared/components/bottom-nav"
import { Header } from "@shared/components/header";
import { GlucoseCard } from "./components/glucose-card";
import { ActionCards } from "./components/action-cards";
import { RecipeList } from "./components/recipe-list";
import { useHomeData } from "./hooks/use-home-data";
import { CenteredLoader } from "@shared/components/centered-loader";

import "./home-page.css";

export const HomePage = () => {
    const { 
        userName, 
        avatarUrl,
        glucose,
        status,
        recipes,
        loading: dataLoading,
    } = useHomeData();

    const [isAvatarLoaded, setIsAvatarLoaded] = useState(!avatarUrl);

    useEffect(() => {
        if (!avatarUrl) return;

        const img = new Image();
        img.src = avatarUrl;

        img.onload = () => {
            setIsAvatarLoaded(true);
        };

        img.onerror = () => {
            setIsAvatarLoaded(true);
        };
    }, [avatarUrl]);

    const isPageFullyReady = !dataLoading && isAvatarLoaded;

    if (!isPageFullyReady) {
        return (
            <div className="home-loading-container">
                <CenteredLoader />
            </div>
        );
    }

    return (
        <div className="home-page">
            <Header title="Bem-vindo," highlight={userName} />

            <main className="home-main">
                {glucose && (
                    <div style={{ '--i': 0 } as React.CSSProperties}>
                        <GlucoseCard value={glucose.value} status={status} source={glucose.source} measuredAt={glucose.measuredAt} />
                    </div>
                )}
                
                <div style={{ '--i': 1 } as React.CSSProperties}>
                    <ActionCards />
                </div>

                <div style={{ '--i': 2 } as React.CSSProperties}>
                    <RecipeList recipes={recipes} />
                </div>
            </main>
            <BottomNav />
        </div>
    );
}