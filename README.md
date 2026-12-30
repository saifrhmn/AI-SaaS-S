# Assistly AI

An AI-powered customer support SaaS MVP built with React, Node.js, and PostgreSQL.

## Stack

- Frontend: React, TypeScript, Vite, Recharts, Lucide
- Backend: Node.js, TypeScript, Express
- Database: PostgreSQL
- Architecture: Clean/hexagonal boundaries between domain, application, infrastructure, and HTTP interfaces

## Prerequisites

- Node.js 20+
- Docker Desktop

## Start the application

### Demo mode (no database required)

```powershell
cd D:\Personal\SaaS-AI
npm install
Set-Content backend\.env "PORT=4000`nDATABASE_URL=`nALLOWED_ORIGIN=http://localhost:5173"
npm run dev
```

Open `http://localhost:5173`. The demo includes a Dhaka Style Store workspace with an editable product catalog, cart, checkout, sample orders, customer conversations, and a rule-based assistant.

### Try the Bangladesh order flow

1. Open **Products** and add one or more items to the cart.
2. Open **Cart**, enter a customer name, an 11-digit Bangladesh mobile number, and a delivery address.
3. Choose Dhaka or an outside-Dhaka district; the demo applies sample delivery fees of BDT 80 or BDT 130.
4. Choose **Online payment link** to preview a local, simulated SSLCOMMERZ checkout, or choose **Cash on delivery**.
5. After placing the order, use **Send order via WhatsApp** to open a pre-filled message for review and sending. Set the store's WhatsApp number under **Settings** to direct the message to the shop.
6. View orders under **Orders**. Demo catalog, cart, settings, and order data are stored in this browser's local storage.
7. The Products page starts with 1,000 sample catalog entries and shows 24 per page. Search and category filters help locate items. The demo catalog is capped at 1,000 products.
8. Upload a `.glb` or `.gltf` model from a product card to open its interactive 3D view. Drag to rotate and scroll to zoom. Model files are stored in this browser's IndexedDB. For portable uploads, prefer a self-contained `.glb` file; external files referenced by `.gltf` are not bundled automatically.

**Payment limitation:** the payment URL is a local demo page and does not connect to SSLCOMMERZ, bKash, Nagad, or any payment provider. The "simulate payment" control is only for testing UI states. A real checkout still requires a server-side SSLCOMMERZ integration, merchant onboarding and credentials, secure callback/transaction validation, and testing. Never enter card or mobile-wallet PIN details in this demo. WhatsApp opens a message draft; the customer must review and send it.

### PostgreSQL mode

To persist real records, start PostgreSQL and configure `DATABASE_URL`:

```powershell
cd D:\Personal\SaaS-AI
npm install
docker compose up -d postgres

Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env

npm run db:migrate --prefix backend
npm run dev
```

Open `http://localhost:5173`. The API is available at `http://localhost:4000`.

## API

- `GET /health`
- `GET /api/v1/dashboard`

## Production build

```powershell
npm run build
```
