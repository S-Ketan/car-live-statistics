import type { ColumnDefinition, withId } from "./GenericTable";


interface Props<T> {
    data: T[];
    columns: ColumnDefinition<T>[];
}

export function GenericTableBody<T extends withId>({ data, columns }: Props<T>) {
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