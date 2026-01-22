import { GenericTableHeader } from "./GenericTableHeader";
import { GenericTableBody } from "./GenericTableBody";
import { useEffect, useMemo, useState, type JSX } from "react";


export interface ColumnDefinition<T> {
    header: string;
    accessor: (x: T) => string | JSX.Element;
};

export interface withId {
    id: string | number;
}

export type SortType = {
    column: string;
    direction: 'asc' | 'desc';
} | null;

interface Props<T> {
    rows: T[];
    columns: ColumnDefinition<T>[];
}

export function GenericTable<T extends withId>({ rows, columns }: Props<T>) {
    const [sort, setSort] = useState<SortType>(null);

    const sorted = useMemo(() => {
        if (sort) {
            const col = columns.find(c => c.header === sort.column);
            if (!col) return rows;
            return [...rows].sort((a, b) => {
                const aValue = col.accessor(a);
                const bValue = col.accessor(b);
                if (typeof aValue === 'string' && typeof bValue === 'string') {
                    return sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
                }
                return 0;
            });
        }
        return rows;
    }, [sort, rows, columns]);

    return (
        <table>
            <GenericTableHeader columns={columns} sort={sort} onSort={(column) => {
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
            <GenericTableBody columns={columns} data={sorted} />
        </table>
    )
}
