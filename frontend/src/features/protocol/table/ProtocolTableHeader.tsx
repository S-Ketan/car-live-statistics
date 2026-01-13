import type { ColumnDefinition } from "./ProtocolTable";

interface Props<T> {
    columns: ColumnDefinition<T>[];
}

export function ProtocolTableHeader<T>({ columns }: Props<T>) {
    return (
        <thead>
            <tr>
                {
                    columns.map((col) => (
                        <th>{col.header}</th>
                    ))
                }
            </tr>
        </thead>
    )
}