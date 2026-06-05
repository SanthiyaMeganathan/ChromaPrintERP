# Chroma Print ERP

A cost management and estimation system for **Chroma Print India Pvt Ltd** — a label printing company serving clients across India, USA, UK, and worldwide.

Built by **Elverve** using React JS + Vanilla CSS (Frontend) and FastAPI + MySQL (Backend).

---

## 🚀 Live Features

### ✅ Completed (Frontend)
- Dashboard with stats overview
- Sidebar navigation with dark/light mode toggle
- **Product Master → Substrates** — Add, Edit, Enable/Disable with confirmation
- **Product Master → Cylinders** — Add, Edit, Activate/Deactivate with confirmation
- **Estimating → Calculator** — Full cylinder cost calculator with:
  - Customer and Order selection
  - Label dimension input
  - Substrate selection with manual price override
  - Yield percentage (editable)
  - Foil add-on selection
  - Custom cost per label
  - Profit percentage
  - Exchange rate (INR/USD)
  - Total quantity input
  - Best Size Match vs Best Yield cylinder comparison
  - Visual label sheet diagram
  - Full cost breakdown (substrate used, waste, rates, totals)
  - Cost shown in INR and USD

### 🚧 Coming Soon
- Quotations (New Quote, Quote History, Compare Quotes, PDF Builder)
- Customers (Customer List, Customer Analytics)
- Reports (Quote Analytics, Activity Logs, Revenue Analytics)
- Administration (Users, Roles & Permissions, Settings)

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React JS + Vanilla CSS |
| Build Tool | Vite |
| Backend | FastAPI (Python) |
| Database | MySQL |
| Version Control | GitHub |

---

## 📁 Project Structure
chroma-print/
├── src/
│   ├── components/
│   │   ├── Sidebar/          → Navigation sidebar
│   │   └── TopBar/           → Top bar with dark/light toggle
│   ├── pages/
│   │   ├── Dashboard/        → Dashboard page
│   │   ├── Estimating/
│   │   │   └── Calculator/   → Main calculator page
│   │   └── ProductMaster/
│   │       ├── Substrates/   → Substrate management
│   │       └── Cylinders/    → Cylinder management
│   ├── services/
│   │   ├── mockData.js       → Temporary mock data (replace with API)
│   │   └── calcEngine.js     → Temporary JS calc (replace with API)
│   ├── App.jsx
│   └── index.css             → Global CSS variables and theme
└── package.json

---

## ⚙️ Getting Started

### Prerequisites
- Node.js (v18 or above)
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/SanthiyaMeganathan/chromaprintserp.git

# Go into the project
cd chromaprintserp

# Install dependencies
npm install

# Start development server
npm run dev
```

Open your browser at **http://localhost:5173**

---

## 🔌 API Integration

The frontend currently uses **mock data** in `src/services/mockData.js` and temporary JS calculations in `src/services/calcEngine.js`.

Once the backend is ready, replace these with real API calls from `src/services/api.js`:

```js
const BASE = 'http://localhost:8000/api/v1'

export const getCustomers  = () => fetch(`${BASE}/customers`).then(r => r.json())
export const getOrders     = (id) => fetch(`${BASE}/orders?customer_id=${id}`).then(r => r.json())
export const getSubstrates = () => fetch(`${BASE}/substrates`).then(r => r.json())
export const getCylinders  = () => fetch(`${BASE}/cylinders`).then(r => r.json())
export const getAddons     = () => fetch(`${BASE}/addons`).then(r => r.json())
export const calculate     = (inputs) => fetch(`${BASE}/calculate`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(inputs)
}).then(r => r.json())
```

---

## 📡 API Endpoints Required (Backend Team)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/customers` | All customers |
| POST | `/api/v1/customers` | Create customer |
| GET | `/api/v1/orders?customer_id=1` | Orders for a customer |
| POST | `/api/v1/orders` | Create order |
| GET | `/api/v1/substrates` | All substrates |
| POST | `/api/v1/substrates` | Add substrate |
| PUT | `/api/v1/substrates/{id}` | Edit substrate |
| PUT | `/api/v1/substrates/{id}/toggle` | Enable/disable substrate |
| GET | `/api/v1/cylinders` | All cylinders |
| POST | `/api/v1/cylinders` | Add cylinder |
| PUT | `/api/v1/cylinders/{id}` | Edit cylinder |
| PUT | `/api/v1/cylinders/{id}/toggle` | Activate/deactivate cylinder |
| GET | `/api/v1/addons` | All add-ons/foils |
| POST | `/api/v1/calculate` | Run full cylinder calculation |
| GET | `/api/v1/exchange-rate` | Get exchange rate |
| PUT | `/api/v1/exchange-rate` | Update exchange rate |

---

## 🗄️ Database Tables Required

```sql
customers        → id, name, country, email, created_at
orders           → id, order_id, customer_id, label, created_at
substrates       → id, name, cost_per_sqm, enabled, created_at
cylinders        → id, teeth, paper_size, enabled, created_at
addons           → id, name, type, cost_per_sqm, created_at
exchange_rates   → id, rate, updated_at
calculation_logs → id, customer_id, order_id, input_json, output_json, created_at
users            → id, name, email, password_hash, role, created_at
```

---

## 🎨 Design

- **Primary color:** `#1ABCAB` (Teal — from Elverve brand)
- **Font:** DM Sans + Space Grotesk
- **Theme:** Light and Dark mode supported
- **Sidebar:** Collapsible with icon-only mode

---

## 👥 Team

| Role | Responsibility |
|---|---|
| Frontend | React JS UI, components, pages |
| Backend | FastAPI, MySQL, calculations, APIs |

---

## 📌 Important Notes for Backend Team

1. All **calculations** (circumference, labels per sqm, yield, cost, profit) must be done in **Python** — not in frontend
2. The `POST /calculate` endpoint is the most critical — build this first
3. Seed the **cylinders** and **substrates** tables first before anything else
4. Return all monetary values in **INR** — frontend will convert to USD using exchange rate from response
5. All API responses must be **JSON**
6. Enable **CORS** in FastAPI for `http://localhost:5173`

---

*Chroma Print ERP — Developed by Elverve*