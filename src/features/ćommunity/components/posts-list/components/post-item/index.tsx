import { ArrowBendUpRightIcon, HeartIcon, NewspaperIcon } from "@phosphor-icons/react";
import type { PostItemProps } from "./@types";

import "./post-item.css";

export function PostItem({ post }: Readonly<PostItemProps>) {
  return (
    <article className="post">
      <img
        src={post.avatar}
        alt={post.author}
        className="post-avatar"
      />

      <div className="post-body">
        <div className="post-header">
          <span className="post-author">{post.author}</span>
          <span className="post-dot">•</span>
          <span className="post-time">{post.time}</span>
        </div>

        <p className="post-content">{post.content}</p>

        <div className="post-actions">
          <div className="post-actions-left">
            <button type="button">
              <HeartIcon size={20} />
              <span>{post.likes}</span>
            </button>

            <button type="button">
              <NewspaperIcon size={20} />
              <span>{post.comments}</span>
            </button>
          </div>

          <button type="button">
            <ArrowBendUpRightIcon size={19} />
          </button>
        </div>
      </div>
    </article>
  );
}
