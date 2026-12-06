import axios from "axios";
const baseURL = import.meta.env.VITE_API_BASE_URL || "";
const api = axios.create({ baseURL, timeout: 8000 });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (
    token &&
    !token.startsWith("mock-") &&
    !config.url.includes("/auth/login/") &&
    !config.url.includes("/auth/register/") &&
    !(
      config.method === "get" &&
      /^\/api\/v1\/products\/(products\/(?:\d+\/)?|categories\/)$/.test(
        config.url,
      )
    )
  )
    config.headers.Authorization = "Bearer " + token;
  return config;
});
let refreshing;
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const refresh = localStorage.getItem("refreshToken");
    if (
      error.response?.status === 401 &&
      config?.headers.Authorization &&
      refresh &&
      !config._retry &&
      !config.url.includes("/token/refresh/")
    ) {
      config._retry = true;
      refreshing ??= axios
        .post(
          baseURL + "/api/v1/token/refresh/",
          { refresh },
          { timeout: 8000 },
        )
        .then(({ data }) => {
          localStorage.setItem("accessToken", data.access);
          if (data.refresh) localStorage.setItem("refreshToken", data.refresh);
        })
        .finally(() => {
          refreshing = null;
        });
      await refreshing;
      return api(config);
    }
    const body = error.response?.data;
    if (!error.response)
      error.message =
        "The market server could not be reached. Please try again.";
    else if (body && typeof body === "object")
      error.message = Object.entries(body)
        .map(
          ([key, value]) =>
            (["error", "detail", "non_field_errors"].includes(key)
              ? ""
              : key.replaceAll("_", " ") + ": ") +
            (typeof value === "string"
              ? value
              : Array.isArray(value)
                ? value
                    .map((v) => (typeof v === "string" ? v : JSON.stringify(v)))
                    .join(" ")
                : JSON.stringify(value)),
        )
        .join(" ");
    return Promise.reject(error);
  },
);
export default api;
