import { BottomNav } from "@shared/components/bottom-nav"
import { Header } from "@shared/components/header";
import { GlucoseCard } from "./components/glucose-card";
import { ActionCards } from "./components/action-cards";
import { RecipeList } from "./components/recipe-list";
import { useHomeData } from "./hooks/use-home-data";

import "./home-page.css";

export const HomePage = () => {
    const { 
        userName, 
        glucose,
        status
    } = useHomeData();

    return (
        <>
            <Header
              title="Bem-vindo,"
              highlight={userName}
            />
            <main className="home-main">
                {glucose && (
                    <GlucoseCard
                        value={glucose.value}
                        status={status}
                    />
                )}

                <ActionCards />
                <RecipeList />
            </main>
            <BottomNav />
        </>
    );
}