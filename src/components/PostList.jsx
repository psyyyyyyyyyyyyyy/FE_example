import PostCard from "./PostCard";
import LoadingSpinner from "./LoadingSpinner";
import styles from "./PostList.module.css";

const PostList = ({
  posts,
  selectedCategory,
  selectedMediaType,
  onPostClick,
  onMediaTypeChange,
  onToggleLike,
  loading = false,
}) => {
  // 1차 필터링: 카테고리
  const categoryFilteredPosts =
    selectedCategory === "전체"
      ? posts
      : posts.filter((post) => post.category === selectedCategory);

  // 2차 필터링: 미디어 타입
  const mediaFilteredPosts = categoryFilteredPosts.filter((post) => {
    if (selectedMediaType === "전체") return true;

    const hasImages = post.files?.some((file) =>
      file.type.startsWith("image/")
    );
    const hasVideos = post.files?.some((file) =>
      file.type.startsWith("video/")
    );

    if (selectedMediaType === "사진") return hasImages;
    if (selectedMediaType === "동영상") return hasVideos;

    return true;
  });

  const sortedPosts = [...mediaFilteredPosts].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>
          {selectedCategory}
          <span className={styles.count}>({sortedPosts.length})</span>
        </h2>

        {selectedCategory !== "전체" && (
          <div className={styles.mediaFilter}>
            {["전체", "사진", "동영상"].map((mediaType) => (
              <button
                key={mediaType}
                className={`${styles.mediaBtn} ${
                  selectedMediaType === mediaType ? styles.active : ""
                }`}
                onClick={() => onMediaTypeChange(mediaType)}
              >
                {mediaType === "전체"
                  ? "모든 미디어"
                  : mediaType === "사진"
                  ? "📷 사진만"
                  : "🎬 동영상만"}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <LoadingSpinner message="게시글을 불러오는 중..." />
      ) : sortedPosts.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>📝</div>
          <h3>
            {selectedMediaType === "사진"
              ? "사진이 없습니다"
              : selectedMediaType === "동영상"
              ? "동영상이 없습니다"
              : "게시글이 없습니다"}
          </h3>
          <p>
            {selectedCategory !== "전체" && selectedMediaType !== "전체"
              ? `${selectedCategory} 카테고리에 ${
                  selectedMediaType === "사진" ? "사진" : "동영상"
                }이 없어요.`
              : "첫 번째 게시글을 작성해보세요!"}
          </p>
        </div>
      ) : (
        <div className={styles.postGrid}>
          {sortedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onClick={onPostClick}
              onToggleLike={onToggleLike}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PostList;
