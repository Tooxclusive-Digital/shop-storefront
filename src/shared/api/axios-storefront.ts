import Axios from "axios";
import { previewHeadersFromCookies } from "@/features/preview/preview-cookies";

export const storefrontAxios = Axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
});

storefrontAxios.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const host = window.location.host;

      if (host) {
        config.headers["X-Store-Host"] = host;
      }
      for (const [name, value] of Object.entries(previewHeadersFromCookies())) {
        config.headers[name] = value;
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);
