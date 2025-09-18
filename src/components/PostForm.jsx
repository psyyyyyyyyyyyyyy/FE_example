import { useState, useRef } from "react";
import { PostAPI, FileAPI } from "../utils/api";
import styles from "./PostForm.module.css";

const categories = ["풍경", "음식", "인물", "여행", "일상"];

const PostForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    category: "풍경",
    title: "",
    content: "",
    files: [],
  });

  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);

    // 동영상 파일 체크
    const videoFiles = files.filter((file) => file.type.startsWith("video/"));
    const imageFiles = files.filter((file) => file.type.startsWith("image/"));

    // 기존 파일들 체크
    const existingVideoFiles = formData.files.filter((file) =>
      file.type.startsWith("video/")
    );
    const existingImageFiles = formData.files.filter((file) =>
      file.type.startsWith("image/")
    );

    // 동영상 파일 제한 검사
    if (videoFiles.length > 0) {
      if (existingVideoFiles.length > 0) {
        alert(
          "동영상은 1개만 업로드할 수 있습니다. 기존 동영상을 삭제한 후 다시 시도해주세요."
        );
        return;
      }
      if (videoFiles.length > 1) {
        alert("동영상은 1개만 선택할 수 있습니다.");
        return;
      }
      if (existingImageFiles.length > 0) {
        alert(
          "동영상과 이미지를 함께 업로드할 수 없습니다. 동영상만 업로드해주세요."
        );
        return;
      }
    }

    // 이미지 파일과 동영상 파일 혼합 체크
    if (imageFiles.length > 0 && existingVideoFiles.length > 0) {
      alert(
        "동영상과 이미지를 함께 업로드할 수 없습니다. 이미지만 업로드해주세요."
      );
      return;
    }

    setFormData((prev) => ({
      ...prev,
      files: [...prev.files, ...files],
    }));
  };

  const removeFile = (index) => {
    setFormData((prev) => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert("제목을 입력해주세요.");
      return;
    }

    if (formData.files.length === 0) {
      alert("이미지 또는 동영상을 최소 하나 이상 업로드해주세요.");
      return;
    }

    try {
      // 게시글 데이터만으로 먼저 생성
      const postData = {
        category: formData.category,
        title: formData.title,
        content: formData.content,
        author: "사용자",
      };

      // 부모 컴포넌트에 데이터와 파일 전달
      await onSubmit(postData, formData.files);

      // 성공시 폼 초기화
      setFormData({
        category: "풍경",
        title: "",
        content: "",
        files: [],
      });
    } catch (error) {
      console.error("게시글 작성 중 오류:", error);
    }
  };

  const getFilePreview = (file) => {
    if (file.type.startsWith("image/")) {
      return URL.createObjectURL(file);
    }
    return null;
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>새 게시글 작성</h2>
          <button className={styles.closeBtn} onClick={onCancel}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>카테고리</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className={styles.select}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label>제목</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className={styles.input}
              placeholder="제목을 입력하세요"
              required
            />
          </div>

          <div className={styles.field}>
            <label>내용 (선택)</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              className={styles.textarea}
              placeholder="미디어에 대한 설명을 입력하세요 (선택사항)"
              rows="4"
            />
          </div>

          <div className={styles.field}>
            <label>미디어 첨부 (필수)</label>
            <div className={styles.fileSection}>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple={
                  !formData.files.some((file) => file.type.startsWith("video/"))
                }
                accept="image/*,video/*"
                style={{ display: "none" }}
              />
              <button
                type="button"
                className={styles.fileBtn}
                onClick={() => fileInputRef.current?.click()}
              >
                📷 이미지/동영상 선택
              </button>
              <span className={styles.fileInfo}>
                {formData.files.some((file) => file.type.startsWith("video/"))
                  ? "동영상은 1개만 업로드 가능"
                  : "사진 여러 개 또는 동영상 1개 업로드 가능"}
              </span>
            </div>

            {formData.files.length > 0 && (
              <div className={styles.fileList}>
                {formData.files.map((file, index) => (
                  <div key={index} className={styles.fileItem}>
                    {file.type.startsWith("image/") && (
                      <img
                        src={getFilePreview(file)}
                        alt={file.name}
                        className={styles.filePreview}
                      />
                    )}
                    <div className={styles.fileDetails}>
                      <span className={styles.fileName}>{file.name}</span>
                      <span className={styles.fileSize}>
                        ({(file.size / 1024 / 1024).toFixed(2)}MB)
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => removeFile(index)}
                    >
                      삭제
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onCancel}
            >
              취소
            </button>
            <button type="submit" className={styles.submitBtn}>
              작성완료
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostForm;
