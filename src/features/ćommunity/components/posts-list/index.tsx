import type { PostsListProps } from "./@types";
import { PostItem } from "./components/post-item";

import "./posts-list.css";

export function PostsList({ posts }: Readonly<PostsListProps>) {
  return (
    <section className="posts">
      {posts.map((post, index) => (
        <div key={post.id} style={{ '--i': index } as React.CSSProperties}>
          <PostItem post={post} />
        </div>
      ))}
    </section>
  );
}
