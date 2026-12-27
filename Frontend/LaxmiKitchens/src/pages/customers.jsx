
import React, { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  ArrowLeft,
  FileText,
  RefreshCcw,
  CheckCircle,
  Building2,
  Mail,
  Phone,
  MapPin,
  Hash,
  UserRound,
  Store,
  ClipboardList,
  Wallet,
  Truck,
  ShoppingCart
} from "lucide-react";

import customerData from "../DumyData/CustomersData.json";
import styles from "../Styles/Customers.module.css";

const initialCustomers = customerData.customers;

const emptyForm = {
  companyName: "",
  email: "",
  phone: "",
  address: "",
  gstNo: "",
  contactPerson: "",
  customerType: "",
  status: "Active",
  remarks: ""
};

function Customers() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [currentView, setCurrentView] = useState("list");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [savedCustomer, setSavedCustomer] = useState(null);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (customer.companyName || "").toLowerCase().includes(searchText) ||
        (customer.email || "").toLowerCase().includes(searchText) ||
        (customer.phone || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All Status" ||
        customer.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, statusFilter]);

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

  const validateForm = () => {
    const errors = {};

    if (!formData.companyName.trim()) {
      errors.companyName = "Company name is required.";
    }

    if (!formData.address.trim()) {
      errors.address = "Address is required.";
    }

    if (
      formData.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      errors.email = "Enter a valid email address.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSaveCustomer = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const newCustomer = {
      id: `CUS-${String(
        Math.max(
          0,
          ...customers.map((customer) =>
            Number(customer.id.replace("CUS-", "")) || 0
          )
        ) + 1
      ).padStart(3, "0")}`,

      ...formData,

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
    setCurrentView("success");
  };

  const handleReset = () => {
    setFormData(emptyForm);
    setFormErrors({});
  };

  const handleAddCustomer = () => {
    setFormData(emptyForm);
    setFormErrors({});
    setSavedCustomer(null);
    setCurrentView("add");
  };

  const handleViewCustomer = (customer) => {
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
    setSavedCustomer(null);
    setCurrentView("add");
  };

  const handleViewSavedCustomer = () => {
    if (!savedCustomer) return;

    setSelectedCustomer(savedCustomer);
    setCurrentView("details");
  };

  const renderList = () => (
    <div className={styles.customers}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Customers</h1>
          <p>Manage and view your customer information</p>
        </div>

        <button
          type="button"
          className={styles.addButton}
          onClick={handleAddCustomer}
        >
          <Plus size={18} />
          Add Customer
        </button>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>All Customers</h3>

          <div className={styles.tableActions}>
            <div className={styles.searchBox}>
              <Search size={18} />

              <input
                type="text"
                placeholder="Search customers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className={styles.statusFilter}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All Status">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td className={styles.companyName}>
                    {customer.companyName}
                  </td>

                  <td>{customer.email || "—"}</td>

                  <td>
                    <span
                      className={`${styles.status} ${
                        customer.status === "Active"
                          ? styles.active
                          : styles.inactive
                      }`}
                    >
                      {customer.status}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className={styles.viewButton}
                      title="View customer"
                      onClick={() => handleViewCustomer(customer)}
                    >
                      <Eye size={17} />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan="4" className={styles.noData}>
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.pagination}>
          Showing {filteredCustomers.length > 0 ? 1 : 0} to{" "}
          {filteredCustomers.length} of {filteredCustomers.length} customers
        </div>
      </div>
    </div>
  );

  const renderAddForm = () => (
    <div className={styles.customers}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Add New Customer</h1>
          <p>Add a new customer to your customer directory</p>
        </div>
      </div>

      <form
        className={styles.formCard}
        onSubmit={handleSaveCustomer}
        noValidate
      >
        <div className={styles.formSection}>
          <h3>Customer Information</h3>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>
                Company Name <span>*</span>
              </label>

              <input
                type="text"
                name="companyName"
                placeholder="Enter company name"
                value={formData.companyName}
                onChange={handleInputChange}
                className={formErrors.companyName ? styles.inputError : ""}
              />

              {formErrors.companyName && (
                <small className={styles.errorText}>
                  {formErrors.companyName}
                </small>
              )}
            </div>

            <div className={styles.formGroup}>
              <label>Email</label>

              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleInputChange}
                className={formErrors.email ? styles.inputError : ""}
              />

              {formErrors.email && (
                <small className={styles.errorText}>
                  {formErrors.email}
                </small>
              )}
            </div>

            <div className={styles.formGroup}>
              <label>Phone No.</label>

              <input
                type="tel"
                name="phone"
                placeholder="+91 XXXXX XXXXX"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label>
                Address <span>*</span>
              </label>

              <textarea
                name="address"
                placeholder="Enter complete address"
                rows="3"
                value={formData.address}
                onChange={handleInputChange}
                className={formErrors.address ? styles.inputError : ""}
              />

              {formErrors.address && (
                <small className={styles.errorText}>
                  {formErrors.address}
                </small>
              )}
            </div>
          </div>
        </div>

        <div className={styles.formSection}>
          <h3>Additional Details</h3>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>GST No.</label>

              <input
                type="text"
                name="gstNo"
                placeholder="Enter GST number"
                value={formData.gstNo}
                onChange={handleInputChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Contact Person</label>

              <input
                type="text"
                name="contactPerson"
                placeholder="Enter contact person name"
                value={formData.contactPerson}
                onChange={handleInputChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Customer Type</label>

              <input
                type="text"
                name="customerType"
                placeholder="Enter customer type"
                value={formData.customerType}
                onChange={handleInputChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Status</label>

              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <label>Remarks</label>

              <textarea
                name="remarks"
                placeholder="Any additional remarks..."
                rows="3"
                value={formData.remarks}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </div>

        <div className={styles.formFooter}>
          <button
            type="button"
            className={styles.backButton}
            onClick={handleBackToCustomers}
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <div className={styles.formFooterActions}>
            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
            >
              <RefreshCcw size={16} />
              Reset
            </button>

            <button type="submit" className={styles.saveButton}>
              Save Customer
            </button>
          </div>
        </div>
      </form>
    </div>
  );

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

  const renderDetails = () => {
    if (!selectedCustomer) return null;

    const customer = selectedCustomer;
    const workflow = customer.workflow || {};

    const getStatus = (value) => {
      if (value && typeof value === "object") {
        return value.status || "Not Started";
      }

      return value || "Not Started";
    };

    const quotation = workflow.quotation;

    const quotationStatus = getStatus(quotation);

    const quotationDocumentUrl =
      quotation && typeof quotation === "object"
        ? quotation.documentUrl || quotation.url || null
        : null;

    const workflowItems = [
      {
        title: "Quotation",
        description: "Quotation progress",
        status: quotationStatus,
        documentUrl: quotationDocumentUrl,
        icon: <FileText size={21} />
      },
      {
        title: "PO from Customer",
        description: "Purchase order status",
        status: getStatus(workflow.purchaseOrder),
        icon: <ShoppingCart size={21} />
      },
      {
        title: "Advanced Payment",
        description: "Payment status",
        status: getStatus(workflow.advancedPayment),
        amount: workflow.advancedPayment?.amount || 0,
        icon: <Wallet size={21} />
      },
      {
        title: "Product Delivery",
        description: "Delivery progress",
        status: getStatus(workflow.productDelivery),
        icon: <Truck size={21} />
      }
    ];

    return (
      <div className={styles.customers}>
        <div className={styles.pageHeader}>
          <div>
            <h1>Customer Details</h1>
            <p>View customer information and workflow progress</p>
          </div>

          <button
            type="button"
            className={styles.backButton}
            onClick={handleBackToCustomers}
          >
            <ArrowLeft size={17} />
            Back to Customers
          </button>
        </div>

        {/* Company Information */}
        <section className={styles.detailsCard}>
          <div className={styles.detailsHeader}>
            <div className={styles.sectionTitle}>
              <span className={styles.sectionIcon}>
                <Building2 size={20} />
              </span>

              <div>
                <h3>Company Information</h3>
                <p>Basic details about this customer</p>
              </div>
            </div>

            <span
              className={`${styles.status} ${
                customer.status === "Active"
                  ? styles.active
                  : styles.inactive
              }`}
            >
              {customer.status}
            </span>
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
                <Mail size={19} />
              </span>
              <div>
                <label>Email Address</label>
                <p>{customer.email || "—"}</p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <Phone size={19} />
              </span>
              <div>
                <label>Phone Number</label>
                <p>{customer.phone || "—"}</p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <Hash size={19} />
              </span>
              <div>
                <label>GST Number</label>
                <p>{customer.gstNo || "—"}</p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <UserRound size={19} />
              </span>
              <div>
                <label>Contact Person</label>
                <p>{customer.contactPerson || "—"}</p>
              </div>
            </div>

            <div className={styles.infoCard}>
              <span className={styles.infoIcon}>
                <Store size={19} />
              </span>
              <div>
                <label>Customer Type</label>
                <p>{customer.customerType || "—"}</p>
              </div>
            </div>

            <div className={`${styles.infoCard} ${styles.addressCard}`}>
              <span className={styles.infoIcon}>
                <MapPin size={19} />
              </span>
              <div>
                <label>Business Address</label>
                <p>{customer.address || "—"}</p>
              </div>
            </div>

            {customer.remarks && (
              <div className={`${styles.infoCard} ${styles.addressCard}`}>
                <span className={styles.infoIcon}>
                  <FileText size={19} />
                </span>
                <div>
                  <label>Remarks</label>
                  <p>{customer.remarks}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Workflow Tracking */}
        <section className={styles.detailsCard}>
          <div className={styles.detailsHeader}>
            <div className={styles.sectionTitle}>
              <span className={styles.sectionIcon}>
                <ClipboardList size={20} />
              </span>

              <div>
                <h3>Workflow Tracking</h3>
                <p>Track the progress of this customer's orders</p>
              </div>
            </div>
          </div>

          <div className={styles.workflowGrid}>
            {workflowItems.map((item, index) => (
              <div
                className={styles.workflowCard}
                key={item.title}
                data-status={item.status}
              >
                <div className={styles.workflowTop}>
                  <span className={styles.workflowIcon}>
                    {item.icon}
                  </span>

                  <span className={styles.workflowNumber}>
                    0{index + 1}
                  </span>
                </div>

                <h4>{item.title}</h4>

                <p className={styles.workflowDescription}>
                  {item.description}
                </p>

                {item.amount > 0 && (
                  <p className={styles.workflowDescription}>
                    ₹{Number(item.amount).toLocaleString("en-IN")}
                  </p>
                )}

                <div className={styles.workflowStatus}>
                  <span className={styles.workflowDot}></span>
                  {item.status}
                </div>

                {item.title === "Quotation" &&
                  item.status === "Sent" &&
                  item.documentUrl && (
                    <a
                      href={item.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.workflowViewButton}
                    >
                      <Eye size={15} />
                      View Quotation
                    </a>
                  )}
              </div>
            ))}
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
