import type { ColumnDefinition } from "./ProtocolTable";

interface Props<T> {
    columns: ColumnDefinition<T>[];
    onSort: (column: string) => void;
    sort: { column: string; direction: 'asc' | 'desc' } | null;
}

export function ProtocolTableHeader<T>({ columns, onSort, sort }: Props<T>) {
    return (
        <thead>
            <tr>
                {
                    columns.map((col) => (
                        <th
                            onClick={() => onSort(col.header)}
                            style={{ cursor: "pointer" }}
                        >
                            {sort?.column === col.header ? (
                                <span>{sort.direction === 'asc' ? '▲' : '▼'}</span>
                            ) : null}
                            {col.header}
                        </th>
                    ))
                }
            </tr>
        </thead>
    )
}