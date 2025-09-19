import { useState, useRef } from "react";
import styles from "./PostDetail.module.css";

const PostDetail = ({
  post,
  onClose,
  onToggleLike,
  onAddComment,
  onDeletePost,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [commentText, setCommentText] = useState("");
  const videoRef = useRef(null);

  if (!post) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getCategoryColor = (category) => {
    const colors = {
      풍경: "#28a745",
      음식: "#fd7e14",
      인물: "#e83e8c",
      여행: "#6f42c1",
      일상: "#20c997",
    };
    return colors[category] || "#6c757d";
  };

  const images =
    post.files?.filter((file) => file.type && file.type.startsWith("image/")) ||
    [];
  const videos =
    post.files?.filter((file) => file.type && file.type.startsWith("video/")) ||
    [];

  const currentMedia =
    images.length > 0 ? images[currentImageIndex] : videos[0];
  const isCurrentVideo = currentMedia?.type?.startsWith("video/");

  const handlePrevImage = () => {
    if (images.length > 1) {
      setCurrentImageIndex(
        (prev) => (prev - 1 + images.length) % images.length
      );
    }
  };

  const handleNextImage = () => {
    if (images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }
  };

  const handleVideoPlay = async () => {
    if (videoRef.current) {
      try {
        setIsVideoPlaying(true);
        await videoRef.current.play();
      } catch (error) {
        console.error("동영상 재생 실패:", error);
        setIsVideoPlaying(false);
      }
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleLikeClick = () => {
    onToggleLike?.(post.id);
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (commentText.trim()) {
      onAddComment?.(post.id, commentText.trim());
      setCommentText("");
    }
  };

  const handleDeletePost = () => {
    if (window.confirm("정말로 이 게시물을 삭제하시겠습니까?")) {
      onDeletePost?.(post.id);
      onClose();
    }
  };

  return (
    <div className={styles.overlay} onClick={handleBackdropClick}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span
              className={styles.category}
              style={{ backgroundColor: getCategoryColor(post.category) }}
            >
              {post.category}
            </span>
            <div className={styles.authorInfo}>
              <span className={styles.author}>👤 {post.author}</span>
              <span className={styles.date}>{formatDate(post.createdAt)}</span>
            </div>
          </div>
          <div className={styles.headerRight}>
            <button
              className={styles.deleteBtn}
              onClick={handleDeletePost}
              title="게시물 삭제"
            >
              🗑️
            </button>
            <button className={styles.closeBtn} onClick={onClose}>
              ✕
            </button>
          </div>
        </div>

        <div className={styles.content}>
          {/* 미디어 영역 */}
          <div className={styles.mediaSection}>
            {currentMedia && (
              <div className={styles.mediaContainer}>
                {isCurrentVideo ? (
                  <div className={styles.videoWrapper}>
                    {/* 항상 동일한 video 요소 사용 */}
                    <video
                      ref={videoRef}
                      src={
                        currentMedia.url ||
                        `http://localhost:8080/api/files/${currentMedia.name}`
                      }
                      className={styles.videoPlayer}
                      controls={isVideoPlaying}
                      preload="metadata"
                      onPause={() => setIsVideoPlaying(false)}
                      onEnded={() => setIsVideoPlaying(false)}
                      onLoadedMetadata={() => {
                        // 비디오 로드 완료 시 첫 프레임으로 이동
                        if (videoRef.current && !isVideoPlaying) {
                          videoRef.current.currentTime = 0.1;
                        }
                      }}
                    />

                    {/* 썸네일 오버레이 (재생 중이 아닐 때만) */}
                    {!isVideoPlaying && currentMedia.thumbnail && (
                      <img
                        src={currentMedia.thumbnail}
                        alt="동영상 썸네일"
                        className={styles.videoThumbnailOverlay}
                      />
                    )}

                    {/* 재생 버튼 (재생 중이 아닐 때만) */}
                    {!isVideoPlaying && (
                      <div
                        className={styles.playButton}
                        onClick={handleVideoPlay}
                      >
                        <span className={styles.playIcon}>▶</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <img
                    src={
                      currentMedia.url ||
                      `http://localhost:8080/api/files/${currentMedia.name}`
                    }
                    alt={post.title}
                    className={styles.mainImage}
                  />
                )}

                {/* 이미지 네비게이션 */}
                {images.length > 1 && (
                  <>
                    <button
                      className={styles.navBtn + " " + styles.prevBtn}
                      onClick={handlePrevImage}
                    >
                      ‹
                    </button>
                    <button
                      className={styles.navBtn + " " + styles.nextBtn}
                      onClick={handleNextImage}
                    >
                      ›
                    </button>
                    <div className={styles.imageCounter}>
                      {currentImageIndex + 1} / {images.length}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* 썸네일 갤러리 */}
            {images.length > 1 && (
              <div className={styles.thumbnailGallery}>
                {images.map((image, index) => (
                  <button
                    key={index}
                    className={`${styles.thumbnail} ${
                      index === currentImageIndex ? styles.active : ""
                    }`}
                    onClick={() => setCurrentImageIndex(index)}
                  >
                    <img
                      src={
                        image.url ||
                        `http://localhost:8080/api/files/${image.name}`
                      }
                      alt={`썸네일 ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 텍스트 영역 */}
          <div className={styles.textSection}>
            <h1 className={styles.title}>{post.title}</h1>

            {post.content && (
              <p className={styles.description}>{post.content}</p>
            )}

            <div className={styles.stats}>
              <div className={styles.stat}>
                <span className={styles.statIcon}>👀</span>
                <span>조회 {post.views.toLocaleString()}</span>
              </div>
              <button
                className={`${styles.stat} ${styles.likeBtn} ${
                  post.isLiked ? styles.liked : ""
                }`}
                onClick={handleLikeClick}
                title={post.isLiked ? "좋아요 취소" : "좋아요"}
              >
                <span className={styles.statIcon}>
                  {post.isLiked ? "❤️" : "🤍"}
                </span>
                <span>좋아요 {post.likes.toLocaleString()}</span>
              </button>
              <div className={styles.stat}>
                <span className={styles.statIcon}>💬</span>
                <span>댓글 {post.comments.toLocaleString()}</span>
              </div>
            </div>

            {/* 파일 정보 */}
            {post.files && post.files.length > 0 && (
              <div className={styles.fileInfo}>
                <h3>첨부된 미디어</h3>
                <div className={styles.fileList}>
                  {post.files.map((file, index) => (
                    <div key={index} className={styles.fileItem}>
                      <span className={styles.fileIcon}>
                        {file.type.startsWith("image/") ? "🖼️" : "🎬"}
                      </span>
                      <div className={styles.fileDetails}>
                        <span className={styles.fileName}>{file.name}</span>
                        <span className={styles.fileSize}>
                          {(file.size / 1024 / 1024).toFixed(2)}MB
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 댓글 섹션 */}
            <div className={styles.commentSection}>
              <h3>댓글 ({post.comments})</h3>

              {/* 댓글 작성 폼 */}
              <form
                className={styles.commentForm}
                onSubmit={handleCommentSubmit}
              >
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="댓글을 입력하세요..."
                  className={styles.commentInput}
                  rows="3"
                />
                <button
                  type="submit"
                  className={styles.commentSubmitBtn}
                  disabled={!commentText.trim()}
                >
                  댓글 작성
                </button>
              </form>

              {/* 댓글 목록 */}
              <div className={styles.commentList}>
                {post.commentList && post.commentList.length > 0 ? (
                  post.commentList.map((comment) => (
                    <div key={comment.id} className={styles.commentItem}>
                      <div className={styles.commentHeader}>
                        <span className={styles.commentAuthor}>
                          👤 {comment.author}
                        </span>
                        <span className={styles.commentDate}>
                          {new Date(comment.createdAt).toLocaleDateString(
                            "ko-KR",
                            {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </span>
                      </div>
                      <p className={styles.commentContent}>{comment.content}</p>
                    </div>
                  ))
                ) : (
                  <p className={styles.noComments}>
                    아직 댓글이 없습니다. 첫 번째 댓글을 작성해보세요!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
