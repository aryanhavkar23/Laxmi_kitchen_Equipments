import React, { useState } from "react";
import {
  Users,
  Package,
  FileText,
  ShoppingCart,
  IndianRupee,
  TrendingUp,
  RotateCcw
} from "lucide-react";

import styles from "../Styles/Dashboard.module.css";

const customers = [
  { id: "C001", company: "ABC Kitchen Solutions", email: "abc@gmail.com", phone: "9876543210", status: "Active" },
  { id: "C002", company: "Modern Interiors", email: "modern@gmail.com", phone: "9876543211", status: "Active" },
  { id: "C003", company: "Royal Hospitality", email: "royal@gmail.com", phone: "9876543212", status: "Active" },
  { id: "C004", company: "Classic Kitchens", email: "classic@gmail.com", phone: "9876543213", status: "Active" },
  { id: "C005", company: "Dream Kitchen Studio", email: "dream@gmail.com", phone: "9876543214", status: "Active" }
];

const products = [
  { id: "P001", name: "Commercial Gas Range", category: "Cooking Equipment", price: "₹45,000", stock: 18 },
  { id: "P002", name: "Stainless Steel Sink", category: "Kitchen Fixtures", price: "₹12,500", stock: 25 },
  { id: "P003", name: "Exhaust Hood", category: "Ventilation", price: "₹32,000", stock: 8 },
  { id: "P004", name: "Work Table", category: "Kitchen Furniture", price: "₹18,000", stock: 14 },
  { id: "P005", name: "Storage Rack", category: "Kitchen Furniture", price: "₹9,500", stock: 20 }
];

const quotations = [
  { id: "QT-1001", customer: "ABC Kitchen Solutions", date: "10 Dec 2026", amount: "₹85,000", status: "Sent" },
  { id: "QT-1002", customer: "Modern Interiors", date: "09 Dec 2026", amount: "₹1,25,000", status: "Pending" },
  { id: "QT-1003", customer: "Royal Hospitality", date: "08 Dec 2026", amount: "₹65,000", status: "Sent" },
  { id: "QT-1004", customer: "Classic Kitchens", date: "07 Dec 2026", amount: "₹92,000", status: "Pending" }
];

const pendingOrders = [
  { id: "ORD-2001", customer: "Modern Interiors", date: "10 Dec 2026", amount: "₹1,25,000", status: "Processing" },
  { id: "ORD-2002", customer: "Classic Kitchens", date: "09 Dec 2026", amount: "₹92,000", status: "Awaiting PO" },
  { id: "ORD-2003", customer: "Dream Kitchen Studio", date: "08 Dec 2026", amount: "₹78,000", status: "Processing" },
  { id: "ORD-2004", customer: "Royal Hospitality", date: "06 Dec 2026", amount: "₹65,000", status: "Awaiting Payment" }
];

const salesData = [
  { month: "Jan", sales: 45000 },
  { month: "Feb", sales: 62000 },
  { month: "Mar", sales: 55000 },
  { month: "Apr", sales: 85000 },
  { month: "May", sales: 72000 },
  { month: "Jun", sales: 98000 },
  { month: "Jul", sales: 88000 },
  { month: "Aug", sales: 115000 },
  { month: "Sep", sales: 105000 },
  { month: "Oct", sales: 135000 },
  { month: "Nov", sales: 120000 },
  { month: "Dec", sales: 155000 }
];

const cardData = [
  {
    key: "customers",
    title: "Total Customers",
    value: "125",
    description: "Registered customers",
    icon: Users
  },
  {
    key: "products",
    title: "Total Products",
    value: "48",
    description: "Available products",
    icon: Package
  },
  {
    key: "quotations",
    title: "Quotations",
    value: "32",
    description: "Total quotations created",
    icon: FileText
  },
  {
    key: "orders",
    title: "Pending Orders",
    value: "12",
    description: "Orders awaiting processing",
    icon: ShoppingCart
  }
];

const tableConfig = {
  customers: {
    title: "Current Customers",
    description: "List of registered customers",
    columns: ["Customer ID", "Company Name", "Email", "Phone", "Status"],
    rows: customers,
    render: (item) => [
      item.id, item.company, item.email, item.phone, item.status
    ]
  },
  products: {
    title: "Current Products",
    description: "List of available products",
    columns: ["Product ID", "Product Name", "Category", "Price", "Stock"],
    rows: products,
    render: (item) => [
      item.id, item.name, item.category, item.price, item.stock
    ]
  },
  quotations: {
    title: "Recent Quotations",
    description: "List of created customer quotations",
    columns: ["Quotation ID", "Customer", "Date", "Amount", "Status"],
    rows: quotations,
    render: (item) => [
      item.id, item.customer, item.date, item.amount, item.status
    ]
  },
  orders: {
    title: "Pending Orders",
    description: "Orders that need processing",
    columns: ["Order ID", "Customer", "Date", "Amount", "Status"],
    rows: pendingOrders,
    render: (item) => [
      item.id, item.customer, item.date, item.amount, item.status
    ]
  }
};

