const publicBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
const serverBase = process.env.API_SERVER_BASE_URL ?? publicBase;

export const API_BASE_URL =
  typeof window === "undefined" ? serverBase : publicBase;
