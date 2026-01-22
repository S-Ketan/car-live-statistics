import { apiCall } from "../../api/apiClient";
import type { Protocol } from "../../Pages/ProtocolOverviewPage/types";


export async function getProtocol(id: number, token?: string | null, controller?: AbortController): Promise<Protocol | undefined> {
    try {
        const res = await apiCall('/protocols/' + id, { signal: controller?.signal }, token);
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

export async function getProtocols(token?: string | null, controller?: AbortController): Promise<Protocol[]> {
    try {
        const res = await apiCall('/protocols', { signal: controller?.signal }, token)
        if (!res.ok) {
            return []
        }
        return await res.json()
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return [];
        }
        throw e;
    }
}

export async function createProtocol(protocol: Protocol, token?: string | null, controller?: AbortController): Promise<Protocol | undefined> {
    try {
        const res = await apiCall('/protocols', { signal: controller?.signal, method: 'POST', body: JSON.stringify(protocol) }, token)
        return await res.json()
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return undefined;
        }
        throw e;
    }
}

export async function updateProtocol(protocol: Protocol, token?: string | null, controller?: AbortController): Promise<Protocol | undefined> {
    const copy: Partial<typeof protocol> = { ...protocol };
    delete copy.id;
    delete copy.User;
    try {
        const res = await apiCall('/protocols/' + protocol.id, {
            signal: controller?.signal,
            method: 'PATCH',
            body: JSON.stringify(copy),
            headers: {
                "Content-Type": "application/json"
            }
        }, token)
        return await res.json()
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return undefined;
        }
        throw e;
    }
}

export async function duplicateProtocol(id: number, token?: string | null, controller?: AbortController): Promise<Protocol | undefined> {
    try {
        const res = await apiCall('/protocols/' + id, { signal: controller?.signal, method: 'COPY' }, token)
        return await res.json()
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return undefined;
        }
        throw e;
    }
}

export async function deleteProtocol(id: number, token?: string | null, controller?: AbortController): Promise<void> {
    try {
        await apiCall('/protocols/' + id, { signal: controller?.signal, method: 'DELETE' }, token);
        return;
    } catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            return;
        }
        throw e;
    }
}
