import { useEffect, useState } from "react"
import type { Protocol } from "../ProtocolOverviewPage/types";
import { useParams } from "react-router";
import './ProtocolPage.css';

export default function ProtocolPage() {
    const params = useParams<'id'>();
    const [protocol, setProtocol] = useState<Protocol>();
    const thing: Protocol = {
        id: 42,
        date: new Date(),
        user: { name: "Tom", id: 42 },
        data: {
            comment: "foobar",
            chapters: [
                { name: "start", identifier: "1.1" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
                { name: "thingy", identifier: "12.34" },
            ], data: [
                { chapter: '1.1', type: 'text', name: 'auto vorhanden', value: 'i.o.' },
                { chapter: '12.34', type: 'text', name: 'footitle', value: 'foobar123value' },
                { chapter: '12.34', type: 'number', name: 'footitle', value: 42 },
                { chapter: '12.34', type: 'checkBox', name: 'footitle', checked: true },
                { chapter: '12.34', type: 'checkBox', name: 'footitle', checked: false },
                { chapter: '12.34', type: 'number', name: 'footitle', value: undefined },
            ]
        }
    };
    useEffect(() => {
        setProtocol(thing)
    }, [])

    if (!protocol) {
        return (
            <p>Keine daten für {params.id}</p>
        )
    }


    return (
        <div className="list">
            <p>
                Protocol id {protocol.id}
            </p>
            <details open >
                <summary>
                    Allgemein
                </summary>
                <div className="form-group">
                    <label> Nutzer <input type="text" defaultValue={protocol.user.name} /> </label>
                </div>
                <div className="form-group">
                    <label> Datum <input type="text" defaultValue={protocol.date.toDateString()} /> </label>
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
                                            <label>
                                                {x.name}
                                                <input type="checkbox" defaultChecked={x.checked} />
                                            </label>
                                        </div>)
                                    } else if (x.type == "number") {
                                        return (<div className="form-group">
                                            <label>
                                                {x.name}
                                                <input type="number" defaultValue={x.value} />
                                            </label>
                                        </div>)
                                    } else if (x.type == "text") {
                                        return (<div className="form-group">
                                            <label>
                                                {x.name}
                                                <input type="text" defaultValue={x.value} />
                                            </label>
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

function assertUnreachable(_: never): never {
    throw new Error("Didn't expect to get here");
}