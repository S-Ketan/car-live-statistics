import type { Protocol } from "../../Pages/ProtocolOverviewPage/types";
import { API_URL } from "../utils";


export async function getProtocol(id: number, controller?: AbortController): Promise<Protocol | undefined> {
    try {
        const res = await fetch(API_URL + 'protocols/' +  id, {signal: controller?.signal})
        return await res.json()
    } catch(e) {
        if(e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return undefined;
        }
        throw e;
    }
}

export async function getProtocols(controller?: AbortController): Promise<Protocol[]> {
    try {
        const res = await fetch(API_URL + 'protocols/', { signal: controller?.signal })
        return await res.json()
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return [];
        }
        throw e;
    }
}