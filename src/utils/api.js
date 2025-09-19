// API Base URL
const API_BASE_URL = "https://example-6zkg.onrender.com/api";
//const API_BASE_URL = "http://localhost:8080/api";

// API 호출을 위한 유틸리티 함수들
class ApiService {
  // GET 요청
  static async get(endpoint) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error("API GET Error:", error);
      throw error;
    }
  }

  // POST 요청 (JSON)
  static async post(endpoint, data) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error("API POST Error:", error);
      throw error;
    }
  }

  // PUT 요청
  static async put(endpoint, data = null) {
    try {
      const options = {
        method: "PUT",
        headers: {},
      };

      if (data) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(data);
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error("API PUT Error:", error);
      throw error;
    }
  }

  // DELETE 요청
  static async delete(endpoint) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return true;
    } catch (error) {
      console.error("API DELETE Error:", error);
      throw error;
    }
  }

  // 파일 업로드 (FormData)
  static async uploadFile(endpoint, formData) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        body: formData, // Content-Type은 자동으로 설정됨
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error("API File Upload Error:", error);
      throw error;
    }
  }
}

// 게시글 관련 API
export class PostAPI {
  // 모든 게시글 조회
  static async getAllPosts(category = null, mediaType = null, search = null) {
    let endpoint = "/posts";
    const params = new URLSearchParams();

    if (category && category !== "전체") params.append("category", category);
    if (mediaType && mediaType !== "전체")
      params.append("mediaType", mediaType);
    if (search) params.append("search", search);

    if (params.toString()) {
      endpoint += `?${params.toString()}`;
    }

    return await ApiService.get(endpoint);
  }

  // 특정 게시글 조회
  static async getPostById(id) {
    return await ApiService.get(`/posts/${id}`);
  }

  // 게시글 생성
  static async createPost(postData) {
    return await ApiService.post("/posts", postData);
  }

  // 게시글 수정
  static async updatePost(id, postData) {
    return await ApiService.put(`/posts/${id}`, postData);
  }

  // 게시글 삭제
  static async deletePost(id) {
    return await ApiService.delete(`/posts/${id}`);
  }

  // 좋아요 토글
  static async toggleLike(id) {
    return await ApiService.put(`/posts/${id}/like`);
  }

  // 인기 게시글 (조회수)
  static async getPopularPostsByViews() {
    return await ApiService.get("/posts/popular/views");
  }

  // 인기 게시글 (좋아요)
  static async getPopularPostsByLikes() {
    return await ApiService.get("/posts/popular/likes");
  }
}

// 댓글 관련 API
export class CommentAPI {
  // 게시글의 댓글 목록
  static async getComments(postId) {
    return await ApiService.get(`/posts/${postId}/comments`);
  }

  // 댓글 작성
  static async createComment(postId, commentData) {
    return await ApiService.post(`/posts/${postId}/comments`, commentData);
  }

  // 댓글 수정
  static async updateComment(commentId, commentData) {
    return await ApiService.put(`/comments/${commentId}`, commentData);
  }

  // 댓글 삭제
  static async deleteComment(commentId) {
    return await ApiService.delete(`/comments/${commentId}`);
  }

  // 댓글 수 조회
  static async getCommentCount(postId) {
    return await ApiService.get(`/posts/${postId}/comments/count`);
  }
}

// 파일 관련 API
export class FileAPI {
  // 단일 파일 업로드
  static async uploadFile(postId, file) {
    const formData = new FormData();
    formData.append("file", file);
    return await ApiService.uploadFile(`/posts/${postId}/files`, formData);
  }

  // 다중 파일 업로드
  static async uploadFiles(postId, files) {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });
    return await ApiService.uploadFile(
      `/posts/${postId}/files/multiple`,
      formData
    );
  }

  // 게시글의 파일 목록
  static async getFiles(postId) {
    return await ApiService.get(`/posts/${postId}/files`);
  }

  // 파일 삭제
  static async deleteFile(fileId) {
    return await ApiService.delete(`/files/${fileId}`);
  }

  // 파일 URL 생성 (다운로드/조회용)
  static getFileUrl(fileName) {
    //return `${API_BASE_URL}/files/${fileName}`;
    return `https://example-6zkg.onrender.com/api/files/${fileName}`;
  }
}

// 인증 관련 API
export class AuthAPI {
  // 로그인
  static async login(username, password) {
    return await ApiService.post("/auth/login", { username, password });
  }

  // 로그아웃
  static async logout() {
    return await ApiService.post("/auth/logout");
  }

  // 인증 상태 확인
  static async checkAuth(token) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/check`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error("Auth Check Error:", error);
      throw error;
    }
  }
}

export default ApiService;
