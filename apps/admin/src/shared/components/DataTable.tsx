'use client';

import { tableFeatures, useTable, type ColumnDef } from '@tanstack/react-table';

// Sorting, filters and pages come from the API, so the table itself only draws (admin.md)
const features = tableFeatures({});

export type DataTableColumn<Row extends object> = ColumnDef<typeof features, Row>;

type DataTableProps<Row extends object> = {
  /** What the table lists, for screen readers */
  caption: string;
  /** Must keep its identity between renders */
  columns: DataTableColumn<Row>[];
  rows: Row[];
};

export function DataTable<Row extends object>({ caption, columns, rows }: DataTableProps<Row>) {
  const table = useTable({ features, columns, data: rows });

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full border-collapse text-left text-small">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-sunken text-ink-soft">
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => (
                <th key={header.id} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
                  <table.FlexRender header={header} />
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="border-t border-border">
              {row.getAllCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3">
                  <table.FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
