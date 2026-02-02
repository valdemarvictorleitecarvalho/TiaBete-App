import type { IconProps } from "@phosphor-icons/react";

export interface Badge {
  icon: React.ComponentType<IconProps>;
  color: string;
  title: string;
  description: string;
}

export interface Post {
  id: string;
  author: string;
  avatar: string;
  time: string;
  content: string;
  likes: number;
  commentsCount: number;
  isLiked: boolean;
  hasCommented: boolean; 
  isReplying: boolean;
  showComments: boolean; 
  commentsList: Comment[];
  badges?: Badge[];
}

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  time: string;
  likes: number;
  isLiked: boolean;
  badges?: Badge[];
}