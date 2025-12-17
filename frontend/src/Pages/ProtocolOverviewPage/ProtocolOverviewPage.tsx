import { useEffect, useState } from "react";
import type { Protocol } from "./types";
import './ProtocolOverviewPage.css';
import { Link } from "react-router";

export default function ProtocolOverviewPage() {
    const [protocols, setProtocols] = useState<Protocol[]>([])
    const formatter = new Intl.DateTimeFormat("de-DE");

    const thing: Protocol = {
        id: 42,
        comment: "foobar",
        date: new Date(),
        user: { name: "Tom", id: 42 },
        data: { chapters: [], data: [{ chapter: '12.34', type: 'text', name: 'footitle', value: 'foobar123value' }] }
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
                            <td>{x.data.data.filter(x => (x.type == "checkBox" && x.checked) ||
                                (x.type == "number" && x.value != undefined) ||
                                (x.type == "text" && x.value != undefined)).length} / {x.data.data.length}</td>
                            <td>{x.user.name}</td>
                            <td>{x.comment}</td>
                            <td>
                                <Link to={`/protocol/${x.id}`}> clickmich </Link>
                            </td>
                        </tr>
                    )
                }
            </tbody>
        </table>
    )
}