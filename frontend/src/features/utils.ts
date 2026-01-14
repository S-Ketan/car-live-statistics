export const API_URL = import.meta.env.VITE_API_BASE_URL ?? (console.warn("VITE_API_BASE_URL is not defined") , "http://localhost:3000/");

export function assertUnreachable(_: never): never {
    throw new Error("Didn't expect to get here");
}