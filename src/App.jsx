
import { useState, useEffect } from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'
import './App.css'

const categories = [
  'Food', 'Transport', 'Shopping', 'Education',
  'Entertainment', 'Health', 'Other'
]

const incomeSources = [
  'Salary', 'Freelance', 'Business',
  'Pocket Money', 'Investment', 'Other'
]

const chartColors = [
  '#6366f1', '#10b981', '#f59e0b',
  '#ec4899', '#8b5cf6', '#06b6d4', '#64748b'
]

const today = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const money = value =>
  Number(value).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  })

function App() {
  const [expenses, setExpenses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('expenses')) || []
    } catch {
      return []
    }
  })

  const [income, setIncome] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('income')) || []
    } catch {
      return []
    }
  })

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('theme') === 'dark'
  )

  const [budget, setBudget] = useState(() => {
    return Number(localStorage.getItem('monthlyBudget')) || 10000
  })

  const [budgetInput, setBudgetInput] = useState(String(budget))

  // Mobile navigation
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false)
  const [activeMobileTab, setActiveMobileTab] = useState('home')

  // Expense form
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [date, setDate] = useState(today())
  const [editingId, setEditingId] = useState(null)

  // Income form
  const [incomeTitle, setIncomeTitle] = useState('')
  const [incomeAmount, setIncomeAmount] = useState('')
  const [incomeSource, setIncomeSource] = useState('Salary')
  const [incomeDate, setIncomeDate] = useState(today())
  const [editingIncomeId, setEditingIncomeId] = useState(null)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('All')
  const [incomeSearch, setIncomeSearch] = useState('')

  // Save data
  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses))
  }, [expenses])

  useEffect(() => {
    localStorage.setItem('income', JSON.stringify(income))
  }, [income])

  useEffect(() => {
    localStorage.setItem('monthlyBudget', String(budget))
  }, [budget])

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      darkMode ? 'dark' : 'light'
    )
    localStorage.setItem('theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  const toggleTheme = () => setDarkMode(prev => !prev)

  // Mobile navigation helpers
  function goToMobileTab(tab) {
    setActiveMobileTab(tab)
    setMobileMoreOpen(false)
  }

  function closeMobileMenu() {
    setMobileMoreOpen(false)
  }

  const currentMonth = today().slice(0, 7)

  // Financial calculations
  const totalExpenses = expenses.reduce(
    (sum, item) => sum + Number(item.amount), 0
  )

  const totalIncome = income.reduce(
    (sum, item) => sum + Number(item.amount), 0
  )

  const monthlyExpenses = expenses.filter(
    item => item.date.startsWith(currentMonth)
  )

  const monthlyIncome = income.filter(
    item => item.date.startsWith(currentMonth)
  )

  const monthlyTotal = monthlyExpenses.reduce(
    (sum, item) => sum + Number(item.amount), 0
  )

  const monthlyIncomeTotal = monthlyIncome.reduce(
    (sum, item) => sum + Number(item.amount), 0
  )

  const savings = totalIncome - totalExpenses
  const monthlySavings = monthlyIncomeTotal - monthlyTotal

  const savingsRate = totalIncome > 0
    ? (savings / totalIncome) * 100
    : 0

  const remainingBudget = budget - monthlyTotal

  const budgetPercentage = budget > 0
    ? (monthlyTotal / budget) * 100
    : 0

  const categoryCount = new Set(
    expenses.map(item => item.category)
  ).size

  // Expense chart data
  const categoryData = categories
    .map(item => ({
      name: item,
      value: expenses
        .filter(expense => expense.category === item)
        .reduce((sum, expense) => sum + Number(expense.amount), 0)
    }))
    .filter(item => item.value > 0)

  // Six-month comparison data
  const comparisonData = []

  for (let i = 5; i >= 0; i--) {
    const monthDate = new Date()
    monthDate.setDate(1)
    monthDate.setMonth(monthDate.getMonth() - i)

    const monthKey = [
      monthDate.getFullYear(),
      String(monthDate.getMonth() + 1).padStart(2, '0')
    ].join('-')

    const monthLabel = monthDate.toLocaleString('en-IN', {
      month: 'short'
    })

    const monthExpenses = expenses
      .filter(item => item.date.startsWith(monthKey))
      .reduce((sum, item) => sum + Number(item.amount), 0)

    const monthIncome = income
      .filter(item => item.date.startsWith(monthKey))
      .reduce((sum, item) => sum + Number(item.amount), 0)

    comparisonData.push({
      month: monthLabel,
      Income: monthIncome,
      Expenses: monthExpenses
    })
  }

  // Search and filter
  const filteredExpenses = expenses.filter(item => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase())

    const matchesCategory =
      filterCategory === 'All' || item.category === filterCategory

    return matchesSearch && matchesCategory
  })

  const filteredIncome = income.filter(item =>
    item.title.toLowerCase().includes(incomeSearch.toLowerCase()) ||
    item.source.toLowerCase().includes(incomeSearch.toLowerCase())
  )

  // Expense actions
  function resetExpenseForm() {
    setTitle('')
    setAmount('')
    setCategory('Food')
    setDate(today())
    setEditingId(null)
  }

  function handleAddExpense(e) {
    e.preventDefault()

    if (!title.trim() || Number(amount) <= 0 || !date) {
      alert('Please enter valid expense details')
      return
    }

    const expenseData = {
      id: editingId || Date.now(),
      title: title.trim(),
      amount: Number(amount),
      category,
      date
    }

    if (editingId) {
      setExpenses(prev =>
        prev.map(item => item.id === editingId ? expenseData : item)
      )
    } else {
      setExpenses(prev => [expenseData, ...prev])
    }

    resetExpenseForm()
  }

  function handleEditExpense(item) {
    setEditingId(item.id)
    setTitle(item.title)
    setAmount(String(item.amount))
    setCategory(item.category)
    setDate(item.date)

    document.getElementById('add-expense')?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  function handleDeleteExpense(id) {
    if (window.confirm('Delete this expense?')) {
      setExpenses(prev => prev.filter(item => item.id !== id))

      if (editingId === id) resetExpenseForm()
    }
  }

  // Income actions
  function resetIncomeForm() {
    setIncomeTitle('')
    setIncomeAmount('')
    setIncomeSource('Salary')
    setIncomeDate(today())
    setEditingIncomeId(null)
  }

  function handleAddIncome(e) {
    e.preventDefault()

    if (!incomeTitle.trim() || Number(incomeAmount) <= 0 || !incomeDate) {
      alert('Please enter valid income details')
      return
    }

    const incomeData = {
      id: editingIncomeId || Date.now(),
      title: incomeTitle.trim(),
      amount: Number(incomeAmount),
      source: incomeSource,
      date: incomeDate
    }

    if (editingIncomeId) {
      setIncome(prev =>
        prev.map(item => item.id === editingIncomeId ? incomeData : item)
      )
    } else {
      setIncome(prev => [incomeData, ...prev])
    }

    resetIncomeForm()
  }

  function handleEditIncome(item) {
    setEditingIncomeId(item.id)
    setIncomeTitle(item.title)
    setIncomeAmount(String(item.amount))
    setIncomeSource(item.source)
    setIncomeDate(item.date)

    document.getElementById('add-income')?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  function handleDeleteIncome(id) {
    if (window.confirm('Delete this income record?')) {
      setIncome(prev => prev.filter(item => item.id !== id))

      if (editingIncomeId === id) resetIncomeForm()
    }
  }

  // Budget action
  function handleBudgetUpdate(e) {
    e.preventDefault()

    const newBudget = Number(budgetInput)

    if (!budgetInput || newBudget <= 0) {
      alert('Please enter a valid monthly budget')
      return
    }

    setBudget(newBudget)
  }

  return (
    <div className={`dashboard-layout ${darkMode ? 'dark-mode' : ''}`}>

      {/* DESKTOP SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">₹</div>
          <div>
            <h2>FinTrack</h2>
            <p>Personal Finance Manager</p>
          </div>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="sidebar-nav">
          <a href="#overview" className="nav-link active">▦ Dashboard</a>
          <a href="#analytics" className="nav-link">▥ Analytics</a>
          <a href="#budget" className="nav-link">◉ Budget</a>
          <a href="#add-income" className="nav-link">＋ Add Income</a>
          <a href="#add-expense" className="nav-link">－ Add Expense</a>
          <a href="#income-records" className="nav-link">⇄ Income Records</a>
          <a href="#transactions" className="nav-link">⇄ Expenses</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span>💡</span>
            <h3>Smart Saving</h3>
            <p>
              Track your income and expenses to build better saving habits.
            </p>
          </div>

          <p className="sidebar-footer">FinTrack © 2026</p>
        </div>

      </aside>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="mobile-bottom-nav">

        <a
          href="#overview"
          className={`mobile-nav-item ${activeMobileTab === 'home' ? 'active' : ''}`}
          onClick={() => goToMobileTab('home')}
        >
          <span>⌂</span>
          <small>Home</small>
        </a>

        <a
          href="#analytics"
          className={`mobile-nav-item ${activeMobileTab === 'analytics' ? 'active' : ''}`}
          onClick={() => goToMobileTab('analytics')}
        >
          <span>▥</span>
          <small>Analytics</small>
        </a>

        <a
          href="#budget"
          className={`mobile-nav-item ${activeMobileTab === 'budget' ? 'active' : ''}`}
          onClick={() => goToMobileTab('budget')}
        >
          <span>◉</span>
          <small>Budget</small>
        </a>

        <button
          type="button"
          className={`mobile-nav-item ${mobileMoreOpen ? 'selected' : ''}`}
          onClick={() => setMobileMoreOpen(prev => !prev)}
          aria-expanded={mobileMoreOpen}
        >
          <span>☰</span>
          <small>More</small>
        </button>

      </nav>

      {/* MOBILE MORE MENU */}
      {mobileMoreOpen && (
        <>
          <div
            className="mobile-menu-overlay"
            onClick={closeMobileMenu}
          />

          <div className="mobile-more-menu">

            <h3>More Features</h3>

            <a
              href="#add-income"
              onClick={closeMobileMenu}
            >
              <span>＋</span> Add Income
            </a>

            <a
              href="#add-expense"
              onClick={closeMobileMenu}
            >
              <span>－</span> Add Expense
            </a>

            <a
              href="#income-records"
              onClick={closeMobileMenu}
            >
              <span>↗</span> Income Records
            </a>

            <a
              href="#transactions"
              onClick={closeMobileMenu}
            >
              <span>⇄</span> Expense Records
            </a>

            <button
              type="button"
              onClick={toggleTheme}
            >
              <span>{darkMode ? '☀️' : '🌙'}</span>
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </button>

          </div>
        </>
      )}

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* DASHBOARD HEADER */}
        <header className="dashboard-header" id="overview">

          <div>
            <p className="welcome-text">WELCOME BACK</p>
            <h1>Financial Dashboard</h1>
            <p className="header-subtitle">
              Understand your income, spending and savings.
            </p>
          </div>

          <div className="header-actions">

            <button className="theme-toggle" onClick={toggleTheme}>
              {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>

            <div className="header-date">
              📅 {new Date().toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              })}
            </div>

          </div>

        </header>

        {/* FINANCIAL SUMMARY */}
        <section className="summary-grid">

          <div className="summary-card purple-card">
            <div className="summary-top">
              <span>Total Income</span>
              <div className="summary-icon">↗</div>
            </div>
            <h2>{money(totalIncome)}</h2>
            <p>All recorded income</p>
          </div>

          <div className="summary-card orange-card">
            <div className="summary-top">
              <span>Total Expenses</span>
              <div className="summary-icon">₹</div>
            </div>
            <h2>{money(totalExpenses)}</h2>
            <p>All recorded expenses</p>
          </div>

          <div className="summary-card green-card">
            <div className="summary-top">
              <span>Total Savings</span>
              <div className="summary-icon">✦</div>
            </div>
            <h2 className={savings < 0 ? 'danger-text' : ''}>
              {money(savings)}
            </h2>
            <p>Income minus expenses</p>
          </div>

          <div className="summary-card blue-card">
            <div className="summary-top">
              <span>Savings Rate</span>
              <div className="summary-icon">%</div>
            </div>
            <h2>{savingsRate.toFixed(1)}%</h2>
            <p>Percentage of income saved</p>
          </div>

        </section>

        {/* MONTHLY OVERVIEW */}
        <section className="summary-grid">

          <div className="summary-card green-card">
            <div className="summary-top">
              <span>Monthly Income</span>
              <div className="summary-icon">↗</div>
            </div>
            <h2>{money(monthlyIncomeTotal)}</h2>
            <p>Income this month</p>
          </div>

          <div className="summary-card orange-card">
            <div className="summary-top">
              <span>Monthly Expenses</span>
              <div className="summary-icon">↘</div>
            </div>
            <h2>{money(monthlyTotal)}</h2>
            <p>Spending this month</p>
          </div>

          <div className="summary-card purple-card">
            <div className="summary-top">
              <span>Monthly Savings</span>
              <div className="summary-icon">✦</div>
            </div>
            <h2 className={monthlySavings < 0 ? 'danger-text' : ''}>
              {money(monthlySavings)}
            </h2>
            <p>Income minus monthly expenses</p>
          </div>

          <div className="summary-card blue-card">
            <div className="summary-top">
              <span>Transactions</span>
              <div className="summary-icon">⇄</div>
            </div>
            <h2>{expenses.length + income.length}</h2>
            <p>Income and expense records</p>
          </div>

        </section>

        {/* BUDGET */}
        <section className="panel budget-panel" id="budget">

          <div className="panel-heading">
            <div>
              <h2>Monthly Expense Budget</h2>
              <p>Monitor your spending limit</p>
            </div>
            <span className="panel-badge">Monthly</span>
          </div>

          <form className="budget-form" onSubmit={handleBudgetUpdate}>

            <label htmlFor="budget">Set Budget (₹)</label>

            <input
              id="budget"
              type="number"
              min="1"
              value={budgetInput}
              onChange={e => setBudgetInput(e.target.value)}
              required
            />

            <button type="submit" className="primary-btn">
              Update Budget
            </button>

          </form>

          <div className="budget-summary">

            <div>
              <p>Spent</p>
              <h3>{money(monthlyTotal)}</h3>
            </div>

            <div>
              <p>Remaining</p>
              <h3 className={remainingBudget < 0 ? 'danger-text' : 'success-text'}>
                {money(remainingBudget)}
              </h3>
            </div>

            <div>
              <p>Budget Used</p>
              <h3>{budgetPercentage.toFixed(1)}%</h3>
            </div>

          </div>

          <div className="budget-progress">
            <div
              className={budgetPercentage > 100 ? 'progress-fill danger-fill' : 'progress-fill'}
              style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
            />
          </div>

          <p className={monthlyTotal > budget ? 'budget-status danger-text' : 'budget-status success-text'}>
            {monthlyTotal > budget
              ? '⚠ You have exceeded your monthly budget.'
              : '✓ You are within your monthly budget.'}
          </p>

        </section>

        {/* ANALYTICS */}
        <section id="analytics" className="analytics-grid">

          <div className="panel chart-panel">

            <div className="panel-heading">
              <div>
                <h2>Expense Analytics</h2>
                <p>Spending breakdown by category</p>
              </div>
            </div>

            {categoryData.length === 0 ? (
              <div className="chart-empty">
                <span>📊</span>
                <p>Add expenses to view analytics</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    innerRadius={55}
                    paddingAngle={3}
                  >
                    {categoryData.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={value => money(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}

          </div>

          <div className="panel chart-panel">

            <div className="panel-heading">
              <div>
                <h2>Income vs Expenses</h2>
                <p>Financial comparison for the last 6 months</p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={value => money(value)} />
                <Legend />
                <Bar dataKey="Income" fill="#10b981" radius={[5, 5, 0, 0]} />
                <Bar dataKey="Expenses" fill="#f59e0b" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

          </div>

        </section>

        {/* ADD INCOME */}
        <section className="panel" id="add-income">

          <div className="panel-heading">
            <div>
              <h2>{editingIncomeId ? 'Edit Income' : 'Add New Income'}</h2>
              <p>Record your earnings and other income sources</p>
            </div>
            <span className="panel-badge">Income</span>
          </div>

          <form className="expense-form" onSubmit={handleAddIncome}>

            <div className="form-group">
              <label htmlFor="incomeTitle">Income Description</label>
              <input
                id="incomeTitle"
                type="text"
                placeholder="e.g. Monthly Salary"
                value={incomeTitle}
                onChange={e => setIncomeTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="incomeAmount">Income Amount (₹)</label>
              <input
                id="incomeAmount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter income"
                value={incomeAmount}
                onChange={e => setIncomeAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="incomeSource">Income Source</label>
              <select
                id="incomeSource"
                value={incomeSource}
                onChange={e => setIncomeSource(e.target.value)}
              >
                {incomeSources.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="incomeDate">Date</label>
              <input
                id="incomeDate"
                type="date"
                value={incomeDate}
                onChange={e => setIncomeDate(e.target.value)}
                required
              />
            </div>

            <div className="form-buttons">

              <button type="submit" className="primary-btn">
                {editingIncomeId ? 'Update Income' : '＋ Add Income'}
              </button>

              {editingIncomeId && (
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={resetIncomeForm}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

        {/* INCOME RECORDS */}
        <section className="panel" id="income-records">

          <div className="panel-heading">
            <div>
              <h2>Income Records</h2>
              <p>Manage your earnings</p>
            </div>
            <span className="panel-badge">{income.length} Records</span>
          </div>

          <div className="expense-filters">
            <input
              type="text"
              placeholder="Search income records..."
              value={incomeSearch}
              onChange={e => setIncomeSearch(e.target.value)}
            />
          </div>

          <div className="table-wrapper">

            <table className="transaction-table">

              <thead>
                <tr>
                  <th>Description</th>
                  <th>Source</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredIncome.map(item => (
                  <tr key={item.id}>
                    <td className="transaction-title">{item.title}</td>
                    <td>
                      <span className="category-badge">{item.source}</span>
                    </td>
                    <td>{item.date}</td>
                    <td className="transaction-amount">{money(item.amount)}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="edit-btn"
                          onClick={() => handleEditIncome(item)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteIncome(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredIncome.length === 0 && (
                  <tr>
                    <td colSpan="5" className="table-empty">
                      No income records found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* ADD EXPENSE */}
        <section className="panel" id="add-expense">

          <div className="panel-heading">
            <div>
              <h2>{editingId ? 'Edit Expense' : 'Add New Expense'}</h2>
              <p>Enter your transaction details</p>
            </div>
          </div>

          <form className="expense-form" onSubmit={handleAddExpense}>

            <div className="form-group">
              <label htmlFor="title">Expense Title</label>
              <input
                id="title"
                type="text"
                placeholder="e.g. Lunch, Bus Ticket"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="amount">Amount (₹)</label>
              <input
                id="amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {categories.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-buttons">

              <button type="submit" className="primary-btn">
                {editingId ? 'Update Expense' : '＋ Add Expense'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={resetExpenseForm}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

        {/* EXPENSE RECORDS */}
        <section className="panel" id="transactions">

          <div className="panel-heading">
            <div>
              <h2>Expense Records</h2>
              <p>Manage your recorded expenses</p>
            </div>
            <span className="panel-badge">
              {filteredExpenses.length} Records
            </span>
          </div>

          <div className="expense-filters">

            <input
              type="text"
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />

            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

          </div>

          <div className="table-wrapper">

            <table className="transaction-table">

              <thead>
                <tr>
                  <th>Expense</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredExpenses.map(item => (
                  <tr key={item.id}>
                    <td className="transaction-title">{item.title}</td>
                    <td>
                      <span className="category-badge">{item.category}</span>
                    </td>
                    <td>{item.date}</td>
                    <td className="transaction-amount">{money(item.amount)}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="edit-btn"
                          onClick={() => handleEditExpense(item)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteExpense(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredExpenses.length === 0 && (
                  <tr>
                    <td colSpan="5" className="table-empty">
                      No transactions found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* COPYRIGHT FOOTER */}
        <footer className="copyright-footer">

          <p>
            &copy; <span>{new Date().getFullYear()}</span> Dhanush T.
            All Rights Reserved.
          </p>

          <p>
            Expense Tracker | Designed &amp; Developed by Dhanush T of AI&amp;DS
          </p>

        </footer>

      </main>
    </div>
  )
}

export default App
