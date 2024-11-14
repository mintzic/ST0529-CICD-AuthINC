import React from "react";

const Pagination = ({
  totalItems,
  itemsPerPage,
  currentPage,
  onPageChange,
}) => {
  const pageNumbers = [];
  for (let i = 1; i <= Math.ceil(totalItems / itemsPerPage); i++) {
    pageNumbers.push(i);
  }

  return (
    <nav
      style={{ display: "flex", justifyContent: "center", marginTop: "20px" }}
    >
      <ul
        style={{
          display: "flex",
          listStyleType: "none",
          padding: 0,
          gap: "8px",
        }}
      >
        {pageNumbers.map((number) => (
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
      </ul>
    </nav>
  );
};

export default Pagination;