function SalesChart() {
  const maxSales = Math.max(...salesData.map((item) => item.sales));
  const chartWidth = 900;
  const chartHeight = 270;
  const left = 55;
  const right = 20;
  const top = 20;
  const bottom = 38;

  const points = salesData.map((item, index) => {
    const x =
      left +
      (index * (chartWidth - left - right)) / (salesData.length - 1);

    const y =
      top +
      (1 - item.sales / maxSales) * (chartHeight - top - bottom);

    return { x, y, ...item };
  });

  const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPoints = `${left},${chartHeight - bottom} ${linePoints} ${chartWidth - right},${chartHeight - bottom}`;

  return (
    <div className={styles.chartWrapper}>
      <svg
        className={styles.chart}
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label="Monthly sales graph"
      >
        {[0, 1, 2, 3].map((line) => {
          const y =
            top + (line * (chartHeight - top - bottom)) / 3;

          return (
            <g key={line}>
              <line
                x1={left}
                y1={y}
                x2={chartWidth - right}
                y2={y}
                stroke="#e5eeec"
                strokeWidth="1"
              />
              <text
                x={left - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#819397"
              >
                {Math.round((maxSales * (3 - line)) / 3 / 1000)}k
              </text>
            </g>
          );
        })}

        <polygon points={areaPoints} fill="#d9f0ed" opacity="0.8" />

        <polyline
          points={linePoints}
          fill="none"
          stroke="#006070"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point) => (
          <g key={point.month}>
            <circle
              cx={point.x}
              cy={point.y}
              r="4"
              fill="#f8a800"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x={point.x}
              y={chartHeight - 12}
              textAnchor="middle"
              fontSize="11"
              fill="#617579"
            >
              {point.month}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function DataTable({ type }) {
  const config = tableConfig[type];

  if (!config) return null;

  return (
    <section className={styles.dataSection}>
      <div className={styles.sectionHeading}>
        <div>
          <h2>{config.title}</h2>
          <p>{config.description}</p>
        </div>

        <span className={styles.recordCount}>
          {config.rows.length} sample records
        </span>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              {config.columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {config.rows.map((item, index) => (
              <tr key={item.id || index}>
                {config.render(item).map((value, cellIndex) => (
                  <td key={cellIndex}>
                    {cellIndex === config.columns.length - 1 ? (
                      <span
                        className={`${styles.status} ${
                          String(value).toLowerCase() === "active" ||
                          String(value).toLowerCase() === "sent"
                            ? styles.success
                            : styles.pending
                        }`}
                      >
                        {value}
                      </span>
                    ) : (
                      value
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const Dashboard = () => {
  const [selectedCard, setSelectedCard] = useState(null);

  const handleCardClick = (key) => {
    setSelectedCard((current) => (current === key ? null : key));
  };

  return (
    <div className={styles.dashboard}>
      <div className={styles.pageHeading}>
        <h1>Dashboard</h1>
      </div>

      <div className={styles.statsGrid}>
        {cardData.map((card) => {
          const Icon = card.icon;
          const isSelected = selectedCard === card.key;

          return (
            <button
              type="button"
              key={card.key}
              className={`${styles.statCard} ${
                isSelected ? styles.selectedCard : ""
              }`}
              onClick={() => handleCardClick(card.key)}
              aria-pressed={isSelected}
            >
              <div className={styles.cardTop}>
                <span>{card.title}</span>
                <Icon size={22} />
              </div>

              <h2>{card.value}</h2>
              <p>{card.description}</p>
            </button>
          );
        })}
      </div>

      {selectedCard ? (
        <DataTable type={selectedCard} />
      ) : (
        <section className={styles.salesSection}>
          <div className={styles.sectionHeading}>
            <div>
              <h2>All Sales</h2>
              <p>Monthly sales overview</p>
            </div>

            <div className={styles.salesSummary}>
              <span className={styles.salesIcon}>
                <IndianRupee size={19} />
              </span>
              <div>
                <strong>₹11,35,000</strong>
                <small><TrendingUp size={13} /> Sales overview</small>
              </div>
            </div>
          </div>

          <SalesChart />
        </section>
      )}

      <div className={styles.dashboardFooter}>
        <span>
          {selectedCard
            ? "Click the selected card again to return to All Sales."
            : "Showing overall sales. Select any card above to view its records."}
        </span>

        {selectedCard && (
          <button
            type="button"
            onClick={() => setSelectedCard(null)}
            className={styles.resetButton}
          >
            <RotateCcw size={15} />
            Show All Sales
          </button>
        )}

        
      </div>
    </div>
  );
};

export default Dashboard;