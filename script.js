let transactions = JSON.parse(localStorage.getItem('pro_budget_data')) || [];
const SPENDING_LIMIT = 100; // Limit untuk fitur highlight
let chartInstance = null;

// DOM Elements
const form = document.getElementById('exp-form');
const themeBtn = document.getElementById('theme-toggle');

// 1. Fitur: Dark/Light Mode
function updateThemeIcon(theme) {
    const icon = themeBtn.querySelector('.theme-icon');
    icon.textContent = theme === 'dark' ? '🌙' : '☀️';
    themeBtn.title = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
}

themeBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

// Load saved theme
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

function updateUI() {
    const listEl = document.getElementById('transaction-list');
    const balanceEl = document.getElementById('total-balance');
    listEl.innerHTML = '';
    let total = 0;
    const categoryTotals = {};

    transactions.forEach((t, index) => {
        const amount = parseFloat(t.amount);
        total += amount;
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + amount;

        const div = document.createElement('div');
        div.className = 'transaction-item';
        
        // 2. Fitur: Highlight Spending over Limit ($100)
        if (amount > SPENDING_LIMIT) {
            div.classList.add('limit-warning');
        }

        div.innerHTML = `
            <div>
                <strong>${t.name}</strong> <br>
                <small>${t.category}</small>
            </div>
            <div style="text-align:right">
                <span>$${amount.toFixed(2)}</span> <br>
                <button onclick="remove(${index})" style="color:red; border:none; background:none; cursor:pointer">Delete</button>
            </div>
        `;
        listEl.appendChild(div);
    });

    balanceEl.innerText = `$${total.toFixed(2)}`;
    renderChart(categoryTotals);
    localStorage.setItem('pro_budget_data', JSON.stringify(transactions));
}

// 3. Fitur: Custom Categories (Handled by input list & logic)
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const newItem = {
        name: document.getElementById('item-name').value,
        amount: document.getElementById('amount').value,
        category: document.getElementById('category-input').value // Mengambil teks input manual
    };
    transactions.push(newItem);
    form.reset();
    updateUI();
});

function renderChart(data) {
    const ctx = document.getElementById('budgetChart').getContext('2d');
    if (chartInstance) chartInstance.destroy();
    
    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(data),
            datasets: [{
                data: Object.values(data),
                backgroundColor: ['#3498db', '#2ecc71', '#f1c40f', '#e74c3c', '#9b59b6', '#1abc9c']
            }]
        },
        options: { plugins: { legend: { display: false } } }
    });
}

function remove(i) {
    transactions.splice(i, 1);
    updateUI();
}

updateUI();