import { useState, useRef, useEffect } from "react";
import VideoPlaceholder from "./VideoPlaceholder";
import styles from "./PostCard.module.css";

const PostCard = ({ post, onClick, onToggleLike }) => {
  const [imageError, setImageError] = useState(false);
  const [videoThumbnail, setVideoThumbnail] = useState(null);
  const [videoFrameUrl, setVideoFrameUrl] = useState(null);
  const videoRef = useRef(null);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "방금 전";
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days < 7) return `${days}일 전`;

    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "short",
      day: "numeric",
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

  const generateVideoThumbnail = (videoFile) => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      video.addEventListener("loadeddata", () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        video.currentTime = 1; // 1초 지점의 썸네일
      });

      video.addEventListener("seeked", () => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const thumbnail = canvas.toDataURL("image/jpeg");
        resolve(thumbnail);
      });

      video.src = URL.createObjectURL(videoFile);
    });
  };

  useEffect(() => {
    const generateThumbnail = async () => {
      if (post.files && post.files.length > 0) {
        const videoFile = post.files.find(
          (file) => file.type && file.type.startsWith("video/")
        );

        if (videoFile) {
          // 서버에서 제공하는 URL이 있는 경우 (업로드된 동영상)
          if (videoFile.url) {
            // 비디오 엘리먼트를 숨겨진 상태로 생성해서 첫 프레임 캡처
            const hiddenVideo = document.createElement("video");
            hiddenVideo.src = videoFile.url;
            hiddenVideo.crossOrigin = "anonymous";
            hiddenVideo.muted = true;
            hiddenVideo.playsInline = true;

            hiddenVideo.onloadedmetadata = () => {
              hiddenVideo.currentTime = 0.1; // 첫 프레임
            };

            hiddenVideo.onseeked = () => {
              const canvas = document.createElement("canvas");
              canvas.width = hiddenVideo.videoWidth;
              canvas.height = hiddenVideo.videoHeight;
              const ctx = canvas.getContext("2d");
              ctx.drawImage(hiddenVideo, 0, 0);
              setVideoFrameUrl(canvas.toDataURL("image/jpeg"));
            };

            hiddenVideo.onerror = () => {
              // 에러 발생시 URL 직접 사용
              setVideoFrameUrl(videoFile.url);
            };

            hiddenVideo.load();
          }
          // 로컬 파일인 경우 (새로 업로드하는 경우)
          else if (!videoFile.thumbnail) {
            try {
              const thumbnail = await generateVideoThumbnail(videoFile);
              setVideoThumbnail(thumbnail);
            } catch (error) {
              console.log("동영상 썸네일 생성 실패:", error);
            }
          }
        }
      }
    };

    generateThumbnail();
  }, [post.files]);

  const getMainMedia = () => {
    if (!post.files || post.files.length === 0) return null;

    // 이미지 우선 표시 (데모 이미지 url 포함)
    const imageFile = post.files.find(
      (file) => file.type && file.type.startsWith("image/")
    );

    if (imageFile && !imageError) {
      return {
        type: "image",
        src:
          imageFile.url || `http://localhost:8080/api/files/${imageFile.name}`,
        file: imageFile,
      };
    }

    // 동영상이 있으면 썸네일 표시
    const videoFile = post.files.find(
      (file) => file.type && file.type.startsWith("video/")
    );

    if (videoFile) {
      // 우선순위: 1. 비디오 프레임 캡처, 2. 서버 썸네일, 3. 생성된 썸네일, 4. 기본 이미지
      return {
        type: "video",
        src:
          videoFrameUrl ||
          videoFile.thumbnail ||
          videoThumbnail ||
          "/video-placeholder.png",
        file: videoFile,
      };
    }

    return null;
  };

  const hasVideo =
    post.files &&
    post.files.some((file) => file.type && file.type.startsWith("video/"));
  const hasImages =
    post.files &&
    post.files.some((file) => file.type && file.type.startsWith("image/"));
  const mainMedia = getMainMedia();

  const handleLikeClick = (e) => {
    e.stopPropagation(); // 카드 클릭 이벤트 방지
    onToggleLike?.(post.id);
  };

  const handleCommentClick = (e) => {
    e.stopPropagation(); // 카드 클릭 이벤트 방지
    onClick?.(post);
  };

  return (
    <article className={styles.card} onClick={() => onClick?.(post)}>
      {mainMedia ? (
        <div className={styles.mediaContainer}>
          <div className={styles.mediaWrapper}>
            {mainMedia.type === "video" ? (
              <>
                {/* 동영상은 video 태그로 첫 프레임 표시 */}
                <video
                  src={
                    mainMedia.file.url || URL.createObjectURL(mainMedia.file)
                  }
                  className={styles.mediaImage}
                  muted
                  playsInline
                  preload="metadata"
                  onError={(e) => {
                    // 동영상 로드 실패시 이미지 폴백
                    if (
                      mainMedia.src &&
                      mainMedia.src !== "/video-placeholder.png"
                    ) {
                      e.target.style.display = "none";
                      const img = document.createElement("img");
                      img.src = mainMedia.src;
                      img.className = styles.mediaImage;
                      e.target.parentNode.insertBefore(img, e.target);
                    }
                  }}
                />
                {/* 재생 버튼 오버레이 */}
                <div className={styles.playButton}>
                  <span className={styles.playIcon}>▶</span>
                </div>
              </>
            ) : (
              // 이미지는 기존대로
              <img
                src={mainMedia.src}
                alt="게시글 이미지"
                className={styles.mediaImage}
                onError={() => setImageError(true)}
              />
            )}

            {post.files.length > 1 && (
              <div className={styles.fileCount}>+{post.files.length - 1}</div>
            )}

            <div className={styles.mediaOverlay}>
              <div className={styles.mediaIcons}>
                {hasImages && (
                  <span className={styles.mediaIcon}>
                    🖼️{" "}
                    {
                      post.files.filter((f) => f.type.startsWith("image/"))
                        .length
                    }
                  </span>
                )}
                {hasVideo && (
                  <span className={styles.mediaIcon}>
                    🎬{" "}
                    {
                      post.files.filter((f) => f.type.startsWith("video/"))
                        .length
                    }
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.noMedia}>
          <div className={styles.noMediaIcon}>📝</div>
          <span>텍스트 게시글</span>
        </div>
      )}

      <div className={styles.content}>
        <div className={styles.header}>
          <span
            className={styles.category}
            style={{ backgroundColor: getCategoryColor(post.category) }}
          >
            {post.category}
          </span>
          <span className={styles.date}>{formatDate(post.createdAt)}</span>
        </div>

        <h3 className={styles.title}>{post.title}</h3>

        <div className={styles.footer}>
          <div className={styles.author}>
            <span className={styles.authorIcon}>👤</span>
            <span>{post.author}</span>
          </div>

          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statIcon}>👀</span>
              <span>{post.views}</span>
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
              <span>{post.likes}</span>
            </button>
            <button
              className={`${styles.stat} ${styles.commentBtn}`}
              onClick={handleCommentClick}
              title="댓글 보기"
            >
              <span className={styles.statIcon}>💬</span>
              <span>{post.comments}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
