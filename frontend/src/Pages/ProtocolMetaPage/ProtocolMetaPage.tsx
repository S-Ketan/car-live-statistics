import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { getProtocol, updateProtocol } from "../../features/protocol/protocolApi";
import type { Protocol } from "../ProtocolOverviewPage/types";
import UserSelector from "../../features/users/UserSelector";
import './ProtocolMetaPage.css';
import { useStateContext } from "../../Contexts/ContextProvider";

type ChapterID = Protocol['data']['chapters'][0]['identifier'];
type FieldType = Protocol['data']['data'][0]['type'];

export function ProtocolMetaPage() {
    const params = useParams<'id'>();
    const [protocol, setProtocol] = useState<Protocol>(undefined as unknown as Protocol);
    const [error, setError] = useState<string | undefined>('');
    const navigate = useNavigate();
    const { token } = useStateContext();

    useEffect(() => {
        const controller = new AbortController()
        getProtocol(+params.id!, token, controller)
            .then(data => {
                if (!data) {
                    setError('unknown error');
                    return;
                }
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

    const addChapter = () => {
        const lastId = protocol.data.chapters.at(-1)?.identifier.split('.').map(Number) as number[];
        const id = `${lastId[0]}.${1 + lastId[1]}` as ChapterID;
        setProtocol(x => ({
            ...x,
            data: {
                ...x.data,
                chapters: [
                    ...x.data.chapters,
                    { identifier: id, name: "---" },
                ]
            }
        }));
    };

    const addField = (chapterId: ChapterID) => {
        setProtocol(x => ({
            ...x,
            data: {
                ...x.data,
                data: [
                    ...x.data.data,
                    {
                        type: "text",
                        name: "---",
                        value: "",
                        chapter: chapterId,
                    }
                ]
            }
        }));
    };

    const deleteChapter = (chapterId: ChapterID) => {
        setProtocol(x => ({
            ...x,
            data: {
                ...x.data,
                chapters: x.data.chapters.filter(c => c.identifier !== chapterId),
                data: x.data.data.filter(f => f.chapter !== chapterId),
            }
        }));
    };

    const deleteField = (field: Protocol['data']['data'][0]) => {
        setProtocol(x => ({
            ...x,
            data: {
                ...x.data,
                data: x.data.data.filter(f => f !== field),
            }
        }));
    };

    async function updateProtocolInternal(shouldGoBack: boolean = false) {
        updateProtocol(protocol!, token) // intentionally no abortController because edit should happen for sure and not be some sort of partial
            .then(() => {
                setError(undefined);
                if (shouldGoBack) {
                    goBack()
                }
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

    function goBack() {
        navigate('/protocol/' + protocol.id);
    }

    return (
        <div className="protocol-meta-container">
            <div className="protocol-meta-header">
                <h2>Protokollpunkte bearbeiten</h2>
            </div>

            <div className="protocol-meta-info">
                <UserSelector selectedUserId={protocol.userId} />
                <p>Kommentar: {protocol.data.comment}</p>
            </div>

            <div className="protocol-meta-main-actions">
                <button className="protocol-meta-add-chapter" onClick={addChapter}>Kapitel hinzufügen</button>
            </div>

            <div className="protocol-meta-controls">
                <button className="protocol-meta-btn-back" onClick={goBack}>Zurück</button>
                <button className="protocol-meta-btn-save" onClick={() => updateProtocolInternal(true)}>Speichern & Zurück</button>
                <button className="protocol-meta-btn-apply" onClick={() => updateProtocolInternal(false)}>Übernehmen</button>
            </div>

            <div className="protocol-meta-chapters">
                {protocol.data.chapters
                    .sort((a, b) => a.identifier.localeCompare(b.identifier, undefined, { 'numeric': true }))
                    .map((chapter) => {
                        return (
                            <details className="protocol-meta-chapter" open key={chapter.identifier}>
                                <summary className="protocol-meta-chapter-summary">
                                    <input
                                        className="protocol-meta-chapter-id-input"
                                        value={chapter.identifier}
                                        onChange={e => {
                                            if (!e.target.value.match(/^\d*\.\d*$/)) {
                                                return;
                                            }
                                            const value = e.target.value as ChapterID
                                            setProtocol(x => ({
                                                ...x,
                                                data: {
                                                    ...x.data,
                                                    chapters: x.data.chapters.map(y => y.identifier === chapter.identifier ? { ...y, identifier: value } : y),
                                                    data: x.data.data.map(y => y.chapter == chapter.identifier ? { ...y, chapter: value } : y)
                                                }
                                            }));
                                        }}
                                    />
                                    <input
                                        className="protocol-meta-chapter-name-input"
                                        value={chapter.name}
                                        onChange={e => {
                                            setProtocol(p => ({
                                                ...p,
                                                data: {
                                                    ...p.data,
                                                    chapters: p.data.chapters.map(c =>
                                                        c.identifier === chapter.identifier
                                                            ? { ...c, name: e.target.value }
                                                            : c
                                                    )
                                                }
                                            }));
                                        }}
                                    />
                                    <button className="protocol-meta-chapter-delete-btn" onClick={() => deleteChapter(chapter.identifier)}>
                                        Löschen
                                    </button>
                                </summary>

                                <div className="protocol-meta-chapter-content">
                                    <button className="protocol-meta-add-field-btn" onClick={() => addField(chapter.identifier)}>
                                        Punkt hinzufügen
                                    </button>
                                    <div className="protocol-meta-fields">
                                        {protocol.data.data.filter(
                                            f => f.chapter === chapter.identifier
                                        ).map((field, idx) => {
                                            return (
                                                <div
                                                    className="protocol-meta-field"
                                                    key={chapter.identifier + idx}
                                                >
                                                    <input
                                                        className="protocol-meta-field-name-input"
                                                        value={field.name}
                                                        onChange={e => {
                                                            setProtocol(p => ({
                                                                ...p,
                                                                data: {
                                                                    ...p.data,
                                                                    data: p.data.data.map((f) =>
                                                                        f === field ? { ...f, name: e.target.value } : f
                                                                    )
                                                                }
                                                            }));
                                                        }}
                                                    />

                                                    <select
                                                        className="protocol-meta-field-type-select"
                                                        value={field.type}
                                                        onChange={e => {
                                                            const type = e.target.value as FieldType;
                                                            setProtocol(p => ({
                                                                ...p,
                                                                data: {
                                                                    ...p.data,
                                                                    data: p.data.data.map((f) =>
                                                                        f === field
                                                                            ? type === "checkBox"
                                                                                ? { ...f, type, checked: false }
                                                                                : type === "number"
                                                                                    ? { ...f, type, value: 0 }
                                                                                    : { ...f, type, value: "" }
                                                                            : f
                                                                    )
                                                                }
                                                            }));
                                                        }}
                                                    >
                                                        <option value="text">text</option>
                                                        <option value="number">number</option>
                                                        <option value="checkBox">checkbox</option>
                                                    </select>
                                                    <button className="protocol-meta-field-delete-btn" onClick={() => deleteField(field)}>
                                                        Löschen
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </details>
                        );
                    })}
            </div>
        </div>
    );
}
