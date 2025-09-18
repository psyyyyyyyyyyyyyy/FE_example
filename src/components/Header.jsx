import { useState } from "react";
import styles from "./Header.module.css";

const categories = ["전체", "풍경", "음식", "인물", "여행", "일상"];

const Header = ({
  selectedCategory,
  onCategoryChange,
  onShowPostForm,
  user,
  onShowLogin,
  onLogout,
}) => {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <h1 className={styles.title}>게시판</h1>

        <nav className={styles.navigation}>
          <div className={styles.categories}>
            {categories.map((category) => (
              <button
                key={category}
                className={`${styles.categoryBtn} ${
                  selectedCategory === category ? styles.active : ""
                }`}
                onClick={() => onCategoryChange(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className={styles.rightSection}>
            <button className={styles.writeBtn} onClick={onShowPostForm}>
              글쓰기
            </button>

            {user ? (
              <div className={styles.userSection}>
                <span className={styles.username}>👤 {user.username}</span>
                <button className={styles.logoutBtn} onClick={onLogout}>
                  로그아웃
                </button>
              </div>
            ) : (
              <button className={styles.loginBtn} onClick={onShowLogin}>
                로그인
              </button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
