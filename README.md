# PizzaHub

PizzaHub is a full-stack online pizza ordering platform where customers discover local pizza shops, browse their menus and place orders. Vendors manage their shops, menus and orders — with an optional Premium subscription — while admins review menu items, manage users and monitor transactions.

This repository contains the **PizzaHub client** (Next.js). The Express + MongoDB backend lives in the [PizzaHub-Server](https://github.com/mrrh-dev/PizzaHub-Server) repository.

## Live Demo

- **Website:** [https://pizza-hub-flame.vercel.app](https://pizza-hub-flame.vercel.app)
- **API:** [https://pizzahub-server-liart-five.vercel.app](https://pizzahub-server-liart-five.vercel.app)

## Repositories

- **Client:** [https://github.com/mrrh-dev/PizzaHub-Client](https://github.com/mrrh-dev/PizzaHub-Client)
- **Server:** [https://github.com/mrrh-dev/PizzaHub-Server](https://github.com/mrrh-dev/PizzaHub-Server)

## Features

- **Landing page:** interactive 3D pizza hero, auto-playing kitchen video showcase, how-it-works steps, pizza categories and a featured menu section that highlights freshly made pizzas from approved restaurants (Premium kitchens first).
- **Menu browsing:** search, category filters, sorting, item details and an order dialog.
- **Authentication & roles:** email/password and Google sign-in via Better Auth, with role-based dashboards for **Customer**, **Vendor** and **Admin**.
- **Customer dashboard:** overview, order history, order cancellation, active-order badge in the navbar and profile management.
- **Vendor dashboard:** overview, menu item creation/editing with admin review workflow, availability toggle, incoming order management, profile management and Premium subscription checkout.
- **Admin dashboard:** overview, user management (block/unblock), menu item approval/rejection/deletion and Stripe transaction history.
- **Payments:** Stripe subscription checkout, confirmation and webhook handling for Premium vendor plans.
- **Image uploads:** item image hosting through ImgBB.
- **UI/UX:** responsive layout, light and dark themes, smooth animations and custom pizza metadata icon.

## Technology Stack

### Client

| Category | Packages |
| --- | --- |
| Framework | `next` 16.4.6, `react` 19.3.1, `react-dom` 19.3.1, TypeScript |
| Styling & UI | `tailwindcss` 4, `@tailwindcss/postcss`, `tw-animate-css`, `shadcn`, `class-variance-authority`, `clsx`, `tailwind-merge`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-slot`, `@base-ui/react` |
| Icons & fonts | `lucide-react`, `@fontsource/abril-fatface`, `@fontsource/poppins` |
| 3D & animation | `three`, `@react-three/fiber`, `@react-three/drei`, `motion` |
| Auth & data | `better-auth`, `@better-auth/mongo-adapter`, `mongodb` |
| Dashboard & charts | `recharts` |
| UX & theming | `next-themes`, `sonner` |
| Dev tooling | `eslint`, `eslint-config-next`, `prettier`, `prettier-plugin-tailwindcss`, `postcss` |

### Server

| Category | Packages |
| --- | --- |
| Runtime & framework | Node.js, `express` 5.3.0 |
| Database | `mongodb` 7.10.0 |
| Auth | `jose` (JWT/JWKS verification against Better Auth) |
| Payments | `stripe` 23.3.0 |
| Utilities | `cors`, `dotenv` |

## Prerequisites

- Node.js 20 or newer and npm
- A MongoDB database (MongoDB Atlas or local MongoDB)
- Google OAuth credentials (for Google sign-in)
- ImgBB API key (for item image uploads)
- Stripe account with a Premium subscription product (for vendor subscriptions)
- Both the client and server repositories cloned

## Installation

### 1. Clone the repositories

```bash
git clone https://github.com/mrrh-dev/PizzaHub-Client.git
git clone https://github.com/mrrh-dev/PizzaHub-Server.git
```

### 2. Install dependencies

```bash
# Client
cd PizzaHub-Client
npm install

# Server
cd ../PizzaHub-Server
npm install
```

### 3. Configure environment variables

Create an `.env` file in **PizzaHub-Client** and in **PizzaHub-Server**. Only the variable names and placeholder examples are listed below — never commit real credentials or secrets.

#### Client (`PizzaHub-Client/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth to sign/encrypt auth data | `<random-long-secret>` |
| `BETTER_AUTH_URL` | Public base URL of the client app | `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express API | `http://localhost:5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://<user>:<password>@<cluster>/` |
| `MONGODB_DB` | MongoDB database name | `pizza_hub` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | `<google-client-id>` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | `<google-client-secret>` |
| `IMGBB_API_KEY` | ImgBB API key for image uploads | `<imgbb-api-key>` |

#### Server (`PizzaHub-Server/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://<user>:<password>@<cluster>/` |
| `MONGODB_DB` | MongoDB database name | `pizza_hub` |
| `PORT` | Port the API listens on | `5000` |
| `BETTER_AUTH_URL` | Base URL of the client app (used to verify auth tokens via JWKS) | `http://localhost:3000` |
| `CLIENT_URLS` | Allowed client origins (comma-separated) | `http://localhost:3000` |
| `STRIPE_SECRET_KEY` | Stripe secret API key | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | `whsec_...` |

> For production, use your deployed URLs instead — for example `https://pizza-hub-flame.vercel.app` for `BETTER_AUTH_URL` and `https://pizzahub-server-liart-five.vercel.app` for `NEXT_PUBLIC_API_URL`.

### 4. Configure external services

- **MongoDB Atlas:** allow your network/Vercel egress IPs in Network Access, and make sure the cluster is running (not paused).
- **Google OAuth:** add `http://localhost:3000` (and your production URL) as authorized origins/redirect URIs.
- **Stripe:** register the webhook endpoint `POST /api/webhooks/stripe` and put the signing secret in `STRIPE_WEBHOOK_SECRET`.

## Run Locally

Open two terminals.

**Terminal 1 — Backend API:**

```bash
cd PizzaHub-Server
node index.js
```

The API runs at [http://localhost:5000](http://localhost:5000). Health check: [http://localhost:5000/api/health](http://localhost:5000/api/health).

**Terminal 2 — Client:**

```bash
cd PizzaHub-Client
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Useful scripts (client)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run format` | Format files with Prettier |

## Project Structure (Client)

```text
PizzaHub-Client/
├─ app/
│  ├─ (site)/              # Public pages: home, menu, item details, auth
│  ├─ api/                 # Auth handler and image upload route
│  ├─ dashboard/           # Role-based customer, vendor and admin dashboard pages
│  ├─ payment/             # Payment success/cancel pages
│  └─ icon.svg             # Pizza metadata/favicon icon
├─ components/
│  ├─ auth/                # Sign-in and sign-up forms
│  ├─ dashboard/           # Dashboard shells, forms, tables and charts
│  ├─ home/                # Hero, 3D pizza scene, video showcase
│  ├─ layout/              # Navbar, footer, logo, order badge, theme toggle
│  ├─ menu/                # Menu browse, item card, item details, order dialog
│  └─ ui/                  # Reusable UI primitives
├─ lib/                    # Auth, session helpers, API clients, constants, types
└─ public/                 # Images and showcase videos
```

## License

This project is provided for educational/demo purposes. See the repository for license details if applicable.
