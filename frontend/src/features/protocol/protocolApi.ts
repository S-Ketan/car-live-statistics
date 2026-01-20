import type { Protocol } from "../../Pages/ProtocolOverviewPage/types";
import { API_URL } from "../utils";


export async function getProtocol(id: number, controller?: AbortController): Promise<Protocol | undefined> {
    try {
        const res = await fetch(API_URL + '/protocols/' + id, { signal: controller?.signal })
        if (!res.ok) {
            throw await res.json()
        }
        return await res.json()
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return undefined;
        }
        throw e;
    }
}

export async function getProtocols(controller?: AbortController): Promise<Protocol[]> {
    try {
        const res = await fetch(API_URL + '/protocols', { signal: controller?.signal })
        return await res.json()
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return [];
        }
        throw e;
    }
}

export async function createProtocol(protocol: Protocol, controller?: AbortController): Promise<Protocol | undefined> {
    try {
        const res = await fetch(API_URL + '/protocols', { signal: controller?.signal, method: 'POST', body: JSON.stringify(protocol) })
        return await res.json()
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return undefined;
        }
        throw e;
    }
}

export async function updateProtocol(protocol: Protocol, controller?: AbortController): Promise<Protocol | undefined> {
    const copy: Partial<typeof protocol> = { ...protocol };
    delete copy.id;
    delete copy.User;
    try {
        const res = await fetch(API_URL + '/protocols/' + protocol.id, {
            signal: controller?.signal,
            method: 'PATCH',
            body: JSON.stringify(copy),
            headers: {
                "Content-Type": "application/json"
            }
        })
        return await res.json()
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return undefined;
        }
        throw e;
    }
}

export async function duplicateProtocol(id: number, controller?: AbortController): Promise<Protocol | undefined> {
    try {
        const res = await fetch(API_URL + '/protocols/' + id, { signal: controller?.signal, method: 'COPY' })
        return await res.json()
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return undefined;
        }
        throw e;
    }
}

export async function deleteProtocol(id: number, controller?: AbortController): Promise<void> {
    try {
        await fetch(API_URL + '/protocols/' + id, { signal: controller?.signal, method: 'DELETE' });
        return;
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            return;
        }
        throw e;
    }
}
