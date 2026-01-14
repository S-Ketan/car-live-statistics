import type { ColumnDefinition, SortType } from "./GenericTable";

interface Props<T> {
    columns: ColumnDefinition<T>[];
    onSort: (column: string) => void;
    sort: SortType;
}

export function GenericTableHeader<T>({ columns, onSort, sort }: Props<T>) {
    return (
        <thead>
            <tr>
                {
                    columns.map((col) => (
                        <th
                            onClick={() => onSort(col.header)}
                            style={{ cursor: "pointer" }}
                            key={col.header}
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