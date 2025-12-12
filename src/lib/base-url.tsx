import { isServer } from "@tanstack/react-query";

export function BaseUrl() {
  if (!isServer) {
    return ``;
  }
  if (process.env.NODE_ENV === "production" && process.env.API_URL) {
    return process.env.API_URL;
  }
  return "http://localhost:3000";
}
