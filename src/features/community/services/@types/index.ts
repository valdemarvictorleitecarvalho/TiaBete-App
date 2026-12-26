/** Row of the `posts_feed` view. The `*_by_user` flags refer to the caller. */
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
  /** Achievement ids. The views currently always return null. */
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

/** Row returned by the `get_achievements` function. `progress` is already capped at `goal`. */
export interface AchievementProgressDB {
  achievement_id: string;
  progress: number;
  goal: number;
  is_unlocked: boolean;
}
