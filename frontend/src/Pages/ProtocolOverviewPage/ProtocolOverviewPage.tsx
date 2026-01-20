import { useEffect, useState } from "react";
import type { Protocol } from "./types";
import './ProtocolOverviewPage.css';
import { getProtocols } from "../../features/protocol/protocolApi";
import { GenericTable, type ColumnDefinition } from "../../features/table/GenericTable";
import { Link } from "react-router";


export default function ProtocolOverviewPage() {
    const [protocols, setProtocols] = useState<Protocol[]>([])

    useEffect(() => {
        const controller = new AbortController();
        getProtocols(controller)
            .then(data => setProtocols(data))

        return () => controller.abort()
    }, [])

    const formatter = new Intl.DateTimeFormat("de-DE");
    const columns: ColumnDefinition<Protocol>[] = [
        {
            header: 'ID',
            accessor: (x) => x.id.toString(),
        },
        {
            header: 'Datum',
            accessor: (x) => formatter.format(new Date(x.date)),
        }, {
            header: 'Prüfschritte i.O.',
            accessor: (x: Protocol) => `${x.data.data.filter(isFilled).length} / ${x.data.data.length}`,
        }, {
            header: 'Person',
            accessor: (x: Protocol) => x.User.name,
        }, {
            header: 'Kommentar',
            accessor: (x: Protocol) => x.data.comment,
        }, {
            header: 'Link',
            accessor: (x: Protocol) => <Link to={`./${x.id}`}>view</Link>,
        }
    ];

    return (
        <GenericTable rows={protocols} columns={columns} />
    )
}

export function isFilled(protocol: Protocol["data"]["data"][0]) {
    if (protocol.type == 'checkBox') {
        return protocol.checked
    }
    if (protocol.type == "number") {
        return protocol.value != undefined
    }
    if (protocol.type == "text") {
        return protocol.value != undefined
    }
}