
import React, { useMemo, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  Search,
  Eye,
  ArrowLeft,
  RefreshCcw,
  CheckCircle,
  Building2,
  Mail,
  Phone,
  MapPin,
  Hash,
  UserRound,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X
} from "lucide-react";

import customerData from "../DumyData/CustomersData.json";
import styles from "../Styles/Customers.module.css";
import "../Styles/DesignTokens.module.css";

const initialCustomers = customerData.customers;
const ROWS_PER_PAGE = 100;
const MAX_FILTER_OPTIONS = 10;

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry"
];

const emptyForm = {
  companyName: "",
  ownerName: "",
  customerName: "",
  email: "",
  customerEmail: "",
  phone: "",
  salespersonName: "",
  state: "",
  city: "",
  locality: "",
  pincode: "",
  address: "",
  gstNo: ""
};

const normalize = (value) =>
  String(value || "").trim().toLowerCase();

function Customers() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [currentView, setCurrentView] = useState("list");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedRowId, setSelectedRowId] = useState(null);

  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [savedCustomer, setSavedCustomer] = useState(null);

  // Address lookup state
  const [localityOptions, setLocalityOptions] = useState([]);
  const [localityLoading, setLocalityLoading] = useState(false);
  const [selectedPostOffices, setSelectedPostOffices] = useState([]);
  const [showLocalityOptions, setShowLocalityOptions] = useState(false);
  const [localityError, setLocalityError] = useState("");

  // Column filter state
  const [activeFilter, setActiveFilter] = useState(null);

  const [filterSearch, setFilterSearch] = useState({
    companyName: "",
    customerName: ""
  });

  const [selectedFilters, setSelectedFilters] = useState({
    companyName: [],
    customerName: []
  });

  const [draftFilters, setDraftFilters] = useState({
    companyName: [],
    customerName: []
  });

  const [filterMenuPosition, setFilterMenuPosition] = useState({
    top: 0,
    left: 0
  });

  // Unique values for each filter dropdown
  const filterOptions = useMemo(() => {
    const companyNames = [
      ...new Set(
        customers
          .map((customer) => String(customer.companyName || "").trim())
          .filter(Boolean)
      )
    ].sort((a, b) => a.localeCompare(b));

    const customerNames = [
      ...new Set(
        customers
          .map((customer) =>
            String(
              customer.contactPerson || customer.customerName || ""
            ).trim()
          )
          .filter(Boolean)
      )
    ].sort((a, b) => a.localeCompare(b));

    return {
      companyName: companyNames,
      customerName: customerNames
    };
  }, [customers]);

  // Apply global search and both column filters
  const filteredCustomers = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return customers.filter((customer) => {
      if (searchText) {
        const searchableFields = [
          customer.companyName,
          customer.ownerName,
          customer.contactPerson,
          customer.customerName,
          customer.contactPersonEmail,
          customer.customerEmail,
          customer.email,
          customer.contactPersonMobile,
          customer.phone,
          customer.managedBy,
          customer.salespersonName,
          customer.gstNo,
          customer.address,
          customer.state,
          customer.city,
          customer.locality,
          customer.pincode
        ];

        const matchesGlobalSearch = searchableFields.some((field) =>
          String(field || "").toLowerCase().includes(searchText)
        );

        if (!matchesGlobalSearch) return false;
      }

      const companyName = String(customer.companyName || "").trim();

      if (
        selectedFilters.companyName.length > 0 &&
        !selectedFilters.companyName.includes(companyName)
      ) {
        return false;
      }

      const customerName = String(
        customer.contactPerson || customer.customerName || ""
      ).trim();

      if (
        selectedFilters.customerName.length > 0 &&
        !selectedFilters.customerName.includes(customerName)
      ) {
        return false;
      }

      return true;
    });
  }, [customers, search, selectedFilters]);

  const hasActiveFilters =
    selectedFilters.companyName.length > 0 ||
    selectedFilters.customerName.length > 0;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / ROWS_PER_PAGE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedCustomers = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ROWS_PER_PAGE;

    return filteredCustomers.slice(
      startIndex,
      startIndex + ROWS_PER_PAGE
    );
  }, [filteredCustomers, safeCurrentPage]);

  const firstVisiblePage = Math.min(
    Math.max(safeCurrentPage - 1, 1),
    Math.max(totalPages - 2, 1)
  );

  const visiblePages = Array.from(
    { length: Math.min(3, totalPages) },
    (_, index) => firstVisiblePage + index
  );

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
    setSelectedRowId(null);
  };

  // Open filter and calculate its position beside the arrow
  const handleOpenFilter = (filterName, event) => {
    if (activeFilter === filterName) {
      setActiveFilter(null);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    const dropdownWidth = 250;
    const dropdownHeight = 370;

    const left = Math.max(
      8,
      Math.min(rect.left, window.innerWidth - dropdownWidth - 8)
    );

    const top =
      rect.bottom + dropdownHeight > window.innerHeight
        ? Math.max(8, rect.top - dropdownHeight - 8)
        : rect.bottom + 8;

    setFilterMenuPosition({ top, left });
    setActiveFilter(filterName);

    setFilterSearch((previous) => ({
      ...previous,
      [filterName]: ""
    }));

    setDraftFilters((previous) => ({
      ...previous,
      [filterName]: [...selectedFilters[filterName]]
    }));
  };

  const handleFilterSearch = (filterName, value) => {
    setFilterSearch((previous) => ({
      ...previous,
      [filterName]: value
    }));
  };

  const handleFilterOptionChange = (filterName, value) => {
    setDraftFilters((previous) => {
      const currentValues = previous[filterName];

      const updatedValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];

      return {
        ...previous,
        [filterName]: updatedValues
      };
    });
  };

  const handleApplyFilter = (filterName) => {
    setSelectedFilters((previous) => ({
      ...previous,
      [filterName]: [...draftFilters[filterName]]
    }));

    setCurrentPage(1);
    setSelectedRowId(null);
    setActiveFilter(null);
  };

  const handleClearColumnFilter = (filterName) => {
    setSelectedFilters((previous) => ({
      ...previous,
      [filterName]: []
    }));

    setDraftFilters((previous) => ({
      ...previous,
      [filterName]: []
    }));

    setFilterSearch((previous) => ({
      ...previous,
      [filterName]: ""
    }));

    setCurrentPage(1);
    setSelectedRowId(null);
    setActiveFilter(null);
  };

  const handleClearAllFilters = () => {
    const emptyFilters = {
      companyName: [],
      customerName: []
    };

    setSelectedFilters(emptyFilters);
    setDraftFilters(emptyFilters);

    setFilterSearch({
      companyName: "",
      customerName: ""
    });

    setActiveFilter(null);
    setCurrentPage(1);
    setSelectedRowId(null);
  };

  const getVisibleFilterOptions = (filterName) => {
    const searchText = filterSearch[filterName].trim().toLowerCase();

    return filterOptions[filterName]
      .filter((value) => value.toLowerCase().includes(searchText))
      .slice(0, MAX_FILTER_OPTIONS);
  };

  // Search India Post data using the entered locality.
  // Results are filtered by the selected state and city/district.
  useEffect(() => {
    const locality = formData.locality.trim();
    const state = formData.state;
    const city = formData.city;

    if (locality.length < 3 || !state || !city) {
      setLocalityOptions([]);
      setLocalityLoading(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setLocalityLoading(true);
        setLocalityError("");

        const response = await fetch(
          `https://api.postalpincode.in/postoffice/${encodeURIComponent(locality)}`
        );

        if (!response.ok) {
          throw new Error("Postal lookup failed.");
        }

        const result = await response.json();

        if (cancelled) return;

        const postOffices = result?.[0]?.PostOffice || [];

        const matchingOffices = postOffices.filter(
          (office) =>
            normalize(office.State) === normalize(state) &&
            (
              normalize(office.District) === normalize(city) ||
              normalize(office.Block) === normalize(city)
            )
        );

        setLocalityOptions(matchingOffices);
      } catch {
        if (!cancelled) {
          setLocalityOptions([]);
          setLocalityError(
            "Unable to retrieve localities. You can enter the PIN code manually."
          );
        }
      } finally {
        if (!cancelled) {
          setLocalityLoading(false);
        }
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [formData.locality, formData.state, formData.city]);

  // Reset dependent address fields when State changes
  const handleStateChange = (e) => {
    const state = e.target.value;

    setFormData((previous) => ({
      ...previous,
      state,
      city: "",
      locality: "",
      pincode: ""
    }));

    setLocalityOptions([]);
    setSelectedPostOffices([]);
    setShowLocalityOptions(false);
    setLocalityError("");

    setFormErrors((previous) => ({
      ...previous,
      state: "",
      city: "",
      locality: "",
      pincode: ""
    }));
  };

  // Reset dependent address fields when City changes
  const handleCityChange = (e) => {
    const city = e.target.value;

    setFormData((previous) => ({
      ...previous,
      city,
      locality: "",
      pincode: ""
    }));

    setLocalityOptions([]);
    setSelectedPostOffices([]);
    setShowLocalityOptions(false);
    setLocalityError("");

    setFormErrors((previous) => ({
      ...previous,
      city: "",
      locality: "",
      pincode: ""
    }));
  };

  const handleLocalityChange = (e) => {
    const locality = e.target.value;

    setFormData((previous) => ({
      ...previous,
      locality,
      pincode: ""
    }));

    setSelectedPostOffices([]);
    setShowLocalityOptions(true);
    setLocalityError("");

    setFormErrors((previous) => ({
      ...previous,
      locality: "",
      pincode: ""
    }));
  };

  // Select locality and automatically populate PIN when there is one unique result
  const handleSelectLocality = (office) => {
    const matchingOffices = localityOptions.filter(
      (item) => normalize(item.Name) === normalize(office.Name)
    );

    const uniquePincodes = [
      ...new Set(
        matchingOffices
          .map((item) => String(item.Pincode || ""))
          .filter((pin) => /^\d{6}$/.test(pin))
      )
    ];

    setSelectedPostOffices(matchingOffices);

    setFormData((previous) => ({
      ...previous,
      locality: office.Name,
      pincode:
        uniquePincodes.length === 1
          ? uniquePincodes[0]
          : ""
    }));

    setShowLocalityOptions(false);

    setFormErrors((previous) => ({
      ...previous,
      locality: "",
      pincode: ""
    }));
  };

  // PIN remains editable even if automatic lookup fails
  const handlePincodeChange = (e) => {
    const pincode = e.target.value.replace(/\D/g, "").slice(0, 6);

    setFormData((previous) => ({
      ...previous,
      pincode
    }));

    setFormErrors((previous) => ({
      ...previous,
      pincode: ""
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setFormErrors((previous) => ({
      ...previous,
      [name]: ""
    }));
  };

  const resetAddressLookup = () => {
    setLocalityOptions([]);
    setSelectedPostOffices([]);
    setShowLocalityOptions(false);
    setLocalityError("");
    setLocalityLoading(false);
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.companyName.trim()) {
      errors.companyName = "Company name is required.";
    }

    if (!formData.state) {
      errors.state = "Please select a state.";
    }

    if (!formData.city.trim()) {
      errors.city = "Please enter a city or district.";
    }

    if (!formData.locality.trim()) {
      errors.locality = "Please select a locality.";
    }

    if (!/^\d{6}$/.test(formData.pincode)) {
      errors.pincode = "Please enter a valid 6-digit PIN code.";
    }

    if (!formData.address.trim()) {
      errors.address = "Detailed address is required.";
    }

    if (
      formData.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      errors.email = "Enter a valid company email address.";
    }

    if (
      formData.customerEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail)
    ) {
      errors.customerEmail =
        "Enter a valid contact person email address.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSaveCustomer = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const nextId =
      Math.max(
        0,
        ...customers.map((customer) =>
          Number((customer.id || "").replace("CUS-", "")) || 0
        )
      ) + 1;

    const newCustomer = {
      id: `CUS-${String(nextId).padStart(3, "0")}`,
      ...formData,

      // Keep Detailed Address separate from structured address fields.
      // State, City, Locality and PIN are already stored independently.
      address: formData.address,

      workflow: {
        quotation: "",
        purchaseOrder: "",
        advancedPayment: {
          status: "",
          amount: 0
        },
        productDelivery: ""
      }
    };

    setCustomers((previous) => [...previous, newCustomer]);

    setSavedCustomer(newCustomer);
    setFormData(emptyForm);
    setFormErrors({});
    resetAddressLookup();
    setCurrentView("success");
  };

  const handleReset = () => {
    setFormData(emptyForm);
    setFormErrors({});
    resetAddressLookup();
  };

  const handleAddCustomer = () => {
    setFormData(emptyForm);
    setFormErrors({});
    resetAddressLookup();
    setSavedCustomer(null);
    setCurrentView("add");
  };

  const handleSelectRow = (customer) => {
    setSelectedRowId(customer.id);
  };

  const handleViewCustomer = (customer) => {
    setSelectedRowId(customer.id);
    setSelectedCustomer(customer);
    setCurrentView("details");
  };

  const handleBackToCustomers = () => {
    setSelectedCustomer(null);
    setSavedCustomer(null);
    setCurrentView("list");
  };

  const handleAddAnother = () => {
    setFormData(emptyForm);
    setFormErrors({});
    resetAddressLookup();
    setSavedCustomer(null);
    setCurrentView("add");
  };

  const handleViewSavedCustomer = () => {
    if (!savedCustomer) return;

    setSelectedCustomer(savedCustomer);
    setCurrentView("details");
  };

  // Format structured address for old and new customer records
  const getCustomerAddress = (customer) => {
    const structuredAddress = [
      customer.address,
      customer.locality,
      customer.city,
      customer.state,
      customer.pincode
    ]
      .filter(Boolean)
      .join(", ");

    return structuredAddress || "—";
  };

  /* ---------- Reusable Editable Information Card ---------- */

  const renderEditableInfoCard = ({
    icon: Icon,
    label,
    name,
    placeholder,
    type = "text",
    required = false,
    error,
    multiline = false
  }) => (
    <div
      className={`${styles.infoCard} ${styles.editableInfoCard} ${
        multiline ? styles.editableAddressCard : ""
      }`}
    >
      <span className={styles.infoIcon}>
        <Icon size={19} />
      </span>

      <div className={styles.editableInfoContent}>
        <label htmlFor={`customer-${name}`}>
          {label}
          {required && <span> *</span>}
        </label>

        {multiline ? (
          <textarea
            id={`customer-${name}`}
            name={name}
            placeholder={placeholder}
            rows="3"
            value={formData[name]}
            onChange={handleInputChange}
            className={error ? styles.inputError : ""}
            aria-invalid={Boolean(error)}
          />
        ) : (
          <input
            id={`customer-${name}`}
            type={type}
            name={name}
            placeholder={placeholder}
            value={formData[name]}
            onChange={handleInputChange}
            className={error ? styles.inputError : ""}
            aria-invalid={Boolean(error)}
          />
        )}

        {error && <small className={styles.errorText}>{error}</small>}
      </div>
    </div>
  );

  /* ---------- Reusable Column Filter ---------- */

  const renderColumnFilter = (filterName, label) => {
    const isOpen = activeFilter === filterName;
    const visibleOptions = getVisibleFilterOptions(filterName);
    const selectedCount = selectedFilters[filterName].length;

    return (
      <div className={styles.columnFilter}>
        <button
          type="button"
          className={`${styles.filterTrigger} ${
            selectedCount > 0 ? styles.filterActive : ""
          }`}
          onClick={(event) => handleOpenFilter(filterName, event)}
          aria-label={`Filter by ${label}`}
          aria-expanded={isOpen}
        >
          <ChevronDown size={14} />
        </button>

        {isOpen &&
          createPortal(
            <div
              className={styles.filterDropdown}
              style={{
                top: `${filterMenuPosition.top}px`,
                left: `${filterMenuPosition.left}px`
              }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className={styles.filterDropdownHeader}>
                <strong>Filter: {label}</strong>

                <button
                  type="button"
                  className={styles.filterCloseButton}
                  onClick={() => setActiveFilter(null)}
                  aria-label="Close filter"
                >
                  <X size={16} />
                </button>
              </div>

              <div className={styles.filterSearchBox}>
                <Search size={15} />

                <input
                  type="text"
                  placeholder={`Search ${label.toLowerCase()}...`}
                  value={filterSearch[filterName]}
                  onChange={(event) =>
                    handleFilterSearch(filterName, event.target.value)
                  }
                  autoFocus
                />
              </div>

              <div className={styles.filterOptions}>
                {visibleOptions.length > 0 ? (
                  visibleOptions.map((value) => (
                    <label
                      key={value}
                      className={styles.filterOption}
                    >
                      <input
                        type="checkbox"
                        checked={draftFilters[filterName].includes(value)}
                        onChange={() =>
                          handleFilterOptionChange(filterName, value)
                        }
                      />

                      <span title={value}>{value}</span>
                    </label>
                  ))
                ) : (
                  <p className={styles.filterNoResults}>
                    No matching values found.
                  </p>
                )}
              </div>

              <div className={styles.filterDropdownFooter}>
                <button
                  type="button"
                  className={styles.filterClearButton}
                  onClick={() => handleClearColumnFilter(filterName)}
                >
                  Clear
                </button>

                <button
                  type="button"
                  className={styles.filterApplyButton}
                  onClick={() => handleApplyFilter(filterName)}
                >
                  Apply
                </button>
              </div>
            </div>,
            document.body
          )}
      </div>
    );
  };

  /* ---------- Customers List ---------- */

  const renderList = () => (
    <div className={styles.customers}>
      <div className={styles.pageHeader}>
        <h1>Customers</h1>

        <div className={styles.pageHeaderActions}>
          <div className={styles.searchBox}>
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by company, contact person, salesperson..."
              value={search}
              onChange={handleSearchChange}
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className={styles.clearAllFiltersButton}
              onClick={handleClearAllFilters}
            >
              Clear all filters
            </button>
          )}

          <button
            type="button"
            className={styles.addButton}
            onClick={handleAddCustomer}
          >
            <Plus size={18} />
            Add Customer
          </button>
        </div>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>
                  <div className={styles.filterableHeading}>
                    <span>Company Name</span>
                    {renderColumnFilter("companyName", "Company Name")}
                  </div>
                </th>

                <th>
                  <div className={styles.filterableHeading}>
                    <span>Contact Person</span>
                    {renderColumnFilter("customerName", "Contact Person")}
                  </div>
                </th>

                <th>Contact Person Email</th>
                <th>Contact Person Mobile Number</th>
                <th>Managed By</th>
                <th>View</th>
              </tr>
            </thead>

            <tbody>
              {paginatedCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  onClick={() => handleSelectRow(customer)}
                  className={`${styles.clickableRow} ${
                    selectedRowId === customer.id
                      ? styles.selectedRow
                      : ""
                  }`}
                >
                  <td className={styles.companyName}>
                    {customer.companyName || "—"}
                  </td>

                  <td>
                    {customer.contactPerson ||
                      customer.customerName ||
                      "—"}
                  </td>

                  <td>
                    {customer.contactPersonEmail ||
                      customer.customerEmail ||
                      "—"}
                  </td>

                  <td>
                    {customer.contactPersonMobile ||
                      customer.phone ||
                      "—"}
                  </td>

                  <td>
                    {customer.managedBy ||
                      customer.salespersonName ||
                      "—"}
                  </td>

                  <td>
                    <button
                      type="button"
                      className={styles.viewButton}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleViewCustomer(customer);
                      }}
                      aria-label={`View details for ${
                        customer.companyName || "customer"
                      }`}
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan="6" className={styles.noData}>
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.pagination}>
          <div className={styles.paginationControls}>
            <button
              type="button"
              className={styles.pageArrow}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              disabled={safeCurrentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            {visiblePages.map((page) => (
              <button
                type="button"
                key={page}
                className={`${styles.pageNumber} ${
                  safeCurrentPage === page ? styles.activePage : ""
                }`}
                onClick={() => {
                  setCurrentPage(page);
                  setSelectedRowId(null);
                }}
                aria-current={
                  safeCurrentPage === page ? "page" : undefined
                }
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              className={styles.pageArrow}
              onClick={() => {
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                );
                setSelectedRowId(null);
              }}
              disabled={safeCurrentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>

            <span className={styles.pageIndicator}>
              {safeCurrentPage}/{totalPages} pages
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  /* ---------- Add Customer Form ---------- */

  const renderAddForm = () => {
    const pinOptions = [
      ...new Set(
        selectedPostOffices
          .map((office) => String(office.Pincode || ""))
          .filter((pin) => /^\d{6}$/.test(pin))
      )
    ];

    return (
      <div className={styles.customers}>
        <div className={styles.pageHeader}>
          <div className={styles.pageHeadingGroup}>
            <button
              type="button"
              className={styles.detailsBackButton}
              onClick={handleBackToCustomers}
              aria-label="Back to customers"
            >
              <ArrowLeft />
            </button>

            <h1>Add New Customer</h1>
          </div>
        </div>

        <form
          className={styles.addCustomerForm}
          onSubmit={handleSaveCustomer}
          noValidate
        >
          <div className={styles.addFormTopActions}>
            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
            >
              <RefreshCcw size={16} />
              Reset
            </button>
          </div>

          {/* ---------- Contact Person Details ---------- */}

          <section className={styles.detailsCard}>
            <div className={styles.detailsSectionHeading}>
              <h3>Contact Person Details</h3>
            </div>

            <div className={styles.customerInfoGrid}>
              {renderEditableInfoCard({
                icon: UserRound,
                label: "Name",
                name: "customerName",
                placeholder: "Enter contact person name"
              })}

              {renderEditableInfoCard({
                icon: Mail,
                label: "Email",
                name: "customerEmail",
                placeholder: "Enter contact person email",
                type: "email",
                error: formErrors.customerEmail
              })}

              {renderEditableInfoCard({
                icon: Phone,
                label: "Mobile Number",
                name: "phone",
                placeholder: "+91 XXXXX XXXXX",
                type: "tel"
              })}
            </div>
          </section>

          {/* ---------- Company Details ---------- */}

          <section className={styles.detailsCard}>
            <div className={styles.detailsSectionHeading}>
              <h3>Company Details</h3>
            </div>

            <div className={styles.companyDetailsGroups}>

              {/* ---------- Company Information ---------- */}

              <div className={styles.companySubSection}>
                <div className={styles.companySubSectionHeading}>
                  <h4>Company Information</h4>
                </div>

                <div className={styles.companySubSectionGrid}>
                  {renderEditableInfoCard({
                    icon: Building2,
                    label: "Company Name",
                    name: "companyName",
                    placeholder: "Enter company name",
                    required: true,
                    error: formErrors.companyName
                  })}

                  {renderEditableInfoCard({
                    icon: UserRound,
                    label: "Owner Name",
                    name: "ownerName",
                    placeholder: "Enter owner name"
                  })}

                  {renderEditableInfoCard({
                    icon: Mail,
                    label: "Company Email",
                    name: "email",
                    placeholder: "Enter company email",
                    type: "email",
                    error: formErrors.email
                  })}

                  {renderEditableInfoCard({
                    icon: Hash,
                    label: "GSTIN",
                    name: "gstNo",
                    placeholder: "Enter GST number"
                  })}
                </div>
              </div>

              {/* ---------- Company Address ---------- */}

              <div className={styles.companySubSection}>
                <div className={styles.companySubSectionHeading}>
                  <h4>Company Address</h4>
                </div>

                <div className={styles.companySubSectionGrid}>

                  {/* STATE */}

                  <div className={styles.infoCard}>
                    <span className={styles.infoIcon}>
                      <MapPin size={19} />
                    </span>

                    <div className={styles.editableInfoContent}>
                      <label htmlFor="customer-state">State *</label>

                      <select
                        id="customer-state"
                        value={formData.state}
                        onChange={handleStateChange}
                        className={styles.addressSelect}
                        aria-invalid={Boolean(formErrors.state)}
                      >
                        <option value="">Select State</option>

                        {INDIAN_STATES.map((state) => (
                          <option key={state} value={state}>
                            {state}
                          </option>
                        ))}
                      </select>

                      {formErrors.state && (
                        <small className={styles.errorText}>
                          {formErrors.state}
                        </small>
                      )}
                    </div>
                  </div>

                  {/* CITY / DISTRICT */}

                  <div className={styles.infoCard}>
                    <span className={styles.infoIcon}>
                      <MapPin size={19} />
                    </span>

                    <div className={styles.editableInfoContent}>
                      <label htmlFor="customer-city">
                        City / District *
                      </label>

                      <input
                        id="customer-city"
                        type="text"
                        value={formData.city}
                        onChange={handleCityChange}
                        placeholder="Enter city or district"
                        disabled={!formData.state}
                        aria-invalid={Boolean(formErrors.city)}
                      />

                      {formErrors.city && (
                        <small className={styles.errorText}>
                          {formErrors.city}
                        </small>
                      )}
                    </div>
                  </div>

                  {/* LOCALITY / AREA */}

                  <div className={styles.infoCard}>
                    <span className={styles.infoIcon}>
                      <MapPin size={19} />
                    </span>

                    <div className={styles.editableInfoContent}>
                      <label htmlFor="customer-locality">
                        Locality / Area *
                      </label>

                      <input
                        id="customer-locality"
                        type="text"
                        value={formData.locality}
                        onChange={handleLocalityChange}
                        placeholder="Type locality (minimum 3 characters)"
                        disabled={!formData.city}
                        autoComplete="off"
                        aria-invalid={Boolean(formErrors.locality)}
                      />

                      {localityLoading && (
                        <small>Searching localities...</small>
                      )}

                      {localityError && (
                        <small className={styles.errorText}>
                          {localityError}
                        </small>
                      )}

                      {showLocalityOptions &&
                        formData.locality.length >= 3 &&
                        localityOptions.length > 0 && (
                          <div className={styles.localityDropdown}>
                            {localityOptions.map((office, index) => (
                              <button
                                type="button"
                                key={`${office.Name}-${office.Pincode}-${index}`}
                                onClick={() => handleSelectLocality(office)}
                                className={styles.localityOption}
                              >
                                <span>{office.Name}</span>
                                <small>
                                  {office.District}, {office.State}
                                </small>
                              </button>
                            ))}
                          </div>
                        )}

                      {showLocalityOptions &&
                        !localityLoading &&
                        formData.locality.length >= 3 &&
                        localityOptions.length === 0 &&
                        !localityError && (
                          <small>
                            No matching locality found. You can still enter
                            the PIN code manually.
                          </small>
                        )}

                      {formErrors.locality && (
                        <small className={styles.errorText}>
                          {formErrors.locality}
                        </small>
                      )}
                    </div>
                  </div>

                  {/* PIN CODE */}

                  <div className={styles.infoCard}>
                    <span className={styles.infoIcon}>
                      <Hash size={19} />
                    </span>

                    <div className={styles.editableInfoContent}>
                      <label htmlFor="customer-pincode">PIN Code *</label>

                      <input
                        id="customer-pincode"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        list="customer-pincode-options"
                        value={formData.pincode}
                        onChange={handlePincodeChange}
                        placeholder="Auto-filled or enter manually"
                        aria-invalid={Boolean(formErrors.pincode)}
                      />

                      {pinOptions.length > 1 && (
                        <>
                          <datalist id="customer-pincode-options">
                            {pinOptions.map((pin) => (
                              <option key={pin} value={pin} />
                            ))}
                          </datalist>

                          <small>
                            Multiple PIN codes found. Select a suggestion
                            or enter the correct PIN manually.
                          </small>
                        </>
                      )}

                      {pinOptions.length === 1 && (
                        <small>
                          PIN code populated from India Post. You can edit it.
                        </small>
                      )}

                      {formErrors.pincode && (
                        <small className={styles.errorText}>
                          {formErrors.pincode}
                        </small>
                      )}
                    </div>
                  </div>

                  {/* DETAILED ADDRESS */}

                  {renderEditableInfoCard({
                    icon: MapPin,
                    label: "Detailed Address",
                    name: "address",
                    placeholder:
                      "Enter building name, shop number, street, landmark, etc.",
                    required: true,
                    error: formErrors.address,
                    multiline: true
                  })}
                </div>
              </div>

              {/* ---------- Salesperson Information ---------- */}

              <div className={styles.companySubSection}>
                <div className={styles.companySubSectionHeading}>
                  <h4>Salesperson Information</h4>
                </div>

                <div className={styles.companySubSectionGrid}>
                  {renderEditableInfoCard({
                    icon: UserRound,
                    label: "Managed By",
                    name: "salespersonName",
                    placeholder: "Enter salesperson name"
                  })}
                </div>
              </div>

            </div>
          </section>

          {/* ---------- Form Footer ---------- */}

          <div className={styles.formFooter}>
            <div className={styles.formFooterActions}>
              <button type="submit" className={styles.saveButton}>
                Save Customer
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  };

  /* ---------- Success Screen ---------- */

  const renderSuccess = () => (
    <div className={styles.customers}>
      <div className={styles.successCard}>
        <div className={styles.successIcon}>
          <CheckCircle size={48} />
        </div>

        <h2>Customer Added Successfully!</h2>

        <p>
          {savedCustomer?.companyName} has been added to customers.
        </p>

        <div className={styles.successActions}>
          <button
            type="button"
            className={styles.addAnotherButton}
            onClick={handleAddAnother}
          >
            <Plus size={17} />
            Add Another
          </button>

          <button
            type="button"
            className={styles.saveButton}
            onClick={handleViewSavedCustomer}
          >
            View Customer
          </button>
        </div>
      </div>
    </div>
  );

  /* ---------- Customer Details Screen ---------- */

  const renderDetails = () => {
    if (!selectedCustomer) return null;

    const customer = selectedCustomer;

    return (
      <div className={styles.customers}>
        <div className={styles.detailsPageHeader}>
          <div className={styles.detailsHeadingGroup}>
            <button
              type="button"
              className={styles.detailsBackButton}
              onClick={handleBackToCustomers}
              aria-label="Back to customers"
            >
              <ArrowLeft />
            </button>

            <h1>Customer Details</h1>
          </div>

          <div className={styles.managedBy}>
            <span>Managed By:</span>
            <strong>
              {customer.managedBy ||
                customer.salespersonName ||
                "—"}
            </strong>
          </div>
        </div>

        <section className={styles.detailsCard}>
          <div className={styles.detailsSectionHeading}>
            <h3>Contact Person Details</h3>
          </div>

          <div className={styles.customerInfoGrid}>
            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <UserRound size={19} />
              </span>
              <div>
                <label>Name</label>
                <p>
                  {customer.contactPerson ||
                    customer.customerName ||
                    "—"}
                </p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <Mail size={19} />
              </span>
              <div>
                <label>Email</label>
                <p>
                  {customer.contactPersonEmail ||
                    customer.customerEmail ||
                    "—"}
                </p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <Phone size={19} />
              </span>
              <div>
                <label>Mobile Number</label>
                <p>
                  {customer.contactPersonMobile ||
                    customer.phone ||
                    "—"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.detailsCard}>
          <div className={styles.detailsSectionHeading}>
            <h3>Company Details</h3>
          </div>

          <div className={styles.customerInfoGrid}>
            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <Building2 size={19} />
              </span>
              <div>
                <label>Company Name</label>
                <p>{customer.companyName || "—"}</p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <UserRound size={19} />
              </span>
              <div>
                <label>Owner Name</label>
                <p>{customer.ownerName || "—"}</p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <Mail size={19} />
              </span>
              <div>
                <label>Company Email</label>
                <p>{customer.email || "—"}</p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <Hash size={19} />
              </span>
              <div>
                <label>GSTIN</label>
                <p>{customer.gstNo || "—"}</p>
              </div>
            </div>

            {/* Structured Company Address */}

            <div className={`${styles.infoCard} ${styles.addressCard}`}>
              <span className={styles.infoIcon}>
                <MapPin size={19} />
              </span>

              <div>
                <label>Company Address</label>

                <p>{customer.state || "—"}</p>
                <p>{customer.city || "—"}</p>
                <p>{customer.locality || "—"}</p>
                <p>{customer.pincode || "—"}</p>
                <p>{customer.address || "—"}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  };

  return (
    <>
      {currentView === "list" && renderList()}
      {currentView === "add" && renderAddForm()}
      {currentView === "success" && renderSuccess()}
      {currentView === "details" && renderDetails()}
    </>
  );
}

export default Customers;
