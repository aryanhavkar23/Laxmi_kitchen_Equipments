
import React, { useState } from "react";
import { Plus, Search, Eye } from "lucide-react";
import styles from "../Styles/Quotations.module.css";

const quotationData = [
  {
    id: "QT-001",
    customer: "ABC Kitchens",
    date: "12 Dec 2026",
    amount: "₹45,000",
    status: "Sent",
  },
  {
    id: "QT-002",
    customer: "Modern Interiors",
    date: "11 Dec 2026",
    amount: "₹72,000",
    status: "Pending",
  },
  {
    id: "QT-003",
    customer: "Royal Hotels",
    date: "10 Dec 2026",
    amount: "₹95,000",
    status: "Approved",
  },
  {
    id: "QT-004",
    customer: "Sunrise Restaurant",
    date: "09 Dec 2026",
    amount: "₹38,500",
    status: "Rejected",
  },
];

function Quotations() {
  const [search, setSearch] = useState("");

  const filteredData = quotationData.filter((item) =>
    `${item.id} ${item.customer}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className={styles.quotations}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Quotations</h1>
          <p>Manage and track customer quotations</p>
        </div>

        <button className={styles.addButton}>
          <Plus size={18} />
          Add Quotation
        </button>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>All Quotations</h3>

          <div className={styles.searchBox}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Search quotations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Quotation ID</th>
                <th>Customer Name</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredData.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.customer}</td>
                  <td>{item.date}</td>
                  <td>{item.amount}</td>
                  <td>
                    <span
                      className={`${styles.status} ${
                        styles[item.status.toLowerCase()]
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className={styles.viewButton}
                      title="View quotation"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredData.length === 0 && (
                <tr>
                  <td colSpan="6" className={styles.noData}>
                    No quotations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Quotations;
