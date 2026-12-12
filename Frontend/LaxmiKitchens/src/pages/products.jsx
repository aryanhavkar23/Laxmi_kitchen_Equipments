
import React, { useState } from "react";
import { Plus, Search, Eye } from "lucide-react";
import styles from "../Styles/Products.module.css";

const productData = [
  {
    id: "PR-001",
    name: "Commercial Gas Stove",
    category: "Cooking Equipment",
    price: "₹15,000",
    stock: 25,
  },
  {
    id: "PR-002",
    name: "Stainless Steel Table",
    category: "Kitchen Furniture",
    price: "₹12,500",
    stock: 18,
  },
  {
    id: "PR-003",
    name: "Commercial Refrigerator",
    category: "Refrigeration",
    price: "₹45,000",
    stock: 10,
  },
  {
    id: "PR-004",
    name: "Exhaust Hood",
    category: "Ventilation",
    price: "₹22,000",
    stock: 0,
  },
];

function Products() {
  const [search, setSearch] = useState("");

  const filteredProducts = productData.filter((product) =>
    `${product.id} ${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className={styles.products}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Products</h1>
          <p>Manage your kitchen equipment and products</p>
        </div>

        <button className={styles.addButton}>
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>All Products</h3>

          <div className={styles.searchBox}>
            <Search size={18} />

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>{product.price}</td>
                  <td>
                    <span
                      className={`${styles.stock} ${
                        product.stock === 0
                          ? styles.outOfStock
                          : styles.inStock
                      }`}
                    >
                      {product.stock === 0
                        ? "Out of Stock"
                        : `${product.stock} Units`}
                    </span>
                  </td>
                  <td>
                    <button
                      className={styles.viewButton}
                      title="View product"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="6" className={styles.noData}>
                    No products found.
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

export default Products;
