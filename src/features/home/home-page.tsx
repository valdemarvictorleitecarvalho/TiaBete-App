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
        glucose,
        status,
        recipes,
        loading,
    } = useHomeData();

    return (
        <div className="home-page">
            <Header title="Bem-vindo," highlight={userName} />

            <main className="home-main">
                {loading ? (
                    <CenteredLoader />
                ) : (
                <>
                    {glucose && (
                    <GlucoseCard value={glucose.value} status={status} />
                    )}
                    <ActionCards />
                    <RecipeList recipes={recipes} />
                </>
                )}
            </main>

            <BottomNav />
        </div>
    );
}