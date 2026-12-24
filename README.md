
# 🌱 AgriDirect – Farmer-to-Buyer Agricultural Marketplace

AgriDirect is a web-based agricultural marketplace that connects farmers directly with buyers, making agricultural procurement simpler, more transparent, and efficient.

The platform allows buyers to post bulk requirements and farmers to submit supply offers directly, reducing dependency on intermediaries.

## 🚀 Key Features

### 👨‍🌾 Farmer

- Register as a farmer using an existing buyer account.
- Manage farmer profile and farm details.
- Add, update, and delete agricultural products.
- View buyer requirements.
- Submit supply offers based on available stock.
- Track submitted offers and orders.

### 🛒 Buyer

- Create and manage buyer profile.
- Browse agricultural products.
- Post bulk purchase requirements.
- Receive offers from farmers.
- Accept suitable farmer offers.
- Track orders.

### 🔄 Platform Features

- Single account with Buyer and Farmer modes.
- Real-time data persistence using MySQL.
- Stock availability and quantity validation.
- Offer management and order creation.
- Responsive user interface.

## 🛠️ Technology Stack

| Component  | Technology        |
| ---------- | ----------------- |
| Frontend   | React, TypeScript |
| Styling    | Tailwind CSS      |
| Build Tool | Vite              |
| Backend    | Python, Flask     |
| Database   | MySQL             |
| API        | REST API          |

## 📁 Project Structure

```text
AgriDirect/
│
├── Frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── Backend/
│   ├── app.py
│   ├── db.py
│   ├── .env.example
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd AgriDirect
```

### 2. Backend Setup

```bash
cd Backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file using `.env.example` and enter your own MySQL credentials.

### 3. Database Setup

- Install and open MySQL Workbench.
- Create the AgriDirect database.
- Configure your database credentials in `Backend/.env`.
- Set up the required database tables.

### 4. Start Backend

```bash
python3 app.py
```

### 5. Frontend Setup

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔄 Main Workflow

1. Buyer creates a purchase requirement.
2. Farmer views available buyer requirements.
3. Farmer submits a supply offer.
4. Buyer reviews and accepts an offer.
5. An order is created.

## 🔐 Environment Variables

The backend uses environment variables for database configuration.

Refer to `Backend/.env.example` for the required variables.

**Never commit your actual `.env` file or database passwords to GitHub.**

## 🎯 Project Objective

The main objective of AgriDirect is to establish a direct connection between farmers and buyers through a simple digital marketplace, improving accessibility, transparency, and efficiency in agricultural trade.

---

**AgriDirect – Connecting Farmers Directly with Buyers 🌱**
