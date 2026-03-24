import React from "react";
import { cn } from "../utils/cn";

interface Column<T> {
  header: string;
  accessor: (item: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  onRowClick?: (item: T) => void;
  emptyMessage?: string;
}

export function DataTable<T extends { id: string }>({ data, columns, onRowClick, emptyMessage = "No records found" }: DataTableProps<T>) {
  return (
    <div className="w-full overflow-auto rounded-xl border border-border bg-card shadow-sm">
      <table className="w-full text-sm text-left">
        <thead className="bg-muted/50 text-muted-foreground">
          <tr>
            {columns.map((col, i) => (
              <th key={i} className={cn("h-12 px-4 align-middle font-medium", col.className)}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr 
                key={row.id} 
                onClick={() => onRowClick?.(row)}
                className={cn("transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted", onRowClick && "cursor-pointer")}
              >
                {columns.map((col, i) => (
                  <td key={i} className={cn("p-4 align-middle", col.className)}>
                    {col.accessor(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
