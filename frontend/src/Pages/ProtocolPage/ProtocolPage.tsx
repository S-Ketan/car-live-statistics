import { useEffect, useState } from "react"
import type { Protocol } from "../ProtocolOverviewPage/types";
import { useParams } from "react-router";
import './ProtocolPage.css';
import { getProtocol } from "../../features/protocol/protocolApi";

export default function ProtocolPage() {
    const params = useParams<'id'>();
    const [protocol, setProtocol] = useState<Protocol | undefined>();
    const [error, setError] = useState<string | undefined>('');

    useEffect(() => {
        const controller = new AbortController()
        getProtocol(+params.id!, controller)
            .then(data => {
                setError(undefined);
                setProtocol(data);
            })
            .catch(err => {
                if (err.statusCode == 404) {
                    setError('nicht gefunden');
                } else {
                    console.error(err)
                    setError(JSON.stringify(err))
                }
            });

        return () => controller.abort()
    }, [params]);

    if (error) {
        return (<p>Fehler beim abrufen vom Protokoll #{params.id}:
            <br />
            {error}
        </p>)
    }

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
                    <label> Nutzer <input type="text" defaultValue={protocol.User.name} /> </label>
                </div>
                <div className="form-group">
                    <label> Datum <input type="text" defaultValue={new Date(protocol.date).toDateString()} /> </label>
                </div>
                <div className="form-group comment-section">
                    <label htmlFor="comment"> Kommentar </label> <textarea id="comment" defaultValue={protocol.data.comment} />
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