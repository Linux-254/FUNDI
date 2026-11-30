import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  className = '',
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 ${className}`}
      aria-label="Pagination"
    >
      <span className="text-xs text-[#4E5460] tabular-nums">
        Showing <strong className="text-[#16181D]">{startItem}–{endItem}</strong> of{' '}
        <strong className="text-[#16181D]">{totalItems}</strong>
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-white border border-black/8 text-[#16181D] disabled:opacity-40 hover:bg-[#E6EFE9] transition-colors flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`min-h-[44px] min-w-[44px] px-3 rounded-xl text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
              currentPage === page
                ? 'bg-[#1A1D22] text-white'
                : 'bg-white border border-black/8 text-[#4E5460] hover:bg-[#E6EFE9] hover:text-[#16181D]'
            }`}
            aria-current={currentPage === page ? 'page' : undefined}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-white border border-black/8 text-[#16181D] disabled:opacity-40 hover:bg-[#E6EFE9] transition-colors flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
