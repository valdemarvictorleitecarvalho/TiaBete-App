import type { Post } from "@features/community/@types";

export interface PostItemProps {
  post: Post;
  onLike: (id: string) => void;
  onReplyToggle: (id: string) => void;       
  onShowCommentsToggle: (id: string) => void; 
  onAddComment: (id: string, text: string) => void; 
  onCommentLike: (postId: string, commentId: string) => void;
}