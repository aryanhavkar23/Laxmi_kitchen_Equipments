import React, { useState } from "react";
import styles from "../Styles/Navbar.module.css";
import companyLogo from "../assets/laxmi_group_logo.svg";

const Navbar = () => {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className={styles.navbar}>

      {/* Company Logo */}
      <div className={styles.logoSection}>
        <img
          src={companyLogo}
          alt="Laxmi Group India"
          className={styles.logo}
        />
      </div>

      {/* Search Bar */}
      <div className={styles.searchSection}>
        <input
          type="text"
          placeholder="Search customers, products..."
          className={styles.searchInput}
        />
      </div>

      {/* Right Section */}
      <div className={styles.rightSection}>

        <button
          className={styles.notificationButton}
          aria-label="Notifications"
        >
          🔔
        </button>

        {/* Admin Profile */}
        <div className={styles.profileWrapper}>

          <button
            className={styles.profileButton}
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <div className={styles.avatar}>A</div>

            <div className={styles.profileInfo}>
              <span className={styles.adminName}>Admin</span>
              <span className={styles.adminRole}>Administrator</span>
            </div>

            <span className={styles.dropdownArrow}>⌄</span>
          </button>

          {profileOpen && (
            <div className={styles.dropdownMenu}>
              <button>Profile</button>
              <button>Settings</button>
              <button>Change Password</button>
              <button className={styles.logoutButton}>Logout</button>
            </div>
          )}

        </div>
      </div>
    </header>
  );
};

export default Navbar;