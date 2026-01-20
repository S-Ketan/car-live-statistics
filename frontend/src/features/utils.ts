export const API_URL = import.meta.env.VITE_API_BASE_URL ?? (console.warn("VITE_API_BASE_URL is not defined") , "http://localhost:3000/");

export function assertUnreachable(_: never): never {
    throw new Error("Didn't expect to get here");
}

// Source - https://stackoverflow.com/a/15252131
// modified
export function fuzzySearch(input: string, search: string) {
    const hay = input.toLowerCase()
    let l: string, i = 0, n = -1;
    search = search.toLowerCase();
    // eslint-disable-next-line no-cond-assign
    for (; l = search[i++];) if (!~(n = hay.indexOf(l, n + 1))) return false;
    return true;
};
