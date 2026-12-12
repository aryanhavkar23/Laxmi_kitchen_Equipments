import React, { useState } from "react";

import Navbar from "../components/navbar";
import Sidebar from "../components/sidebar";

import Dashboard from "../pages/dashboard";
import Quotations from "../pages/quotations";
import Products from "../pages/products";

import styles from "../Styles/MainLayout.module.css";

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(true);
  const [activeItem, setActiveItem] = useState("Dashboard");

  const pages = {
    Dashboard: <Dashboard />,
    Customers: (
      <div className={styles.placeholderPage}>
        <h1>Customers</h1>
        <p>Customer management page is coming soon.</p>
      </div>
    ),
    Products: <Products />,
    Pricing: (
      <div className={styles.placeholderPage}>
        <h1>Pricing</h1>
        <p>Product pricing management page is coming soon.</p>
      </div>
    ),
    Quotations: <Quotations />
  };

  return (
    <div className={styles.layout}>
      <Navbar />

      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((previous) => !previous)}
        onNavigate={setActiveItem}
        activeItem={activeItem}
      />

      <main
        className={`${styles.mainContent} ${
          collapsed ? styles.collapsedContent : styles.expandedContent
        }`}
      >
        {pages[activeItem] || <Dashboard />}
      </main>
    </div>
  );
};

export default MainLayout;