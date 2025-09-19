import { useState, useEffect } from "react";
import Header from "./components/Header";
import PostForm from "./components/PostForm";
import PostList from "./components/PostList";
import PostDetail from "./components/PostDetail";
import LoginModal from "./components/LoginModal";
import { PostAPI, CommentAPI, FileAPI, AuthAPI } from "./utils/api";
import "./App.css";

function App() {
  const [selectedCategory, setSelectedCategory] = useState("전체");
  const [selectedMediaType, setSelectedMediaType] = useState("전체");
  const [showPostForm, setShowPostForm] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  // 인증 관련 상태
  const [user, setUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginContext, setLoginContext] = useState(null); // 로그인 후 실행할 작업

  // 앱 시작 시 저장된 로그인 정보 확인
  useEffect(() => {
    checkSavedAuth();
  }, []);

  // 게시글 목록 로드
  useEffect(() => {
    loadPosts();
  }, [selectedCategory, selectedMediaType]);

  // 저장된 인증 정보 확인
  const checkSavedAuth = async () => {
    try {
      const savedToken = localStorage.getItem("authToken");
      const savedUsername = localStorage.getItem("username");

      if (savedToken && savedUsername) {
        // 토큰 유효성 검사
        const response = await AuthAPI.checkAuth(savedToken);
        if (response.success) {
          setUser({
            username: savedUsername,
            token: savedToken,
          });
        } else {
          // 토큰이 유효하지 않으면 로컬 스토리지에서 제거
          localStorage.removeItem("authToken");
          localStorage.removeItem("username");
        }
      }
    } catch (error) {
      console.error("인증 확인 실패:", error);
      localStorage.removeItem("authToken");
      localStorage.removeItem("username");
    }
  };

  const loadPosts = async () => {
    setLoading(true);
    try {
      const postsData = await PostAPI.getAllPosts(
        selectedCategory,
        selectedMediaType === "전체" ? null : selectedMediaType
      );
      setPosts(postsData || []);
    } catch (error) {
      console.error("게시글 로딩 실패:", error);
      // 에러 발생 시 빈 배열로 설정
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSelectedMediaType("전체"); // 카테고리 변경 시 미디어 타입 초기화
  };

  const handleMediaTypeChange = (mediaType) => {
    setSelectedMediaType(mediaType);
  };

  const handleShowPostForm = () => {
    // 로그인 확인
    if (!user) {
      setLoginContext({ type: "write" });
      setShowLoginModal(true);
      return;
    }

    setShowPostForm(true);
  };

  const handleClosePostForm = () => {
    setShowPostForm(false);
  };

  const handleSubmitPost = async (postData, files) => {
    try {
      // 1. 먼저 게시글 생성
      const createdPost = await PostAPI.createPost({
        category: postData.category,
        title: postData.title,
        content: postData.content,
        author: postData.author,
      });

      // 2. 파일이 있으면 업로드
      if (files && files.length > 0) {
        try {
          if (files.length === 1) {
            await FileAPI.uploadFile(createdPost.id, files[0]);
          } else {
            await FileAPI.uploadFiles(createdPost.id, files);
          }
        } catch (fileError) {
          console.error("파일 업로드 실패:", fileError);
          alert("게시글은 생성되었지만 파일 업로드에 실패했습니다.");
        }
      }

      setShowPostForm(false);

      // 새 글을 작성한 카테고리로 자동 전환
      if (postData.category !== selectedCategory) {
        setSelectedCategory(postData.category);
      } else {
        // 같은 카테고리면 목록 새로고침
        loadPosts();
      }
    } catch (error) {
      console.error("게시글 작성 실패:", error);
      alert(
        "게시글 작성에 실패했습니다. 백엔드 서버가 실행 중인지 확인해주세요."
      );
    }
  };

  const handlePostClick = async (post) => {
    // 로그인 확인
    if (!user) {
      setLoginContext({ type: "detail", post });
      setShowLoginModal(true);
      return;
    }

    try {
      // API로 상세 조회 (조회수 자동 증가)
      const detailPost = await PostAPI.getPostById(post.id);
      setSelectedPost(detailPost);

      // 로컬 상태도 업데이트
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id ? { ...p, views: detailPost.views } : p
        )
      );
    } catch (error) {
      console.error("게시글 상세 조회 실패:", error);
      // 에러가 발생해도 기본 데이터로 상세 페이지 열기
      setSelectedPost(post);
    }
  };

  const handleClosePostDetail = () => {
    setSelectedPost(null);
  };

  const handleToggleLike = async (postId) => {
    // 로그인 확인
    if (!user) {
      setLoginContext({ type: "like", postId });
      setShowLoginModal(true);
      return;
    }

    try {
      const result = await PostAPI.toggleLike(postId);

      // 로컬 상태 업데이트
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id === postId) {
            return {
              ...post,
              likes: result.likes,
              isLiked: result.isLiked,
            };
          }
          return post;
        })
      );

      // 선택된 포스트도 업데이트
      if (selectedPost && selectedPost.id === postId) {
        setSelectedPost({
          ...selectedPost,
          likes: result.likes,
          isLiked: result.isLiked,
        });
      }
    } catch (error) {
      console.error("좋아요 처리 실패:", error);
      alert("좋아요 처리에 실패했습니다.");
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await PostAPI.deletePost(postId);

      // 로컬 상태에서 게시물 제거
      setPosts((prev) => prev.filter((post) => post.id !== postId));

      // 선택된 포스트가 삭제된 포스트라면 닫기
      if (selectedPost && selectedPost.id === postId) {
        setSelectedPost(null);
      }

      alert("게시물이 삭제되었습니다.");
    } catch (error) {
      console.error("게시물 삭제 실패:", error);
      alert("게시물 삭제에 실패했습니다.");
    }
  };

  const handleAddComment = async (postId, comment) => {
    // 로그인 확인
    if (!user) {
      setLoginContext({ type: "comment", postId, comment });
      setShowLoginModal(true);
      return;
    }

    try {
      const commentData = {
        author: user.username, // 로그인한 사용자명 사용
        content: comment,
      };

      const newComment = await CommentAPI.createComment(postId, commentData);

      // 로컬 상태 업데이트
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id === postId) {
            const updatedCommentList = [
              ...(post.commentList || []),
              newComment,
            ];
            return {
              ...post,
              comments: post.comments + 1,
              commentList: updatedCommentList,
            };
          }
          return post;
        })
      );

      // 선택된 포스트도 업데이트
      if (selectedPost && selectedPost.id === postId) {
        const updatedCommentList = [
          ...(selectedPost.commentList || []),
          newComment,
        ];
        setSelectedPost({
          ...selectedPost,
          comments: selectedPost.comments + 1,
          commentList: updatedCommentList,
        });
      }
    } catch (error) {
      console.error("댓글 작성 실패:", error);
      alert("댓글 작성에 실패했습니다.");
    }
  };

  // 로그인 성공 핸들러
  const handleLoginSuccess = async (userData) => {
    setUser(userData);
    console.log("로그인 성공:", userData);

    // 로그인 후 원래 하려던 작업 실행
    if (loginContext) {
      switch (loginContext.type) {
        case "write":
          setShowPostForm(true);
          break;
        case "detail":
          // 상세보기 실행
          try {
            const detailPost = await PostAPI.getPostById(loginContext.post.id);
            setSelectedPost(detailPost);
            setPosts((prev) =>
              prev.map((p) =>
                p.id === loginContext.post.id
                  ? { ...p, views: detailPost.views }
                  : p
              )
            );
          } catch (error) {
            console.error("게시글 상세 조회 실패:", error);
            setSelectedPost(loginContext.post);
          }
          break;
        case "like":
          // 좋아요 실행
          try {
            const result = await PostAPI.toggleLike(loginContext.postId);
            setPosts((prev) =>
              prev.map((post) => {
                if (post.id === loginContext.postId) {
                  return {
                    ...post,
                    likes: result.likes,
                    isLiked: result.isLiked,
                  };
                }
                return post;
              })
            );
            if (selectedPost && selectedPost.id === loginContext.postId) {
              setSelectedPost({
                ...selectedPost,
                likes: result.likes,
                isLiked: result.isLiked,
              });
            }
          } catch (error) {
            console.error("좋아요 처리 실패:", error);
            alert("좋아요 처리에 실패했습니다.");
          }
          break;
        case "comment":
          // 댓글 작성 실행
          try {
            const commentData = {
              author: userData.username,
              content: loginContext.comment,
            };
            const newComment = await CommentAPI.createComment(
              loginContext.postId,
              commentData
            );
            setPosts((prev) =>
              prev.map((post) => {
                if (post.id === loginContext.postId) {
                  const updatedCommentList = [
                    ...(post.commentList || []),
                    newComment,
                  ];
                  return {
                    ...post,
                    comments: post.comments + 1,
                    commentList: updatedCommentList,
                  };
                }
                return post;
              })
            );
            if (selectedPost && selectedPost.id === loginContext.postId) {
              const updatedCommentList = [
                ...(selectedPost.commentList || []),
                newComment,
              ];
              setSelectedPost({
                ...selectedPost,
                comments: selectedPost.comments + 1,
                commentList: updatedCommentList,
              });
            }
          } catch (error) {
            console.error("댓글 작성 실패:", error);
            alert("댓글 작성에 실패했습니다.");
          }
          break;
      }
      setLoginContext(null); // 컨텍스트 초기화
    }
  };

  // 로그인 모달 표시
  const handleShowLogin = () => {
    setShowLoginModal(true);
  };

  // 로그아웃 핸들러
  const handleLogout = async () => {
    try {
      await AuthAPI.logout();
      localStorage.removeItem("authToken");
      localStorage.removeItem("username");
      setUser(null);
      console.log("로그아웃 완료");
    } catch (error) {
      console.error("로그아웃 실패:", error);
      // 에러가 발생해도 로컬에서는 로그아웃 처리
      localStorage.removeItem("authToken");
      localStorage.removeItem("username");
      setUser(null);
    }
  };

  return (
    <div className="app">
      <Header
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
        onShowPostForm={handleShowPostForm}
        user={user}
        onShowLogin={handleShowLogin}
        onLogout={handleLogout}
      />

      <main className="main">
        <PostList
          posts={posts}
          selectedCategory={selectedCategory}
          selectedMediaType={selectedMediaType}
          onPostClick={handlePostClick}
          onMediaTypeChange={handleMediaTypeChange}
          onToggleLike={handleToggleLike}
          loading={loading}
        />
      </main>

      {showPostForm && (
        <PostForm onSubmit={handleSubmitPost} onCancel={handleClosePostForm} />
      )}

      {selectedPost && (
        <PostDetail
          post={selectedPost}
          onClose={handleClosePostDetail}
          onToggleLike={handleToggleLike}
          onDeletePost={handleDeletePost}
          onAddComment={handleAddComment}
        />
      )}

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => {
          setShowLoginModal(false);
          setLoginContext(null); // 모달 닫을 때 컨텍스트 초기화
        }}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}

export default App;
