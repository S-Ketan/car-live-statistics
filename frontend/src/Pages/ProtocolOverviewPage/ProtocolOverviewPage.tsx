import { useEffect, useState } from "react";
import type { Protocol } from "./types";
import './ProtocolOverviewPage.css';
import { Link } from "react-router";

export default function ProtocolOverviewPage() {
    const [protocols, setProtocols] = useState<Protocol[]>([])
    const formatter = new Intl.DateTimeFormat("de-DE");

    const thing: Protocol = {
        id: 42,
        date: new Date(),
        user: { name: "Tom", id: 42 },
        data: {
            comment: "foobar123", chapters: [], data: [{ chapter: '1.1', type: 'text', name: 'auto vorhanden', value: 'i.o.' },
            { chapter: '12.34', type: 'text', name: 'footitle', value: 'foobar123value' },
            { chapter: '12.34', type: 'number', name: 'footitle', value: 42 },
            { chapter: '12.34', type: 'checkBox', name: 'footitle', checked: true },
            { chapter: '12.34', type: 'checkBox', name: 'footitle', checked: false },
            { chapter: '12.34', type: 'number', name: 'footitle', value: undefined },]
        }
    };

    useEffect(() => {
        setProtocols(new Array(10).fill(thing))
    }, [])

    return (
        <table>
            <thead>
                <tr>
                    <th>Datum</th>
                    <th>Prüfschritte i.O.</th>
                    <th>Person</th>
                    <th>Kommentar</th>
                </tr>
            </thead>
            <tbody>
                {
                    protocols.map(x =>
                        <tr>
                            <td>{formatter.format(x.date)}</td>
                            <td>{x.data.data.filter(isFilled).length} / {x.data.data.length}</td>
                            <td>{x.user.name}</td>
                            <td>{x.data.comment}</td>
                            <td>
                                <Link to={`/protocol/${x.id}`}> klickmich </Link>
                            </td>
                        </tr>
                    )
                }
            </tbody>
        </table>
    )
}

function isFilled(protocol: Protocol["data"]["data"][0]) {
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