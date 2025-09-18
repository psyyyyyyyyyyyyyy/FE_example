import styles from "./VideoPlaceholder.module.css";

const VideoPlaceholder = () => {
  return (
    <div className={styles.placeholder}>
      <svg
        width="100"
        height="100"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.icon}
      >
        <rect
          x="2"
          y="4"
          width="20"
          height="16"
          rx="2"
          stroke="#6c757d"
          strokeWidth="2"
        />
        <path d="M10 9L16 12L10 15V9Z" fill="#6c757d" />
      </svg>
      <p className={styles.text}>동영상 미리보기</p>
    </div>
  );
};

export default VideoPlaceholder;
