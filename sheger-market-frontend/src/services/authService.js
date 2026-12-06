import api from "./api";
export const authService = {
  async login(credentials) {
    return (await api.post("/api/v1/auth/login/", credentials)).data;
  },
  async register(fields) {
    return (await api.post("/api/v1/auth/register/", fields)).data;
  },
  async getProfile() {
    return (await api.get("/api/v1/auth/profile/")).data;
  },
  async refreshToken(refresh) {
    return (await api.post("/api/v1/token/refresh/", { refresh })).data;
  },
  async changePassword(fields) {
    return (await api.post("/api/v1/auth/profile/change-password/", fields))
      .data;
  },
  async logout() {
    const refresh = localStorage.getItem("refreshToken");
    try {
      if (refresh && !refresh.startsWith("mock-"))
        await api.post("/api/v1/auth/logout/", { refresh });
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    }
  },
};
