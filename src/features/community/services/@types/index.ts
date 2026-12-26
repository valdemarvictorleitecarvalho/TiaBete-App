export interface PostFeedDB {
  id: string;
  author_name: string;
  author_avatar: string | null;
  created_at: string;
  content: string;
  likes_count: number;
  comments_count: number;
  is_liked_by_user: boolean;
  has_commented_by_user: boolean;
  author_badges: string[] | null;
}

export interface CommentFeedDB {
  id: string;
  author_name: string;
  author_avatar: string | null;
  content: string;
  created_at: string;
  likes_count: number;
  is_liked_by_user: boolean;
  author_badges: string[] | null;
}

export interface AchievementProgressDB {
  achievement_id: string;
  progress: number;
  goal: number;
  is_unlocked: boolean;
}
