import { useState } from "react";
import { 
  ArrowBendUpRightIcon, 
  HeartIcon, 
  NewspaperIcon, 
  PaperPlaneRightIcon,
  UserIcon 
} from "@phosphor-icons/react";
import type { PostItemProps } from "./@types";

import "./post-item.css";

export function PostItem({ 
  post, 
  onLike, 
  onReplyToggle, 
  onShowCommentsToggle, 
  onAddComment,
  onCommentLike 
}: Readonly<PostItemProps>) {
  
  const [commentText, setCommentText] = useState("");

  const handleAutoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const target = e.target;
    target.style.height = 'auto';
    target.style.height = `${target.scrollHeight}px`;
  };

  const handleSend = () => {
    if (!commentText.trim()) return;
    onAddComment(post.id, commentText);
    setCommentText(""); 
  };

  return (
    <article className="post">
      {post.avatar ? (
        <img src={post.avatar} alt={post.author} className="post-avatar" />
      ) : (
        <div className="post-avatar-fallback">
          <UserIcon size={24} weight="duotone" className="avatar-fallback-icon" />
        </div>
      )}

      <div className="post-body">
        <div className="post-header">
          <span className="post-author">{post.author}</span>
          <span className="post-dot">•</span>
          <span className="post-time">{post.time}</span>
        </div>

        <p className="post-content">{post.content}</p>

        <div className="post-actions">
          <div className="post-actions-left">
            <button 
              type="button"
              onClick={() => onLike(post.id)}
              className={post.isLiked ? "action-active" : ""}
            >
              <HeartIcon size={20} weight={post.isLiked ? "fill" : "regular"} />
              <span>{post.likes}</span>
            </button>

            <button type="button"
              onClick={() => onShowCommentsToggle(post.id)}
              className={post.hasCommented ? "action-active" : ""}
            >
              <NewspaperIcon size={20} weight={post.hasCommented ? "fill" : "regular"} />
              <span>{post.commentsCount}</span>
            </button>
          </div>

          <button 
            type="button" 
            onClick={() => onReplyToggle(post.id)}
            className={post.isReplying ? "action-active" : ""}
          >
            <ArrowBendUpRightIcon size={20} weight="bold" />
          </button>
        </div>

        {post.showComments && post.commentsList.length > 0 && (
          <div className="comments-list-container">
            {post.commentsList.map((comment) => (
              <div key={comment.id} className="comment-item">
                
                {comment.avatar ? (
                  <img src={comment.avatar} alt={comment.author} className="comment-avatar"/>
                ) : (
                  <div className="comment-avatar-fallback">
                    <UserIcon size={20} weight="duotone" className="avatar-fallback-icon" />
                  </div>
                )}
                
                <div className="comment-body">
                  <div className="comment-header">
                    <span className="comment-author">{comment.author}</span>
                    <span className="post-dot">•</span>
                    <span className="comment-time">{comment.time}</span>
                  </div>
                  
                  <p className="comment-text">{comment.content}</p>
                  
                  <div className="comment-actions">
                    <button 
                        type="button" 
                        className={`comment-like-btn ${comment.isLiked ? "liked" : ""}`}
                        onClick={() => onCommentLike(post.id, comment.id)}
                    >
                        <HeartIcon weight={comment.isLiked ? "fill" : "regular"} />
                        <span>{comment.likes > 0 ? comment.likes : ""}</span>
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

        {post.isReplying && (
          <div className="comment-section">
             <div className="comment-input-wrapper">
                <textarea 
                  placeholder="Escreva sua resposta..." 
                  autoFocus
                  rows={1} 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onInput={handleAutoResize}
                />
                
                <button 
                  className="send-comment-btn" 
                  onClick={handleSend}
                  disabled={!commentText.trim()}
                >
                  <PaperPlaneRightIcon size={20} weight="fill" />
                </button>
             </div>
          </div>
        )}
      </div>
    </article>
  );
}