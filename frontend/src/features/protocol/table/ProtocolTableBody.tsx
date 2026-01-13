import type { ColumnDefinition } from "./ProtocolTable";


export interface withId {
    id: string | number;
}

interface Props<T> {
    data: T[];
    columns: ColumnDefinition<T>[];
}

export function ProtocolTableBody<T extends withId>({ data, columns }: Props<T>) {
    return (
        <tbody>
            {
                data.map(x =>
                    <tr key={x.id}>
                        {
                            columns.map(col => (
                                <td key={col.header}>{col.accessor(x)}</td>
                            ))
                        }
                    </tr>
                )
            }
        </tbody>
    )
}