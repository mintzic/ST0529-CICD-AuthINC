import React, { useState } from "react";

const Pagination = ({ totalItems, itemsPerPage, currentPage, onPageChange }) => {
  const [pageGroup, setPageGroup] = useState(0); 
  const pageNumbers = [];
  const pagesPerGroup = 3; 
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  // calculate the range of pages to display for the current group
  const startIndex = pageGroup * pagesPerGroup;
  const endIndex = startIndex + pagesPerGroup;
  const visiblePages = pageNumbers.slice(startIndex, endIndex);

  const handlePrevGroup = () => {
    if (pageGroup > 0) setPageGroup(pageGroup - 1);
  };

  const handleNextGroup = () => {
    if ((pageGroup + 1) * pagesPerGroup < totalPages) setPageGroup(pageGroup + 1);
  };

  return (
    <nav style={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
      <ul
        style={{
          display: "flex",
          listStyleType: "none",
          padding: 0,
          gap: "8px",
        }}
      >
        {pageGroup > 0 && (
          <li style={{ display: "inline" }}>
            <button
              onClick={handlePrevGroup}
              style={{
                padding: "8px 12px",
                backgroundColor: "#f1f1f1",
                color: "black",
                border: "1px solid #ddd",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              &laquo;
            </button>
          </li>
        )}

        {visiblePages.map((number) => (
          <li key={number} style={{ display: "inline" }}>
            <button
              onClick={() => onPageChange(number)}
              style={{
                padding: "8px 12px",
                backgroundColor: number === currentPage ? "#007bff" : "#f1f1f1",
                color: number === currentPage ? "white" : "black",
                border: "1px solid #ddd",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              {number}
            </button>
          </li>
        ))}

        {endIndex < totalPages && (
          <li style={{ display: "inline" }}>
            <button
              onClick={handleNextGroup}
              style={{
                padding: "8px 12px",
                backgroundColor: "#f1f1f1",
                color: "black",
                border: "1px solid #ddd",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              &raquo;
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
};

export default Pagination;
