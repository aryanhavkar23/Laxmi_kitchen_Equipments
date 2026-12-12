import React from "react";
import {
  LayoutDashboard,
  Users,
  Package,
  IndianRupee,
  FileText,
  Menu
} from "lucide-react";

import dummyData from "../DumyData/dummyData.json";
import styles from "../Styles/Sidebar.module.css";

const iconMap = {
  LayoutDashboard,
  Users,
  Package,
  IndianRupee,
  FileText
};

const Sidebar = ({ collapsed, onToggle, onNavigate, activeItem }) => {
  const menuItems = dummyData.sidebarMenu || [];

  return (
    <aside
      className={`${styles.sidebar} ${
        collapsed ? styles.collapsed : styles.expanded
      }`}
    >
      <div className={styles.sidebarHeader}>
        <button
          type="button"
          className={styles.toggleButton}
          onClick={onToggle}
          aria-label="Toggle sidebar"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Menu size={23} strokeWidth={2} />
        </button>

        {!collapsed && (
          <span className={styles.menuTitle}>MAIN MENU</span>
        )}
      </div>

      <nav className={styles.navigation}>
        {menuItems.map((item) => {
          const Icon = iconMap[item.icon];

          if (!Icon) return null;

          return (
            <button
              type="button"
              key={item.name}
              title={collapsed ? item.name : ""}
              className={`${styles.menuItem} ${
                activeItem === item.name ? styles.active : ""
              }`}
              onClick={() => onNavigate?.(item.name)}
            >
              <Icon
                size={23}
                strokeWidth={2}
                className={styles.menuIcon}
              />

              {!collapsed && (
                <span className={styles.menuText}>{item.name}</span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;