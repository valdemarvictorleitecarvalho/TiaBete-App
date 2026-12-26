import { useState } from "react";
import { Header } from "@shared/components/header";
import { BottomNav } from "@shared/components/bottom-nav"; 
import { COMMUNITY_GUIDE_DATA } from "./@constants";
import { getAds } from "./services/ads";
import { FeaturedAds } from "./components/featured-ads";
import { PostsList } from "./components/posts-list";
import { useCommunity } from "./hooks/use-community";
import { PlusIcon, UserListIcon } from "@phosphor-icons/react";
import { NewPostPage } from "./components/new-post-page";
import { HelpButton } from "@shared/components/help-button";
import { HelpModal } from "@shared/components/help-modal";

import "./community-page.css";

export const CommunityPage = () => {
  const [showHelp, setShowHelp] = useState(false);

  const { 
    posts, 
    loading,
    toggleOnlyMyPosts,
    onlyMine,
    toggleLike,
    toggleShowComments, 
    toggleReply,       
    addComment,       
    toggleCommentLike,
    isCreatingPost, 
    setIsCreatingPost, 
    createPost 
  } = useCommunity();

  if (isCreatingPost) {
    return (
      <NewPostPage 
        onBack={() => setIsCreatingPost(false)} 
        onSubmit={createPost} 
      />
    );
  }

  return (
    <div className="community-page">
      <Header
        highlight="Espaço Comunitário"
      />

      <main className="community-content">
        <div style={{ '--i': 0 } as React.CSSProperties}>
        </div>
        <div>
          <FeaturedAds ads={getAds()} />
        </div>

        <div className="community-guide">
          <HelpButton onClick={() => setShowHelp(true)} helpLabel="Guia da Comunidade" />
          <UserListIcon
            onClick={toggleOnlyMyPosts}
            size={30}
            className={`list-my-posts-btn ${onlyMine ? "active" : ""}`}
          />
        </div>

        {loading ? (
           <div className="posts-loading-state"></div>
        ) : (
           <div 
             style={{ '--i': 1 } as React.CSSProperties}
             key={onlyMine ? "only-mine" : "all-posts"}
             className="posts-list-wrapper"
           >
             {posts.length === 0 ? (
               <div className="empty-state-message">
                 Nenhum post encontrado.
               </div>
             ) : (
                <PostsList
                  posts={posts}
                  onLike={toggleLike}
                  onShowCommentsToggle={toggleShowComments}
                  onReplyToggle={toggleReply}
                  onAddComment={addComment}
                  onCommentLike={toggleCommentLike}
                /> 
             )}
           </div>
        )}
      </main>

      <button 
        className="fab-add-post"
        onClick={() => setIsCreatingPost(true)}
      >
        <PlusIcon size={32} weight="bold" />
      </button>

      <BottomNav />

      <HelpModal 
        isOpen={showHelp} 
        onClose={() => setShowHelp(false)} 
        title="Guia da Comunidade"
        sections={COMMUNITY_GUIDE_DATA}
      />
    </div>
  );
};