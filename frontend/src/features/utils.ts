export const API_URL = import.meta.env.VITE_API_URL;

export function assertUnreachable(_: never): never {
    throw new Error("Didn't expect to get here");
}