import { Header } from "@shared/components/header";
import { BottomNav } from "@shared/components/bottom-nav"; 
import { mockAds } from "./@constants";
import { FeaturedAds } from "./components/featured-ads";
import { PostsList } from "./components/posts-list";
import { useCommunity } from "./hooks/use-community";
import { PlusIcon } from "@phosphor-icons/react";
import { NewPostPage } from "./components/new-post-page";

import "./community-page.css";

export const CommunityPage = () => {
  const { 
    posts, 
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
          <FeaturedAds ads={mockAds} />
        </div>

        <div style={{ '--i': 1 } as React.CSSProperties}>
          <PostsList 
            posts={posts} 
            onLike={toggleLike}
            onShowCommentsToggle={toggleShowComments} 
            onReplyToggle={toggleReply}              
            onAddComment={addComment}  
            onCommentLike={toggleCommentLike}               
          />
        </div>
      </main>

      <button 
        className="fab-add-post"
        onClick={() => setIsCreatingPost(true)}
      >
        <PlusIcon size={32} weight="bold" />
      </button>

      <BottomNav />
    </div>
  );
};