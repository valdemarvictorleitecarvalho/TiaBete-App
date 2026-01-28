import { useState, useRef, useEffect } from "react";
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
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Hook para auto-resize e reset do input (da nossa conversa anterior)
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

  return (
    <article className="post">
      {/* Avatar do Usuário */}
      {post.avatar ? (
        <img src={post.avatar} alt={post.author} className="post-avatar" />
      ) : (
        <div className="post-avatar-fallback">
          <UserIcon size={24} weight="duotone" className="avatar-fallback-icon" />
        </div>
      )}

      <div className="post-body">
        
        {/* HEADER DO POST COM BADGES */}
        <div className="post-header">
          <span className="post-author">{post.author}</span>

          {/* Renderização das Badges (Máximo 3) */}
          {post.badges && post.badges.length > 0 && (
            <div className="post-author-badges">
              {post.badges.map((badge, index) => (
                <div 
                  key={index} 
                  className="mini-badge"
                  style={{ '--badge-color': badge.color } as React.CSSProperties}
                  title={badge.title} // Tooltip nativo ao passar o mouse
                >
                  {/* Assumindo que badge.icon é um componente Phosphor */}
                  <badge.icon weight="fill" className="mini-badge-icon" />
                </div>
              ))}
            </div>
          )}

          <span className="post-dot">•</span>
          <span className="post-time">{post.time}</span>
        </div>

        <p className="post-content">{post.content}</p>

        {/* AÇÕES DO POST */}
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

        {/* LISTA DE COMENTÁRIOS */}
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
                    
                    {/* Badges nos Comentários também (Opcional, mas recomendado) */}
                    {comment.badges && comment.badges.length > 0 && (
                      <div className="post-author-badges">
                        {comment.badges.map((badge, index) => (
                          <div 
                            key={index} 
                            className="mini-badge"
                            style={{ '--badge-color': badge.color } as React.CSSProperties}
                          >
                            <badge.icon weight="fill" className="mini-badge-icon" />
                          </div>
                        ))}
                      </div>
                    )}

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

        {/* INPUT DE RESPOSTA */}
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