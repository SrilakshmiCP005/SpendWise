
// =============================================
// SPENDWISE - PERSONAL FINANCE MANAGER
// Complete JavaScript Application
// =============================================


// =============================================
// 1. INITIAL DATA AND ELEMENTS
// =============================================

let transactions = JSON.parse(
    localStorage.getItem("spendwiseTransactions") || "[]"
);

let budgets = JSON.parse(
    localStorage.getItem("spendwiseBudgets") || "[]"
);

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const transactionList = document.getElementById("transactionList");

const transactionModal = document.getElementById("transactionModal");
const addTransactionBtn = document.getElementById("addTransactionBtn");
const closeModal = document.getElementById("closeModal");
const transactionForm = document.getElementById("transactionForm");

const titleInput = document.getElementById("titleInput");
const amountInput = document.getElementById("amountInput");
const typeInput = document.getElementById("typeInput");
const categoryInput = document.getElementById("categoryInput");
const dateInput = document.getElementById("dateInput");

const searchInput = document.getElementById("searchTransaction");
const typeFilter = document.getElementById("filterType");
const categoryFilter = document.getElementById("filterCategory");
const exportButton = document.getElementById("exportCSV");

const budgetForm = document.getElementById("budgetForm");
const budgetList = document.getElementById("budgetList");


// =============================================
// 2. HELPER FUNCTIONS
// =============================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(Number(amount) || 0);
}

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseTransactionDate(dateString) {
    if (!dateString) return null;

    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        const [year, month, day] = dateString.split("-").map(Number);
        return new Date(year, month - 1, day);
    }

    const parsed = new Date(dateString);

    return Number.isNaN(parsed.getTime()) ? null : parsed;
}


// =============================================
// 3. LOCAL STORAGE
// =============================================

function saveTransactions() {
    localStorage.setItem(
        "spendwiseTransactions",
        JSON.stringify(transactions)
    );
}

function saveBudgets() {
    localStorage.setItem(
        "spendwiseBudgets",
        JSON.stringify(budgets)
    );
}


// =============================================
// 4. DASHBOARD CALCULATIONS
// =============================================

function updateDashboard() {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const totalExpenses = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const totalBalance = totalIncome - totalExpenses;

    if (balanceElement) {
        balanceElement.textContent = formatCurrency(totalBalance);
    }

    if (incomeElement) {
        incomeElement.textContent = formatCurrency(totalIncome);
    }

    if (expenseElement) {
        expenseElement.textContent = formatCurrency(totalExpenses);
    }

    displayTransactions();
    updateCharts();
    displayBudgets();
}


// =============================================
// 5. DISPLAY TRANSACTIONS
// =============================================

