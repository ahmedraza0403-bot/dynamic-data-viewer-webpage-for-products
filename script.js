const productsContainer = document.getElementById("productsContainer");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const categoryFilter = document.getElementById("categoryFilter");
const searchInput = document.getElementById("searchInput");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageNumber = document.getElementById("pageNumber");

let allProducts = [];
let filteredProducts = [];

let currentPage = 1;
const productsPerPage = 6;

let debounceTimer;

// ==========================
// Fetch Products
// ==========================
async function fetchProducts() {

    loading.classList.remove("hidden");
    error.classList.add("hidden");

    try {

        const response = await fetch("https://fakestoreapi.com/products");

        if (!response.ok) {
            throw new Error("Failed to fetch products.");
        }

        const products = await response.json();

        allProducts = products;

        loadCategories(products);

        restorePreferences();

    } catch (err) {

        error.textContent = err.message;
        error.classList.remove("hidden");

    } finally {

        loading.classList.add("hidden");

    }

}

// ==========================
// Display Products
// ==========================
function displayProducts(products) {

    filteredProducts = products;

    productsContainer.innerHTML = "";

    const start = (currentPage - 1) * productsPerPage;
    const end = start + productsPerPage;

    const paginatedProducts = products.slice(start, end);

    if (paginatedProducts.length === 0) {

        productsContainer.innerHTML = `
            <h2 style="text-align:center;width:100%;">
                No products found.
            </h2>
        `;

        updatePagination();

        return;
    }

    paginatedProducts.forEach(product => {

        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="${product.title}">

            <div class="product-info">

                <h3>${product.title}</h3>

                <p class="category">${product.category}</p>

                <p class="price">$${product.price}</p>

            </div>
        `;

        productsContainer.appendChild(card);

    });

    updatePagination();

}

// ==========================
// Pagination
// ==========================
function updatePagination() {

    pageNumber.textContent = currentPage;

    prevBtn.disabled = currentPage === 1;

    nextBtn.disabled =
        currentPage >= Math.ceil(filteredProducts.length / productsPerPage);

}

prevBtn.addEventListener("click", () => {

    if (currentPage > 1) {

        currentPage--;

        displayProducts(filteredProducts);

    }

});

nextBtn.addEventListener("click", () => {

    if (currentPage < Math.ceil(filteredProducts.length / productsPerPage)) {

        currentPage++;

        displayProducts(filteredProducts);

    }

});

// ==========================
// Categories
// ==========================
function loadCategories(products) {

    const categories = [...new Set(products.map(product => product.category))];

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;

        option.textContent = category;

        categoryFilter.appendChild(option);

    });

}

// ==========================
// Apply Filters
// ==========================
function applyFilters() {

    const selectedCategory = categoryFilter.value;

    const searchText = searchInput.value.toLowerCase();

    let products = allProducts;

    if (selectedCategory !== "all") {

        products = products.filter(product =>
            product.category === selectedCategory
        );

    }

    products = products.filter(product =>
        product.title.toLowerCase().includes(searchText)
    );

    currentPage = 1;

    displayProducts(products);

}

// ==========================
// Category Filter
// ==========================
categoryFilter.addEventListener("change", function () {

    localStorage.setItem("selectedCategory", this.value);

    applyFilters();

});

// ==========================
// Search (Debounce)
// ==========================
searchInput.addEventListener("input", function () {

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {

        localStorage.setItem("searchText", this.value);

        applyFilters();

    }, 300);

});

// ==========================
// Restore Preferences
// ==========================
function restorePreferences() {

    const savedCategory = localStorage.getItem("selectedCategory");

    const savedSearch = localStorage.getItem("searchText");

    if (savedCategory) {

        categoryFilter.value = savedCategory;

    }

    if (savedSearch) {

        searchInput.value = savedSearch;

    }

    applyFilters();

}

// ==========================
// Start App
// ==========================
fetchProducts();