import { GenericTableHeader } from "./GenericTableHeader";
import { GenericTableBody } from "./GenericTableBody";
import { useEffect, useState, type JSX } from "react";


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
    const [sorted, setSorted] = useState<T[]>(rows);


    const [sort, setSort] = useState<SortType>(null);

    useEffect(() => {
        if (sort) {
            const col = columns.find(c => c.header === sort.column);
            if (!col) return;
            const sorted = [...rows].sort((a, b) => {
                const aValue = col.accessor(a);
                const bValue = col.accessor(b);
                if (typeof aValue === 'string' && typeof bValue === 'string') {
                    return sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
                }
                return 0;
            });
            setSorted(sorted);
        } else {
            setSorted(rows);
        }
    }, [sort, rows]);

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

