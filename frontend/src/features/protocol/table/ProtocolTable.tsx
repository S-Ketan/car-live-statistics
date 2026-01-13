import type { Protocol } from "../../../Pages/ProtocolOverviewPage/types";
import { ProtocolTableHeader } from "./ProtocolTableHeader";
import { ProtocolTableBody } from "./ProtocolTableBody";
import { Link } from "react-router-dom";
import { use, useEffect, useState, type JSX } from "react";


export interface ColumnDefinition<T> {
    header: string;
    accessor: (x: T) => string | JSX.Element;
};

export function ProtocolTable({ protocols }: { protocols: Protocol[] }) {
    const [protcolsSorted, setProtocolsSorted] = useState<Protocol[]>(protocols);
    const formatter = new Intl.DateTimeFormat("de-DE");
    const [columns, setColumns] = useState<ColumnDefinition<Protocol>[]>([
        {
            header: 'Datum',
            accessor: (x: Protocol) => formatter.format(new Date(x.date)),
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
            accessor: (x: Protocol) => <Link to={`./${x.id}`}>klickmich</Link>,
        }
    ]);

    const [sort, setSort] = useState<{ column: string; direction: 'asc' | 'desc' } | null>(null);

    useEffect(() => {
        console.log(sort);

        if (sort) {
            const col = columns.find(c => c.header === sort.column);
            if (!col) return;
            const sorted = [...protocols].sort((a, b) => {
                const aValue = col.accessor(a);
                const bValue = col.accessor(b);
                if (typeof aValue === 'string' && typeof bValue === 'string') {
                    return sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
                }
                return 0;
            });
            setProtocolsSorted(sorted);
        } else {
            setProtocolsSorted(protocols);
        }
    }, [sort, protocols]);

    return (
        <table>
            <ProtocolTableHeader columns={columns} sort={sort} onSort={(column) => {
                if (sort?.column === column) {
                    if (sort.direction == 'desc') {
                        setSort(null);
                        return;
                    }
                    setSort({
                        column,
                        direction: sort.direction === 'asc' ? 'desc' : 'asc'
                    });
                } else {
                    setSort({
                        column,
                        direction: 'asc'
                    });
                }
            }} />
            <ProtocolTableBody columns={columns} data={protcolsSorted} />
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