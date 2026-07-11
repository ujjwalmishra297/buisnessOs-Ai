import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { Input } from './Input';
import { Button } from './Button';

export const Table = ({
  columns = [], // [{ key: 'name', label: 'Name', render: (row) => ... }]
  data = [],
  searchPlaceholder = 'Search records...',
  searchKeys = [], // keys to search by
  actions,
  isLoading = false,
  emptyMessage = 'No records found.',
  rowsPerPage = 8,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Filtering
  const filteredData = data.filter((row) => {
    if (!searchQuery || searchKeys.length === 0) return true;
    return searchKeys.some((key) => {
      const val = row[key];
      if (val === undefined || val === null) return false;
      return String(val).toLowerCase().includes(searchQuery.toLowerCase());
    });
  });

  // Pagination
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="w-full flex flex-col space-y-4">
      {/* Search Header */}
      {(searchKeys.length > 0 || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {searchKeys.length > 0 && (
            <div className="w-full sm:max-w-xs">
              <Input
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                icon={Search}
              />
            </div>
          )}
          {actions && <div className="flex items-center gap-2 self-end sm:self-auto">{actions}</div>}
        </div>
      )}

      {/* Table Container */}
      <div className="w-full overflow-hidden rounded-xl border border-slate-200/60 dark:border-slate-800/40 bg-white/50 dark:bg-slate-900/10 backdrop-blur-md shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
            <thead className="bg-slate-50/70 dark:bg-slate-900/40 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 border-b border-slate-200/60 dark:border-slate-800/40">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-6 py-3.5 font-medium">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {isLoading ? (
                // Loading Skeleton Rows
                Array.from({ length: rowsPerPage }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    {columns.map((col) => (
                      <td key={col.key} className="px-6 py-4.5">
                        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paginatedData.length === 0 ? (
                // Empty State
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="p-3 bg-slate-100 dark:bg-slate-800/50 rounded-full text-slate-400">
                        <Inbox className="w-6 h-6" />
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 font-medium">{emptyMessage}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                // Rendered Rows
                paginatedData.map((row, idx) => (
                  <tr
                    key={row.id || idx}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors duration-150"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className="px-6 py-4 text-slate-900 dark:text-slate-100 font-medium"
                      >
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Footer */}
      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200/50 dark:border-slate-800/30 pt-4 px-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Showing Page <span className="font-semibold">{currentPage}</span> of{' '}
            <span className="font-semibold">{totalPages}</span> ({filteredData.length} records)
          </span>
          <div className="flex items-center space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
