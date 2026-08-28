import React from 'react';
import { ColumnDef } from '../types';

interface BeneficiaryTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  keyExtractor?: (item: T, index: number) => string | number;
  emptyMessage?: string;
  onRowClick?: (item: T) => void;
  className?: string;
  tableClassName?: string;
}

export function BeneficiaryTable<T>({
  columns,
  data,
  keyExtractor = (_, index) => index,
  emptyMessage = 'No records found in this view.',
  onRowClick,
  className = '',
  tableClassName = '',
}: BeneficiaryTableProps<T>) {
  return (
    <div className={`overflow-x-auto rounded-lg border border-slate-200/90 bg-white shadow-xs ${className}`}>
      <table className={`w-full text-left text-sm border-collapse ${tableClassName}`}>
        <thead>
          <tr className="border-b border-slate-200 bg-[#f8faff] text-xs font-semibold uppercase tracking-wider text-slate-500">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`py-3.5 px-4 sm:px-6 ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left'} ${col.className || ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="py-10 px-4 text-center text-slate-400 font-medium"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, index) => {
              const rowKey = keyExtractor(row, index);
              return (
                <tr
                  key={rowKey}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`transition-colors duration-150 hover:bg-slate-50/80 ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`py-3.5 px-4 sm:px-6 align-middle ${
                        col.align === 'center'
                          ? 'text-center'
                          : col.align === 'right'
                          ? 'text-right'
                          : 'text-left'
                      } ${col.className || ''}`}
                    >
                      {col.render ? col.render(row, index) : ((row as any)[col.key] as React.ReactNode)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
