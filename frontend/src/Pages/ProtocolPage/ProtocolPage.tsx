import { useEffect, useState } from "react"
import type { Protocol } from "../ProtocolOverviewPage/types";
import { Link, useNavigate, useParams } from "react-router";
import './ProtocolPage.css';
import { deleteProtocol, duplicateProtocol, getProtocol, updateProtocol } from "../../features/protocol/protocolApi";
import { assertUnreachable } from "../../features/utils";
import UserSelector from "../../features/users/UserSelector";

export default function ProtocolPage() {
    const params = useParams<'id'>();
    const [protocol, setProtocol] = useState<Protocol | undefined>();
    const [error, setError] = useState<string | undefined>('');
    const navigate = useNavigate();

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
            .then(x => {
                setError(undefined);
                setProtocol(x)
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

    async function duplicateProtocolInternal() {
        duplicateProtocol(protocol!.id)
            .then(x => {
                if (!x) {
                    setError('unknown error')
                    return
                }


                navigate('/protocol/' + x.id);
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

    async function deleteProtocolInternal() {
        const res = confirm('are you sure that you want to delete this')
        if (!res) {
            return;
        }
        deleteProtocol(protocol!.id)
            .then(() => {
                navigate('/protocol/');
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
        <form className="protocol-page-form" action={updateProtocolInternal}>
            <div className="protocol-actions">
                <button type="button" onClick={duplicateProtocolInternal}>Duplizieren</button>
                <button type="button" onClick={deleteProtocolInternal}>Löschen</button>
                <Link to="meta">Felder bearbeiten</Link>
                <input type="submit" value="Save" />
            </div>
            <div className="protocol-header">
                <h2>
                    Protocol id {protocol.id}
                </h2>
            </div>
            <div className="protocol-content-list">
                <details open>
                    <summary>
                        Allgemein
                    </summary>
                    <div className="protocol-details-content">
                        <UserSelector
                            selectedUserId={protocol.userId}
                            onUserChange={e => setProtocol({ ...protocol, userId: e.id, })}
                        ></UserSelector>
                        <div className="protocol-form-group">
                            <label> Datum <input type="date"
                                value={protocol.date.slice(0, 10)}
                                onChange={e => setProtocol({ ...protocol, date: new Date(e.target.value).toISOString() })} />
                            </label>
                        </div>
                        <div className="protocol-form-group protocol-comment-section">
                            <label htmlFor="comment"> Kommentar
                                <textarea id="comment"
                                    value={protocol.data.comment}
                                    onChange={e => setProtocol({ ...protocol, data: { ...protocol.data, comment: e.target.value } })} />
                            </label>
                        </div>
                    </div>
                </details>

                {protocol.data.chapters.map(chapter => {
                    return (
                        <details open key={chapter.identifier}>
                            <summary>
                                {chapter.identifier} {chapter.name}
                            </summary>
                            <div className="protocol-details-content">
                                {protocol.data.data
                                    .filter(x => x.chapter == chapter.identifier)
                                    .map((x, idx) => {
                                        const handleChange = (updatedItem: Protocol['data']['data'][0]) => {
                                            setProtocol({
                                                ...protocol,
                                                data: {
                                                    ...protocol.data,
                                                    data: protocol.data.data.map((item) => x === item ? updatedItem : item)
                                                }
                                            });
                                        };

                                        if (x.type == "checkBox") {
                                            return (<div className="protocol-form-group" key={x.chapter + '-' + idx}>
                                                <label>
                                                    {x.name}
                                                    <input type="checkbox" checked={x.checked} onChange={e => handleChange({ ...x, checked: e.target.checked })} />
                                                </label>
                                            </div>);
                                        } else if (x.type == "number") {
                                            return (<div className="protocol-form-group" key={x.chapter + '-' + idx}>
                                                <label>
                                                    {x.name}
                                                    <input type="number" value={x.value} onChange={e => handleChange({ ...x, value: +e.target.value })} />
                                                </label>
                                            </div>);
                                        } else if (x.type == "text") {
                                            return (<div className="protocol-form-group" key={x.chapter + '-' + idx}>
                                                <label>
                                                    {x.name}
                                                    <input type="text" value={x.value} onChange={e => handleChange({ ...x, value: e.target.value })} />
                                                </label>
                                            </div>);
                                        } else {
                                            assertUnreachable(x);
                                        }
                                    })}
                            </div>
                        </details>
                    );
                })}
            </div>
        </form>
    )
}
