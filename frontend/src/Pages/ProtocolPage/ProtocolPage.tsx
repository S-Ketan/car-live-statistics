import { useEffect, useState } from "react"
import type { Protocol } from "../ProtocolOverviewPage/types";
import { useParams } from "react-router";
import './ProtocolPage.css';
import { getProtocol, updateProtocol } from "../../features/protocol/protocolApi";
import { assertUnreachable } from "../../features/utils";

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

    async function updateProtocolInternal() {
        updateProtocol(protocol!)
            .then(() => {
                setError(undefined);
            })
            .catch(err => {
                if (err.statusCode == 404) {
                    setError('nicht gefunden');
                } else {
                    console.error(err)
                    setError(JSON.stringify(err))
                }
            });
    }


    return (
        <form action={updateProtocolInternal}>
            <input type="submit" value="Save" />
            <div className="list">
                <p>
                    Protocol id {protocol.id}
                </p>
                <details open >
                    <summary>
                        Allgemein
                    </summary>
                    <div className="form-group">
                        <label> Nutzer <input type="text"
                            value={protocol.User.name}
                            onChange={e => setProtocol({ ...protocol, User: { ...protocol.User, name: e.target.value }, })} /> </label>
                    </div>
                    <div className="form-group">
                        <label> Datum <input type="date"
                            value={protocol.date.slice(0, 10)}
                            onChange={e => setProtocol({ ...protocol, date: new Date(e.target.value).toISOString() })} />
                        </label>
                    </div>
                    <div className="form-group comment-section">
                        <label htmlFor="comment"> Kommentar
                            <textarea id="comment"
                                value={protocol.data.comment}
                                onChange={e => setProtocol({ ...protocol, data: { ...protocol.data, comment: e.target.value } })} />
                        </label>
                    </div>
                </details>

                {protocol.data.chapters.map(chapter => {
                    return (
                        <details open key={chapter.identifier}>
                            <summary>
                                {chapter.identifier} {chapter.name}
                            </summary>
                            {
                                protocol.data.data
                                    .filter(x => x.chapter == chapter.identifier)
                                    .map((x, idx) => {
                                        const handleChange = (updatedItem: Protocol['data']['data'][0]) => {
                                            setProtocol({
                                                ...protocol,
                                                data: {
                                                    ...protocol.data,
                                                    data: protocol.data.data.map((item, i) => i === idx ? updatedItem : item)
                                                }
                                            });
                                        };

                                        if (x.type == "checkBox") {
                                            return (<div className="form-group" key={x.name}>
                                                <label>
                                                    {x.name}
                                                    <input type="checkbox" checked={x.checked} onChange={e => handleChange({ ...x, checked: e.target.checked })} />
                                                </label>
                                            </div>)
                                        } else if (x.type == "number") {
                                            return (<div className="form-group" key={x.name}>
                                                <label>
                                                    {x.name}
                                                    <input type="number" value={x.value} onChange={e => handleChange({ ...x, value: +e.target.value })} />
                                                </label>
                                            </div>)
                                        } else if (x.type == "text") {
                                            return (<div className="form-group" key={x.name}>
                                                <label>
                                                    {x.name}
                                                    <input type="text" value={x.value} onChange={e => handleChange({ ...x, value: e.target.value })} />
                                                </label>
                                            </div>)
                                        } else {
                                            assertUnreachable(x)
                                        }
                                    })
                            }
                        </details>
                    )
                })}
            </div>
        </form>
    )
}
