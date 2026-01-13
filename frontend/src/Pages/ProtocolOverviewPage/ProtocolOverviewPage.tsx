import { useEffect, useState, type JSX } from "react";
import type { Protocol } from "./types";
import './ProtocolOverviewPage.css';
import { getProtocols } from "../../features/protocol/protocolApi";
import { ProtocolTable } from "../../features/protocol/table/ProtocolTable";

export default function ProtocolOverviewPage() {
    const [protocols, setProtocols] = useState<Protocol[]>([])

    useEffect(() => {
        const controller = new AbortController();
        getProtocols(controller)
            .then(data => setProtocols(data))

        return () => controller.abort()
    }, [])

    return (
        <ProtocolTable protocols={protocols} />
    )
}

