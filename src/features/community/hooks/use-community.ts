import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useAuth } from "@shared/hooks/use-auth"; 
import { CommunityService } from "@features/community/services/community.service";
import type { Post, Comment } from "../@types";

/**
 * Feed state of the community page. Likes and new comments are optimistic: a failed post like reloads
 * the feed, a failed comment like is flipped back, and a failed comment reloads the feed (the typed text is lost).
 * Errors are only logged. The feed is read again when the filter changes, and only the latest read is shown.
 */
export function useCommunity() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [loading, setLoading] = useState(true);
  const [onlyMine, setOnlyMine] = useState(false);
  /** Read by `fetchPosts`, which may be called by a handler created under the previous filter. */
  const onlyMineRef = useRef(onlyMine);
  const latestFetch = useRef(0);

  const fetchPosts = async () => {
    if (!user) return;

    const fetchId = ++latestFetch.current;
    setPosts([]);

    try {
      setLoading(true);

      const data = onlyMineRef.current
        ? await CommunityService.getMyPosts(user.id)
        : await CommunityService.getPosts();

      if (fetchId === latestFetch.current) setPosts(data);
    } catch (error) {
      console.error("Erro ao carregar feed:", error);
    } finally {
      if (fetchId === latestFetch.current) setLoading(false);
    }
  };

  /** An effect event, so that only the filter triggers the effect, not each new `fetchPosts` or user object. */
  const fetchOnFilterChange = useEffectEvent(fetchPosts);

  useEffect(() => {
    onlyMineRef.current = onlyMine;
    void fetchOnFilterChange();
  }, [onlyMine]);

  const toggleOnlyMyPosts = () => {
    setOnlyMine(prev => !prev);
  };

  const toggleLike = async (postId: string) => {
    if (!user) return;
    
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    const previousState = post.isLiked;

    setPosts(curr => curr.map(p => {
      if (p.id === postId) {
        const isLiked = !p.isLiked;
        return { ...p, isLiked, likes: isLiked ? p.likes + 1 : p.likes - 1 };
      }
      return p;
    }));

    try {
      await CommunityService.toggleLikePost(postId, user.id, previousState);
    } catch (err) {
      console.error(err);
      void fetchPosts(); 
    }
  };

  const toggleCommentLike = async (postId: string, commentId: string) => {
    if (!user) return;

    const comment = posts.find(p => p.id === postId)?.commentsList.find(c => c.id === commentId);
    if (!comment) return;

    const previousLikedState = comment.isLiked;

    const flipLike = () => setPosts(curr => curr.map(post => {
      if (post.id !== postId) return post;

      const updatedComments = post.commentsList.map(comment => {
        if (comment.id !== commentId) return comment;
        const isLiked = !comment.isLiked;
        return { ...comment, isLiked, likes: isLiked ? comment.likes + 1 : comment.likes - 1 };
      });

      return { ...post, commentsList: updatedComments };
    }));

    flipLike();

    try {
      await CommunityService.toggleLikeComment(commentId, user.id, previousLikedState);
    } catch (err) {
      console.error(err);
      flipLike();
    }
  };

  /** Comments are loaded the first time a post is expanded, not with the feed. */
  const toggleShowComments = async (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    setPosts(curr => curr.map(p => p.id === postId ? { ...p, showComments: !p.showComments } : p));

    if (!post.showComments && post.commentsList.length === 0) {
      try {
        const comments = await CommunityService.getComments(postId);
        setPosts(curr => curr.map(p => p.id === postId ? { ...p, commentsList: comments } : p));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const toggleReply = (postId: string) => {
    setPosts(curr => curr.map(p => p.id === postId ? { ...p, isReplying: !p.isReplying } : p));
  };

  const addComment = async (postId: string, text: string) => {
    if (!user) return;

    const fullName = user.user_metadata?.name || user.user_metadata?.full_name || "Você";
    const firstName = fullName.split(' ')[0];

    /** Placeholder shown until the list is read again with the ids and dates of the database. */
    const tempComment: Comment = {
      id: Math.random().toString(),
      author: firstName, 
      avatar: user.user_metadata?.avatar_url,
      content: text,
      time: "agora mesmo",
      likes: 0,
      isLiked: false
    };

    setPosts(curr => curr.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          commentsList: [...p.commentsList, tempComment],
          commentsCount: p.commentsCount + 1,
          hasCommented: true,
          showComments: true,
          isReplying: false
        };
      }
      return p;
    }));

    try {
      await CommunityService.addComment(postId, text, user.id);
      const realComments = await CommunityService.getComments(postId);
      setPosts(curr => curr.map(p => p.id === postId ? { ...p, commentsList: realComments } : p));
    } catch (err) {
      console.error(err);
      void fetchPosts(); 
    }
  };

  const createPost = async (content: string) => {
    if (!user) return;
    try {
      await CommunityService.createPost(content, user.id);
      setIsCreatingPost(false);
      void fetchPosts(); 
    } catch (err) {
      console.error(err);
    }
  };

  return {
    posts,
    loading,
    isCreatingPost,
    setIsCreatingPost,
    createPost,
    toggleOnlyMyPosts,
    onlyMine,
    toggleLike,
    toggleCommentLike,
    toggleShowComments,
    toggleReply,
    addComment
  };
}