function displayTransactions() {

    if (!transactionList) return;

    transactionList.innerHTML = "";

    const searchValue = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const selectedType = typeFilter
        ? typeFilter.value
        : "all";

    const selectedCategory = categoryFilter
        ? categoryFilter.value
        : "all";

    const filteredTransactions = transactions.filter(item => {

        const matchesSearch = String(item.title)
            .toLowerCase()
            .includes(searchValue);

        const matchesType =
            selectedType === "all" ||
            item.type === selectedType;

        const matchesCategory =
            selectedCategory === "all" ||
            item.category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;
    });

    if (filteredTransactions.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No matching transactions found.";

        transactionList.appendChild(message);

        return;
    }

    filteredTransactions.forEach(transaction => {

        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");
        details.className = "transaction-details";

        const title = document.createElement("strong");
        title.textContent = transaction.title;

        const category = document.createElement("small");

        category.textContent =
            `${transaction.category} • ${transaction.date}`;

        details.append(title, category);

        const amount = document.createElement("strong");

        amount.className = transaction.type;

        amount.textContent =
            `${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}`;

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", () => {
            editTransaction(transaction.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        actions.append(editButton, deleteButton);

        item.append(details, amount, actions);

        transactionList.appendChild(item);
    });
}


// =============================================
// 6. ADD TRANSACTION
// =============================================

function addTransaction(event) {

    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);

    if (!title || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {
        id: Date.now() + Math.random(),
        title: title,
        amount: amount,
        type: typeInput.value,
        category: categoryInput.value,
        date: dateInput.value || getTodayDate()
    };

    transactions.push(transaction);

    saveTransactions();

    updateDashboard();

    transactionForm.reset();

    dateInput.value = getTodayDate();

    if (transactionModal) {
        transactionModal.style.display = "none";
    }
}


// =============================================
// 7. EDIT TRANSACTION
// =============================================

function editTransaction(id) {

    const transaction = transactions.find(
        item => item.id === id
    );

    if (!transaction) return;

    const newTitle = prompt(
        "Enter transaction name:",
        transaction.title
    );

    if (newTitle === null) return;

    if (!newTitle.trim()) {
        alert("Transaction name cannot be empty.");
        return;
    }

    const newAmount = prompt(
        "Enter transaction amount:",
        transaction.amount
    );

    if (newAmount === null) return;

    const amount = Number(newAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    transaction.title = newTitle.trim();
    transaction.amount = amount;

    saveTransactions();

    updateDashboard();
}


// =============================================
// 8. DELETE TRANSACTION
// =============================================

function deleteTransaction(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmation) return;

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();

    updateDashboard();
}


// =============================================
// 9. TRANSACTION MODAL
// =============================================

if (addTransactionBtn && transactionModal) {

    addTransactionBtn.addEventListener("click", () => {

        transactionForm.reset();

        dateInput.value = getTodayDate();

        transactionModal.style.display = "flex";
    });
}

if (closeModal && transactionModal) {

    closeModal.addEventListener("click", () => {
        transactionModal.style.display = "none";
    });
}

if (transactionModal) {

    transactionModal.addEventListener("click", event => {

        if (event.target === transactionModal) {
            transactionModal.style.display = "none";
        }
    });
}

if (transactionForm) {

    transactionForm.addEventListener("submit", addTransaction);
}


// =============================================
// 10. FINANCIAL ANALYTICS
// =============================================

let monthlyChart = null;
let categoryChart = null;

function updateCharts() {

    if (typeof Chart === "undefined") {
        console.warn("Chart.js is not loaded.");
        return;
    }

    const monthlyCanvas = document.getElementById("monthlyChart");
    const categoryCanvas = document.getElementById("categoryChart");

    if (!monthlyCanvas || !categoryCanvas) return;

    const today = new Date();

    const months = [];

    for (let i = 5; i >= 0; i--) {

        months.push(
            new Date(today.getFullYear(), today.getMonth() - i, 1)
        );
    }

    const monthLabels = months.map(date =>
        date.toLocaleDateString("en-IN", {
            month: "short",
            year: "2-digit"
        })
    );

    const incomeData = months.map(month => {

        return transactions
            .filter(item => {

                const date = parseTransactionDate(item.date);

                return date &&
                    date.getMonth() === month.getMonth() &&
                    date.getFullYear() === month.getFullYear() &&
                    item.type === "income";
            })
            .reduce((sum, item) => sum + Number(item.amount), 0);
    });

    const expenseData = months.map(month => {

        return transactions
            .filter(item => {

                const date = parseTransactionDate(item.date);

                return date &&
                    date.getMonth() === month.getMonth() &&
                    date.getFullYear() === month.getFullYear() &&
                    item.type === "expense";
            })
            .reduce((sum, item) => sum + Number(item.amount), 0);
    });

    if (monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(monthlyCanvas, {

        type: "bar",

        data: {
            labels: monthLabels,

            datasets: [
                {
                    label: "Income",
                    data: incomeData,
                    backgroundColor: "#2563eb",
                    borderRadius: 5
                },
                {
                    label: "Expenses",
                    data: expenseData,
                    backgroundColor: "#f97316",
                    borderRadius: 5
                }
            ]
        },

        options: {
            responsive: true,

            plugins: {
                legend: {
                    position: "bottom"
                }
            },

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });


    // Category-wise expense chart

    const currentExpenses = transactions.filter(item => {

        const date = parseTransactionDate(item.date);

        return date &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear() &&
            item.type === "expense";
    });

    const categoryTotals = {};

    currentExpenses.forEach(item => {

        categoryTotals[item.category] =
            (categoryTotals[item.category] || 0) +
            Number(item.amount);
    });

    const categoryLabels = Object.keys(categoryTotals);

    const categoryValues = Object.values(categoryTotals);

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(categoryCanvas, {

        type: "doughnut",

        data: {
            labels: categoryLabels.length
                ? categoryLabels
                : ["No expenses yet"],

            datasets: [{
                data: categoryValues.length
                    ? categoryValues
                    : [1],

                backgroundColor: [
                    "#2563eb",
                    "#f97316",
                    "#16a34a",
                    "#a855f7",
                    "#eab308",
                    "#ec4899",
                    "#64748b"
                ],

                borderWidth: 2
            }]
        },

        options: {
            responsive: true,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}


// =============================================
// 11. BUDGET MANAGEMENT
// =============================================

function getCategoryExpense(category) {

    const today = new Date();

    return transactions
        .filter(item => {

            const date = parseTransactionDate(item.date);

            return date &&
                date.getMonth() === today.getMonth() &&
                date.getFullYear() === today.getFullYear() &&
                item.type === "expense" &&
                item.category === category;
        })
        .reduce((total, item) => total + Number(item.amount), 0);
}


function displayBudgets() {

    if (!budgetList) return;

    budgetList.innerHTML = "";

    if (budgets.length === 0) {

        budgetList.innerHTML =
            '<p class="empty-message">No budgets created yet.</p>';

        return;
    }

    budgets.forEach(budget => {

        const spent = getCategoryExpense(budget.category);

        const remaining = budget.amount - spent;

        const percentage = (spent / budget.amount) * 100;

        const progress = Math.min(percentage, 100);

        let status = "Within budget";
        let progressClass = "";

        if (percentage >= 100) {

            status = "Budget exceeded!";
            progressClass = "danger";

        } else if (percentage >= 80) {

            status = "Approaching budget limit";
            progressClass = "warning";
        }

        const card = document.createElement("div");
        card.className = "budget-card";

        const header = document.createElement("div");
        header.className = "budget-card-header";

        const info = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = budget.category;

        const limit = document.createElement("p");

        limit.textContent =
            "Monthly limit: " + formatCurrency(budget.amount);

        info.append(heading, limit);

        const deleteButton = document.createElement("button");

        deleteButton.className = "budget-delete";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {

            budgets = budgets.filter(
                item => item.id !== budget.id
            );

            saveBudgets();
            displayBudgets();
        });

        header.append(info, deleteButton);

        const spentText = document.createElement("p");

        spentText.textContent =
            "Spent: " + formatCurrency(spent);

        const progressBar = document.createElement("div");
        progressBar.className = "budget-progress";

        const fill = document.createElement("div");

        fill.className =
            "budget-progress-fill " + progressClass;

        fill.style.width = progress + "%";

        progressBar.appendChild(fill);

        const statusText = document.createElement("p");

        statusText.className = "budget-status";
        statusText.textContent = status;

        const remainingText = document.createElement("p");

        remainingText.textContent = remaining >= 0
            ? "Remaining: " + formatCurrency(remaining)
            : "Exceeded by: " + formatCurrency(Math.abs(remaining));

        card.append(
            header,
            spentText,
            progressBar,
            statusText,
            remainingText
        );

        budgetList.appendChild(card);
    });
}


// Add and update budgets

if (budgetForm) {

    budgetForm.addEventListener("submit", event => {

        event.preventDefault();

        const category =
            document.getElementById("budgetCategory").value;

        const amount = Number(
            document.getElementById("budgetAmount").value
        );

        if (!Number.isFinite(amount) || amount <= 0) {

            alert("Please enter a valid budget amount.");

            return;
        }

        const existingBudget = budgets.find(
            item => item.category === category
        );

        if (existingBudget) {

            existingBudget.amount = amount;

        } else {

            budgets.push({
                id: Date.now() + Math.random(),
                category: category,
                amount: amount
            });
        }

        saveBudgets();

        displayBudgets();

        budgetForm.reset();
    });
}


// =============================================
// 12. SEARCH AND FILTER
// =============================================

if (searchInput) {

    searchInput.addEventListener("input", () => {
        displayTransactions();
    });
}

if (typeFilter) {

    typeFilter.addEventListener("change", () => {
        displayTransactions();
    });
}

if (categoryFilter) {

    categoryFilter.addEventListener("change", () => {
        displayTransactions();
    });
}


// =============================================
// 13. CSV EXPORT
// =============================================

if (exportButton) {

    exportButton.addEventListener("click", () => {

        if (transactions.length === 0) {

            alert("No transactions available to export.");

            return;
        }

        const headers = [
            "Transaction",
            "Amount",
            "Type",
            "Category",
            "Date"
        ];

        const rows = transactions.map(item => [

            item.title,
            item.amount,
            item.type,
            item.category,
            item.date

        ]);

        const csvContent = [headers, ...rows]

            .map(row =>

                row.map(value =>

                    `"${String(value).replace(/"/g, '""')}"`

                ).join(",")

            ).join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            {
                type: "text/csv;charset=utf-8;"
            }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "SpendWise_Transactions.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);
    });
}


// =============================================
// 14. INITIALIZE APPLICATION
// =============================================

if (dateInput) {
    dateInput.value = getTodayDate();
}

updateDashboard();

console.log("SpendWise application initialized successfully!");
