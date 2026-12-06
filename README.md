# Sheger Market

An Ethiopian farmers market built with React and Django. Growers publish produce by the kilogram, bunch, or pack. Shoppers compare prices in birr and order for cash on delivery. Staff manage the market and export order reports.

[Quick start](#quick-start) · [Guided tour](#guided-tour) · [Architecture](#architecture) · [Reports](#reports) · [Verification](#verification)

![Desktop storefront showing the harvest carousel, department navigation and photographed produce listings](docs/images/marketplace.webp)

<details>
<summary><strong>See the mobile storefront</strong></summary>

<img src="docs/images/mobile-market.webp" width="320" alt="Sheger Market on a phone, with responsive navigation, department filters and a two-column catalog">

</details>

## Quick start

Use Python 3.11 and Node.js 20 with npm. Clone the repository, then run the API and storefront in separate terminals.

```sh
git clone https://github.com/Angesomz/Sheger_Market.git
cd Sheger_Market
```

<details open>
<summary><strong>1. Start Django and load the sample market</strong></summary>

**Windows PowerShell**

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python manage.py migrate
.\.venv\Scripts\python manage.py seed_sample_market
.\.venv\Scripts\python manage.py runserver
```

**macOS or Linux**

```sh
cd backend
python3.11 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python manage.py migrate
.venv/bin/python manage.py seed_sample_market
.venv/bin/python manage.py runserver
```

The optional seed command adds **12 photographed listings across six departments** under Sheger Demo Stall. Re-running it preserves existing stock. Skip it for an empty catalog.

</details>

<details open>
<summary><strong>2. Open the storefront</strong></summary>

From the repository root in the second terminal:

```sh
cd sheger-market-frontend
npm ci
npm run dev
```

Browse the market at [localhost:3000](http://localhost:3000/products). Vite forwards local API and media requests to Django on port 8000. Explore the running API with [Swagger UI](http://127.0.0.1:8000/api/schema/swagger-ui/).

</details>

## Guided tour

<details>
<summary><strong>Shopper · Find produce and place an order</strong></summary>

1. Open **Marketplace**, choose **Vegetables**, enable **Organic** and **In stock**, and set the maximum price to **70 ETB**. With the sample catalog, sorting by lowest price brings up **Carrots with tops** followed by **Fresh garlic bulbs**.
2. Open a listing to inspect its unit and price. Add it to the basket and adjust the quantity.
3. Create a customer account to check out. Review delivery and tax, enter the delivery address, and place the cash-on-delivery order.
4. Use **My list** to plan a future trip. The checklist and basket both persist on the device.

</details>

<details>
<summary><strong>Farmer · Publish a listing</strong></summary>

Choose **Sell produce** during registration. Enter the product name, category, description, unit, birr price and available quantity. Add an optional photo and publish. The detail page opens immediately, and shoppers can find the listing through catalog search.

</details>

<details>
<summary><strong>Staff · Open the dashboard and manage records</strong></summary>

Create your own local administrator with the backend virtual environment's Python:

```sh
python manage.py createsuperuser
```

Run the command from `backend/` with the environment activated, or use the explicit Python path from Quick start. Sign in at the [staff dashboard](http://localhost:3000/admin). Management links reflect the account's Django model permissions. The records console uses its own staff sign-in and covers orders, products, accounts, payments, deliveries and categories.

</details>

## Architecture

```mermaid
flowchart LR
    S[Shopper] --> UI[React storefront]
    F[Farmer] --> UI
    A[Staff] --> D[React dashboard]
    UI --> API[Django REST API]
    D --> API
    A --> C[Django records console]
    API --> DB[(SQLite)]
    C --> DB
    API --> M[Product images]
```

| Area | Responsibility | Source |
| --- | --- | --- |
| Storefront | Catalog, search, basket, seller forms and staff dashboard | [React pages](sheger-market-frontend/src/pages/) |
| Accounts | Registration, JWT authentication and roles | [Users app](backend/apps/users/) |
| Catalog | Product data, images, departments and sample inventory | [Products app](backend/apps/products/) |
| Orders | Stock validation, checkout, fulfillment and reporting | [Orders app](backend/apps/orders/) |
| Local development | API routing, media and storefront proxy | [Django configuration](backend/config/) · [Vite configuration](sheger-market-frontend/vite.config.js) |

## Reports

Staff can select a **7-, 30-, or 90-day** window, inspect individual days in a chart or table, and download a CSV. Dates use the configured market time zone, **Africa/Addis_Ababa**.

| Measure | Meaning |
| --- | --- |
| Orders placed | Orders created within the selected window, grouped by placement date |
| Gross order value | Sum of order totals at placement, including tax and delivery, across all statuses |
| Average order value | Gross order value divided by orders placed |
| Top products | Up to ten products ranked by quantity ordered, excluding cancelled and refunded orders |

## Verification

From `backend/`, using the virtual environment:

```sh
python manage.py test
```

The tests cover registration and sign-in, catalog filters, farmer publishing, checkout totals, stock validation and staff-report permissions. Django uses a temporary test database.

From `sheger-market-frontend/`:

```sh
npm run build
```

<details>
<summary><strong>Connection and configuration notes</strong></summary>

- **Catalog or sign-in unavailable?** Start both servers and confirm the Django API opens on port 8000. To use another backend in development, set `SHEGER_API_TARGET` before starting Vite.
- **Empty catalog?** Publish a farmer listing or run `python manage.py seed_sample_market`.
- **Building for another host?** Route `/api/` and `/media/` to the backend or set `VITE_API_BASE_URL` before the frontend build. Configure Django's production settings and serve its static files and uploaded media for that environment.

</details>

[Back to top ↑](#sheger-market)
