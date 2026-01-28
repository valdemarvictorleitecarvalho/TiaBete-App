import { useState, useRef, useEffect } from "react";
import { 
  ArrowBendUpRightIcon, 
  HeartIcon, 
  NewspaperIcon, 
  PaperPlaneRightIcon,
  UserIcon,
  FlagIcon 
} from "@phosphor-icons/react";
import type { PostItemProps } from "./@types";
import { BadgeWithTooltip } from "../badge-with-tooltip";

import "./post-item.css";

export const PostItem = ({ 
  post, 
  onLike, 
  onReplyToggle, 
  onShowCommentsToggle, 
  onAddComment,
  onCommentLike 
}: Readonly<PostItemProps>) => {
  
  const [commentText, setCommentText] = useState("");
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    if (commentText.trim() === "") {
      textarea.style.height = "1.563rem";
    } else {
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [commentText]);

  const handleSend = () => {
    if (!commentText.trim()) return;
    onAddComment(post.id, commentText);
    setCommentText(""); 
  };

  const toggleTooltip = (id: string) => {
    if (activeTooltipId === id) {
      setActiveTooltipId(null); 
    } else {
      setActiveTooltipId(id); 
    }
  };

  const handleReport = () => {
    console.log("Denunciar post:", post.id);
  };

  const handleReportComment = (commentId: string) => {
    console.log("Denunciar comentário:", commentId);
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

          {post.badges && post.badges.length > 0 && (
            <div className="post-author-badges">
              {post.badges.slice(0, 3).map((badge, index) => {
                const uniqueId = `post-header-${index}`;
                return (
                  <BadgeWithTooltip 
                    key={uniqueId} 
                    badge={badge}
                    isOpen={activeTooltipId === uniqueId}
                    onToggle={() => toggleTooltip(uniqueId)}
                    onClose={() => setActiveTooltipId(null)}
                  />
                );
              })}
              
              {post.badges.length > 3 && (
                 <span className="more-badges-indicator">+{post.badges.length - 3}</span>
              )}
            </div>
          )}

          <span className="post-dot">•</span>
          <span className="post-time">{post.time}</span>

          <button 
            type="button" 
            className="post-report-btn" 
            title="Denunciar publicação"
            onClick={handleReport}
          >
            <FlagIcon size={16} weight="regular" />
          </button>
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
                    
                    {comment.badges && comment.badges.length > 0 && (
                      <div className="post-author-badges">
                        {comment.badges.slice(0, 3).map((badge, index) => {
                          const uniqueId = `comment-${comment.id}-badge-${index}`;
                          return (
                            <BadgeWithTooltip 
                              key={uniqueId} 
                              badge={badge}
                              isOpen={activeTooltipId === uniqueId}
                              onToggle={() => toggleTooltip(uniqueId)}
                              onClose={() => setActiveTooltipId(null)}
                            />
                          );
                        })}
                      </div>
                    )}

                    <span className="post-dot">•</span>
                    <span className="comment-time">{comment.time}</span>

                    <button 
                      type="button" 
                      className="post-report-btn" 
                      title="Denunciar comentário"
                      onClick={() => handleReportComment(comment.id)}
                    >
                      <FlagIcon size={14} weight="regular" />
                    </button>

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
                  ref={textareaRef}
                  placeholder="Escreva sua resposta..." 
                  autoFocus
                  rows={1} 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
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