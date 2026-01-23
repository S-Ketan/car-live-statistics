import { useEffect, useState } from "react"
import type { Protocol } from "../ProtocolOverviewPage/types";
import { Link, useNavigate, useParams } from "react-router";
import './ProtocolPage.css';
import { deleteProtocol, duplicateProtocol, getProtocol, updateProtocol } from "../../features/protocol/protocolApi";
import { assertUnreachable } from "../../features/utils";
import UserSelector from "../../features/users/UserSelector";
import ProtocolFormField from "./FormField";
import { isFilled } from "../ProtocolOverviewPage/ProtocolOverviewPage";
import { useStateContext } from "../../Contexts/ContextProvider";
import { AttachmentPreview } from "../../Components/AttachmentPreview";

type sortType = 'normal' | 'missing'

export default function ProtocolPage() {
    const params = useParams<'id'>();
    const [protocol, setProtocol] = useState<Protocol | undefined>();
    const [error, setError] = useState<string | undefined>('');
    const [sort, setSort] = useState<sortType>('normal');
    const navigate = useNavigate();
    const { token } = useStateContext();

    useEffect(() => {
        const controller = new AbortController()
        getProtocol(+params.id!, token, controller)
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

    function changeSort() {
        if (sort == 'missing') {
            setSort('normal');
        } else if (sort == 'normal') {
            setSort('missing');
        } else {
            assertUnreachable(sort);
        }
        console.log('sort is currently', sort);

    }
    let children;
    if (sort == 'missing') {
        children = (<>
            <details open>
                <summary>unvollständige Prüfschritte</summary>
                <div className="protocol-details-content">
                    {protocol.data.data
                        .filter(x => !isFilled(x))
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

                            const chapter = protocol.data.chapters.filter(chapter => chapter.identifier == x.chapter)[0]
                            return (<ProtocolFormField key={x.chapter + '-' + idx} item={x} onChange={handleChange} customTitle={chapter.name} />)
                        })}
                </div>
            </details>
            <details open>
                <summary>geprüfte Prüfschritte</summary>
                <div className="protocol-details-content">
                    {protocol.data.data
                        .filter(x => isFilled(x))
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
                            const chapter = protocol.data.chapters.filter(chapter => chapter.identifier == x.chapter)[0]

                            return (<ProtocolFormField key={x.chapter + '-' + idx} item={x} onChange={handleChange} customTitle={chapter.name} />)
                        })}
                </div>
            </details>
        </>)
    } else if (sort == 'normal') {
        children = protocol.data.chapters.map(chapter => {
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

                                return <ProtocolFormField key={x.chapter + '-' + idx} item={x} onChange={handleChange} />;
                            })}
                    </div>
                </details>
            );
        })
    } else {
        assertUnreachable(sort);
    }

    return (
        <form className="protocol-page-form" action={updateProtocolInternal}>
            {protocol.attachments.map(attachment => {
                return <AttachmentPreview editable={true} attachment={attachment} />
            })}
            <div className="protocol-actions">
                <Link to="/protocol">Zurück</Link>
                <button type="button" onClick={duplicateProtocolInternal}>Duplizieren</button>
                <button type="button" onClick={deleteProtocolInternal}>Löschen</button>
                <Link to="meta">Felder bearbeiten</Link>
                <input type="submit" value="Speichern" />
            </div>
            <div className="protocol-header">
                <h2>
                    Protocol id {protocol.id}
                </h2>
                <button type="button" onClick={changeSort}>Sortieren</button>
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

                {children}
            </div>
        </form>
    )
}
