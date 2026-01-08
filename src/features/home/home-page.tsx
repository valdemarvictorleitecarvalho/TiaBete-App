import { BottomNav } from "@shared/components/bottom-nav"
import { Header } from "@shared/components/header";
import { GlucoseCard } from "./components/glucose-card";
import { ActionCards } from "./components/action-cards";
import { RecipeList } from "./components/recipe-list";

import "./home-page.css";

export const HomePage = () => {
    return (
        <>
            <Header
              title="Bem-vindo,"
              highlight="Persona!"
            />
            <main className="home-main">
                <GlucoseCard value={120} status="normal" />
                <ActionCards />
                <RecipeList />
            </main>
            <BottomNav />
        </>
    );
}