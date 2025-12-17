import { useEffect, useState } from "react"
import type { Protocol } from "../ProtocolOverviewPage/types";
import { useParams } from "react-router";
import './ProtocolPage.css';

export default function ProtocolPage() {
    const params = useParams<'id'>();
    const [protocol, setProtocol] = useState<Protocol>();
    const thing: Protocol = {
        id: 42,
        comment: "foobar",
        date: new Date(),
        user: { name: "Tom", id: 42 },
        data: { chapters: [
            { name: "start", identifier: "1.1" },
            { name: "thingy", identifier: "12.34" },
        ], data: [
            { chapter: '1.1', type: 'text', name: 'auto vorhanden', value: 'i.o.' },
            { chapter: '12.34', type: 'text', name: 'footitle', value: 'foobar123value' },
            { chapter: '12.34', type: 'number', name: 'footitle', value: 42 },
            { chapter: '12.34', type: 'checkBox', name: 'footitle', checked: true },
            { chapter: '12.34', type: 'checkBox', name: 'footitle', checked: false },
            { chapter: '12.34', type: 'number', name: 'footitle', value: undefined },
        ] }
    };
    useEffect(() => {
        setProtocol(thing)
    }, [])

    if (!protocol) {
        return (
            <p>Keine daten</p>
        )
    }


    return (
        <div className="list">
            <p>
                Protocol id {params.id}
            </p>
            <details open >
                <summary>
                    Allgemein
                </summary>
                <div className="form-group">
                    <label htmlFor="username"> Nutzer </label> <input id="username" type="text" defaultValue={protocol.user.name} />
                </div>
                <div className="form-group">
                    <label htmlFor="date"> Datum </label> <input id="date" type="text" defaultValue={protocol.date.toDateString()} />
                </div>
                <div className="form-group comment-section">
                    <label htmlFor="comment"> Kommentar </label> <textarea id="comment" defaultValue={protocol.comment} />
                </div>
            </details>

            {protocol.data.chapters.map(chapter => {
                return (
                    <details open>
                        <summary>
                            {chapter.identifier} {chapter.name}
                        </summary>
                        {
                            protocol.data.data
                                .filter(x => x.chapter == chapter.identifier)
                                .map(x => {
                                    if (x.type == "checkBox") {
                                        return (<div className="form-group">
                                            <label htmlFor="input-FIXME-UNIQUE"> {x.name} </label>
                                            <input type="checkbox" id="input-FIXME-UNIQUE" defaultChecked={x.checked} />
                                        </div>)
                                    } else if (x.type == "number") {
                                        return (<div className="form-group">
                                            <label htmlFor="input-FIXME-UNIQUE"> {x.name} </label>
                                            <input type="number" id="input-FIXME-UNIQUE" defaultValue={x.value} />
                                        </div>)
                                    } else if (x.type == "text") {
                                        return (<div className="form-group">
                                            <label htmlFor="input-FIXME-UNIQUE"> {x.name} </label>
                                            <input type="text" id="input-FIXME-UNIQUE" defaultValue={x.value} />
                                        </div>)
                                    } else {
                                        assertUnreachable(x)
                                    }
                                })
                        }
                    </ details>
                )
            })}
        </div>
    )
}

function assertUnreachable(x: never): never {
    throw new Error("Didn't expect to get here");
}