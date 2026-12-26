
import type { Post, Comment } from "@features/community/@types";
import { supabase } from "@shared/services/supabase";
import { formatTime, getFirstName, mapBadges } from "./utils";
import type { CommentFeedDB, PostFeedDB } from "./@types";

export const CommunityService = {
  async getPosts(): Promise<Post[]> {
    const { data, error } = await supabase
      .from('posts_feed') 
      .select('*')
      .overrideTypes<PostFeedDB[], { merge: false }>();

    if (error) throw error;

    return data.map((p) => ({
      id: p.id,
      author: getFirstName(p.author_name),
      avatar: p.author_avatar || "",
      time: formatTime(p.created_at),
      content: p.content,
      likes: p.likes_count || 0,
      commentsCount: p.comments_count || 0,
      isLiked: p.is_liked_by_user,
      hasCommented: p.has_commented_by_user, 
      isReplying: false,
      showComments: false,
      commentsList: [],
      badges: mapBadges(p.author_badges)
    }));
  },

  async getMyPosts(userId: string): Promise<Post[]> {
    const { data, error } = await supabase
      .from('posts_feed')
      .select('*')
      .eq('user_id', userId)
      .overrideTypes<PostFeedDB[], { merge: false }>();

    if (error) throw error;

    return data.map((p) => ({
      id: p.id,
      author: getFirstName(p.author_name),
      avatar: p.author_avatar || "",
      time: formatTime(p.created_at),
      content: p.content,
      likes: p.likes_count || 0,
      commentsCount: p.comments_count || 0,
      isLiked: p.is_liked_by_user,
      hasCommented: p.has_commented_by_user,
      isReplying: false,
      showComments: false,
      commentsList: [],
      badges: mapBadges(p.author_badges)
    }));
  },

  async getComments(postId: string): Promise<Comment[]> {
    const { data, error } = await supabase
      .from('comments_feed')
      .select('*')
      .eq('post_id', postId)
      .overrideTypes<CommentFeedDB[], { merge: false }>();

    if (error) throw error;

    return data.map((c) => ({
      id: c.id,
      author: getFirstName(c.author_name),
      avatar: c.author_avatar || "",
      content: c.content,
      time: formatTime(c.created_at),
      likes: c.likes_count || 0,
      isLiked: c.is_liked_by_user,
      badges: mapBadges(c.author_badges)
    }));
  },

  async createPost(content: string, userId: string) {
    const { error } = await supabase
      .from('posts')
      .insert({ content, user_id: userId });
    if (error) throw error;
  },

  async toggleLikePost(postId: string, userId: string, isCurrentlyLiked: boolean) {
    if (isCurrentlyLiked) {
      await supabase.from('post_likes').delete().match({ post_id: postId, user_id: userId });
    } else {
      await supabase.from('post_likes').insert({ post_id: postId, user_id: userId });
    }
  },

  async addComment(postId: string, content: string, userId: string) {
    const { error } = await supabase
      .from('comments')
      .insert({ post_id: postId, content, user_id: userId });
    if (error) throw error;
  },

  async toggleLikeComment(commentId: string, userId: string, isCurrentlyLiked: boolean) {
    if (isCurrentlyLiked) {
      await supabase.from('comment_likes').delete().match({ comment_id: commentId, user_id: userId });
    } else {
      await supabase.from('comment_likes').insert({ comment_id: commentId, user_id: userId });
    }
  }
};