import { useState } from "react";
import { Header } from "@shared/components/header";
import { BottomNav } from "@shared/components/bottom-nav"; 
import type { Post } from "./@types";
import { mockAds, mockPosts } from "./@constants";
import { FeaturedAds } from "./components/featured-ads";
import { PostsList } from "./components/posts-list";

import "./community-page.css";

export const CommunityPage = () => {
  const [posts] = useState<Post[]>(mockPosts);

  return (
    <div className="community-page">
      <Header
        highlight="Espaço Comunitário"
      />

      <main className="community-content">
        <div style={{ '--i': 0 } as React.CSSProperties}>

        </div>
        <div>
          <FeaturedAds ads={mockAds} />
        </div>

        <div style={{ '--i': 1 } as React.CSSProperties}>
          <PostsList posts={posts} />
        </div>
      </main>

      <BottomNav />
    </div>
  );
};
