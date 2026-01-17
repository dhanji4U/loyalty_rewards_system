import React from "react";
import GLOBALS from "../../config/contants";

const DOTS = "...";

const range = (start: number, end: number): number[] => {
    let length = end - start + 1;
    return Array.from({ length }, (_, idx) => idx + start);
};

interface UsePaginationProps {
    totalCount: number;
    pageSize: number;
    siblingCount?: number;
    currentPage: number;
}

const usePagination = ({ totalCount, pageSize, siblingCount = 1, currentPage }: UsePaginationProps): (number | string)[] => {
    const totalPageCount = Math.ceil(totalCount / pageSize);
    const totalPageNumbers = siblingCount + 5;

    if (totalPageNumbers >= totalPageCount) {
        return range(1, totalPageCount);
    }

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
    const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPageCount);

    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < totalPageCount - 2;

    const firstPageIndex = 1;
    const lastPageIndex = totalPageCount;

    if (!shouldShowLeftDots && shouldShowRightDots) {
        let leftItemCount = 3 + 2 * siblingCount;
        let leftRange = range(1, leftItemCount);
        return [...leftRange, DOTS, totalPageCount];
    }

    if (shouldShowLeftDots && !shouldShowRightDots) {
        let rightItemCount = 3 + 2 * siblingCount;
        let rightRange = range(totalPageCount - rightItemCount + 1, totalPageCount);
        return [firstPageIndex, DOTS, ...rightRange];
    }

    if (shouldShowLeftDots && shouldShowRightDots) {
        let middleRange = range(leftSiblingIndex, rightSiblingIndex);
        return [firstPageIndex, DOTS, ...middleRange, DOTS, lastPageIndex];
    }

    return [];
};

interface PaginationProps {
    page: number;
    rowCount: number;
    totalEntries: number;
    onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ page, rowCount, totalEntries, onPageChange }) => {
    const pageSize = GLOBALS.PER_PAGE;
    const totalPages = Math.ceil(rowCount / pageSize);

    let paginationRange = usePagination({ totalCount: rowCount, pageSize, siblingCount: 1, currentPage: page, });

    if (page === 0 || !paginationRange.length) {
        paginationRange = [];
    }

    const onNext = () => {
        if (page < totalPages) {
            onPageChange(page + 1);
        }
    };

    const onPrevious = () => {
        if (page > 1) {
            onPageChange(page - 1);
        }
    };

    const start = rowCount > 0 ? (page - 1) * pageSize + 1 : 0;
    const end = rowCount > 0 ? Math.min(page * pageSize, rowCount) : 0;

    return (
        <div className='d-flex'>
            <div className="col-md-5 col-sm-12">
                <div className="pagination-summary">
                    {`Showing ${start} to ${end} of ${rowCount} entries`}
                    {rowCount !== totalEntries ? ` (filtered from ${totalEntries} total entries)` : ""}
                </div>
            </div>

            <div className="col-md-7 col-sm-12">
                <div className='d-flex justify-content-end'>
                    <ul className="pagination pagination-rounded">
                        <li className={`page-item ${page === 1 ? "opacity-50 pointer-events-none" : ""}`}>
                            <button className="px-3 py-1 border rounded" onClick={onPrevious}>
                                &laquo;
                            </button>
                        </li>

                        {paginationRange.map((pageNumber, index) =>
                            pageNumber === DOTS ? (
                                <li key={index} className="px-3 py-1 border rounded opacity-50">...</li>
                            ) : (
                                <li key={index} className={`page-item ${pageNumber === page ? "bg-blue-500 text-white" : ""}`}>
                                    <button className="px-3 py-1 border rounded" onClick={() => onPageChange(Number(pageNumber))}>
                                        {pageNumber}
                                    </button>
                                </li>
                            )
                        )}

                        <li className={`page-item ${page === totalPages || totalPages === 0 ? "opacity-50 pointer-events-none" : ""}`}>
                            <button className="px-3 py-1 border rounded" onClick={onNext}>
                                &raquo;
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Pagination;
