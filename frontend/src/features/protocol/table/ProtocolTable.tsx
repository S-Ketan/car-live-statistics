import type { Protocol } from "../../../Pages/ProtocolOverviewPage/types";
import { ProtocolTableHeader } from "./ProtocolTableHeader";
import { ProtocolTableBody } from "./ProtocolTableBody";
import { Link } from "react-router-dom";
import type { JSX } from "react";


export interface ColumnDefinition<T> {
    header: string;
    accessor: (x: T) => string | JSX.Element;
};

export function ProtocolTable({ protocols }: { protocols: Protocol[] }) {
    const formatter = new Intl.DateTimeFormat("de-DE");
    const columns = [{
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
    ]
    return (
        <table>
            <ProtocolTableHeader columns={columns} />
            <ProtocolTableBody columns={columns} data={protocols} />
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