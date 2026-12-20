<div align="center">

# ECommerce

### A full-stack e-commerce platform: ASP.NET Core API with Clean Architecture, a React storefront, and a React admin dashboard

[![.NET](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![SQL Server](https://img.shields.io/badge/SQL%20Server-2022-CC2927?logo=microsoftsqlserver&logoColor=white)](https://www.microsoft.com/sql-server)
[![Redis](https://img.shields.io/badge/Redis-7.4-DC382D?logo=redis&logoColor=white)](https://redis.io/)

A RESTful API and two React single-page apps that cover the core workflows of a modern
online store—from secure authentication and catalog management to transactional
checkout, card payments, and order lifecycle management.

[Features](#-key-features) • [Architecture](#-architecture) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [API Reference](#-api-reference)

</div>

---

## Overview

ECommerce is a portfolio project that demonstrates practical full-stack engineering
with modern .NET and React. It has three parts:

- **API** — an ASP.NET Core Web API that separates business rules from framework and
  infrastructure concerns and uses CQRS to organize application workflows.
- **Storefront** — a React single-page app where customers browse the catalog, manage
  their cart, check out, pay, and track their orders.
- **Admin dashboard** — a React single-page app for managing products, categories,
  orders, users, and roles.

The project focuses on maintainability, clear responsibilities, secure authentication,
consistent error responses, efficient querying, and an easy developer experience.

## ✨ Key Features

### Identity and security

- User registration, login, email confirmation, and password reset by email
- JWT access tokens with refresh-token rotation and revocation
- ASP.NET Core Identity integration
- Role-based and permission-based authorization (`[HasPermission]` policies backed by role claims)
- Role management with assignable permissions, and user management (create, update, disable, unlock)
- Account endpoints for profile details and password changes
- Configurable CORS policy and environment-based secrets

### Catalog management

- Category and product management
- Product image upload and storage
- Product activation/deactivation
- Pagination, filtering, searching, and dynamic sorting
- Specification Pattern for reusable query definitions

### Shopping experience

- User-specific shopping carts
- Add, update, remove, and clear cart items
- Wishlist: add, remove, and clear saved products
- Address management
- Transactional order checkout with server-side price and product snapshots
- SQL-backed sequential order numbers and atomic stock updates
- Customer order cancellation with inventory restoration
- Admin order lifecycle management: processing, shipping, tracking, and delivery
- Order status history with customer ownership checks and admin access
- Product caching and cache invalidation with Redis

### Payments

- Card payments through the **Paymob** gateway, called with a typed Refit client
- Hosted checkout: the API creates a payment intention and returns Paymob's checkout URL
- Webhook endpoint verified with an HMAC-SHA512 signature and a constant-time comparison
- Idempotent webhook handling: repeated callbacks for a finished payment change nothing
- Amount check against the stored payment before an order is confirmed
- Cash-on-delivery payment collection when an order is delivered

### Notifications

- Notifications stored per user, with list, unread-count, mark-as-read, and mark-all-as-read endpoints
- Real-time delivery over a **SignalR** hub (`/hubs/notifications`) when an order is shipped

### Frontend

- **Storefront** (`frontend/Ecommerce`): home, category, and search pages; cart; checkout
  with cash on delivery or card; payment result; order list, details, and status history;
  account and addresses; register, login, email confirmation, and password reset
- **Admin dashboard** (`frontend/Dashboard`): overview; order processing, shipping, and
  delivery; product and category management with image upload; user management; roles
  and permissions
- Shared API client that attaches the JWT, refreshes an expired token once and retries
  the request, and turns the API's Problem Details and validation errors into messages
- Route guards: the storefront protects customer pages by login state, and the dashboard
  shows only the screens the signed-in account's role and permissions allow
- Responsive, right-to-left Arabic interface built with plain CSS

### API quality

- CQRS request handling with MediatR
- FluentValidation with a reusable validation pipeline
- RFC 7807-style Problem Details responses
- Centralized exception handling with request and trace identifiers
- Structured request and application logging with Serilog
- Interactive OpenAPI documentation powered by Scalar
- Health check endpoint and optional automatic database migrations on startup

### Reliability and performance

- Optimistic concurrency control with SQL Server `rowversion`
- Transaction boundaries around checkout and inventory-sensitive operations
- Projection-first read and update workflows to avoid loading unnecessary entities
- Partial updates for focused SQL `UPDATE` statements
- `AsNoTracking` read queries and paginated collection endpoints
- Role- and ownership-aware data access
- Product and address snapshots that preserve historical order accuracy

## 🏗 Architecture

The backend follows Clean Architecture and keeps dependencies pointing toward the
business core. Both React apps talk to the same API.

```mermaid
flowchart LR
    Storefront["Storefront — React"] --> API["Presentation — ASP.NET Core API"]
    Dashboard["Admin dashboard — React"] --> API
    API --> Application["Application — CQRS, validation, use cases"]
    Application --> Domain["Domain — entities, errors, specifications"]
    Infrastructure["Infrastructure — EF Core, Identity, repositories"] --> Application
    Infrastructure --> Domain
    Infrastructure --> SQL[("SQL Server")]
    Infrastructure --> Redis[("Redis")]
    Infrastructure --> SMTP["SMTP Provider"]
    Infrastructure --> Paymob["Paymob"]
    Paymob -. "signed webhook" .-> API
```

| Project | Responsibility |
|---|---|
| `ECommerce.Domain` | Enterprise entities, enums, domain errors, result and specification abstractions |
| `ECommerce.Application` | Use cases, CQRS commands/queries, contracts, validation, mapping, and interfaces |
| `ECommerce.Infrastructure` | EF Core, SQL Server, Identity, repositories, caching, email, files, authentication, and the Paymob client |
| `ECommerce.Api` | HTTP endpoints, SignalR hub, authorization policies, exception handling, OpenAPI, CORS, and composition root |
| `frontend/Ecommerce` | Customer storefront (React single-page app) |
| `frontend/Dashboard` | Admin dashboard (React single-page app) |

## 🧰 Tech Stack

| Area | Technologies |
|---|---|
| Runtime | .NET 10, ASP.NET Core Web API, C# |
| Frontend | React 19, React Router 7, Context API, custom hooks, Vite, ESLint |
| Data | Entity Framework Core, SQL Server 2022, LINQ |
| Caching | Redis, `IDistributedCache` |
| Security | ASP.NET Core Identity, JWT Bearer Authentication, role- and permission-based authorization |
| Architecture | Clean Architecture, CQRS, Repository, Unit of Work, Specification Pattern |
| Application | MediatR, FluentValidation, Mapster |
| Payments | Paymob, Refit |
| Real-time | SignalR |
| Observability | Serilog, request logging, trace-aware Problem Details, health checks |
| Documentation | OpenAPI, Scalar |
| Messaging | SMTP email delivery with MailKit |

## 🧠 Engineering Highlights

This project goes beyond CRUD endpoints and explores problems that commonly appear in
real commerce systems:

- **Never trust client totals:** checkout retrieves current product data from the
  database and calculates order totals on the server.
- **Preserve historical truth:** order items store product name, SKU, and price
  snapshots, while orders store a shipping-address snapshot.
- **Protect inventory:** stock changes are performed atomically and cancellation
  restores quantities inside a transaction.
- **Handle concurrent updates:** orders, products, and payments use SQL Server
  `rowversion` tokens to detect stale writes.
- **Trust only signed payment callbacks:** the Paymob webhook is rejected unless its
  HMAC signature matches, the paid amount must equal the stored payment, and a payment
  that already succeeded or failed is never processed twice.
- **Keep queries lean:** command handlers use explicit projections when only a small
  subset of columns is required, then apply focused partial updates.
- **Enforce state transitions:** domain methods prevent invalid changes such as
  delivering an order before it has been shipped.
- **Make operations traceable:** every important order transition is recorded in an
  order-status history.
- **Keep the session alive quietly:** the React API client renews an expiring token
  before sending a request, and concurrent requests share a single refresh call.

## 📦 Order Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Confirmed: Cash-on-delivery checkout
    [*] --> PendingPayment: Card checkout (Paymob)
    PendingPayment --> Confirmed: Payment succeeds
    PendingPayment --> PaymentFailed: Payment fails
    PaymentFailed --> Confirmed: Payment retry succeeds
    Confirmed --> Processing: Admin starts processing
    Processing --> Shipped: Admin adds tracking details
    Shipped --> Delivered: Admin confirms delivery
    Confirmed --> Cancelled: Customer cancels
    Processing --> Cancelled: Customer cancels
    PendingPayment --> Cancelled: Customer cancels
    PaymentFailed --> Cancelled: Customer cancels
```

Checkout supports cash on delivery and card payments. A card order starts as
`PendingPayment`; the customer pays on Paymob's hosted page, and the order is confirmed
when Paymob's signed webhook reports a successful transaction.

## 📁 Project Structure

```text
ECommerce/
├── ECommerce.slnx
├── frontend/
│   ├── Ecommerce/          # customer storefront (React + Vite)
│   │   └── src/
│   │       ├── api/        # API client and per-resource request functions
│   │       ├── auth/       # session context and route guard
│   │       ├── cart/       # cart context
│   │       ├── components/
│   │       ├── hooks/
│   │       └── pages/
│   └── Dashboard/          # admin dashboard (React + Vite)
│       └── src/
│           ├── api/
│           ├── auth/       # session context, guards, and access rules
│           ├── components/
│           ├── hooks/
│           └── pages/
└── src/
    ├── ECommerce.Api/
    │   ├── Authorization/
    │   ├── Controllers/
    │   ├── Exceptions/
    │   ├── Hubs/
    │   └── ViewModels/
    ├── ECommerce.Application/
    │   ├── Features/
    │   ├── Contracts/
    │   ├── Interfaces/
    │   └── Specifications/
    ├── ECommerce.Domain/
    │   ├── Entities/
    │   ├── Errors/
    │   └── Specifications/
    └── ECommerce.Infrastructure/
        ├── Clients/
        ├── Identity/
        ├── Implementations/
        └── Persistence/
```

## 🚀 Getting Started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- SQL Server (LocalDB, Express, or Developer edition)
- A current [Node.js](https://nodejs.org/) LTS release for the React apps
- Git

### Run the API

1. Clone the repository:

   ```bash
   git clone https://github.com/Muhammad-As3d/ECommerce.git
   cd ECommerce
   ```

2. Set the connection string and secrets in `src/ECommerce.Api/appsettings.Development.json`
   or with [user secrets](https://learn.microsoft.com/aspnet/core/security/app-secrets):
   `ConnectionStrings:DefaultConnection`, `Jwt:Key` (at least 32 random characters),
   `MailSetting:*`, and `Paymob:*`.

3. Apply the database migrations:

   ```bash
   dotnet ef database update --project src/ECommerce.Infrastructure --startup-project src/ECommerce.Api
   ```

   Alternatively, set `Database:ApplyMigrations` to `true` to migrate on startup.

4. Run the API:

   ```bash
   dotnet run --project src/ECommerce.Api --launch-profile https
   ```

### Run the React apps

Both apps use the Vite dev server, which forwards API calls (`/api`, `/Auth`, `/me`,
`/Images`) to the .NET API, so the browser sees a single origin during development.

1. Start the API on `https://localhost:7704`, the address both apps expect:

   ```bash
   dotnet run --project src/ECommerce.Api --launch-profile https
   ```

2. Start the storefront:

   ```bash
   cd frontend/Ecommerce
   npm install
   npm run dev
   ```

3. Start the admin dashboard in a second terminal:

   ```bash
   cd frontend/Dashboard
   npm install
   npm run dev
   ```

| App | Default URL |
|---|---|
| Storefront | `http://localhost:5173` |
| Admin dashboard | `http://localhost:5174` |

The dashboard only admits accounts with the `Admin` role or an admin permission.

## 📖 API Reference

With the application running in the Development environment, open the interactive
Scalar documentation:

**[https://localhost:7704/scalar](https://localhost:7704/scalar)**

### Main endpoint groups

| Resource | Capabilities |
|---|---|
| Authentication | Register, confirm email, resend confirmation, login, refresh, revoke refresh token, forgot and reset password |
| Account | View profile, update profile details, change password |
| Categories | Browse, retrieve with products, create, update, toggle status |
| Products | Browse, retrieve, create, update, toggle status, upload/delete images |
| Cart | View cart, add/update/remove items, clear cart |
| Wishlist | View wishlist, add/remove items, clear wishlist |
| Addresses | View, create, update, and delete user addresses |
| Orders | Checkout, personal/admin order queries, cancellation, lifecycle transitions, tracking, delivery, and status history |
| Payments | Create a Paymob payment for an order, receive Paymob webhooks |
| Notifications | List notifications, unread count, mark one or all as read |
| Roles | List, retrieve, create, update, toggle status, list available permissions |
| Users | List, retrieve, create, update, toggle status, unlock |

Real-time notifications are pushed over SignalR at `/hubs/notifications` through the
`ReceiveNotification` event.

### Order capabilities

| Actor | Capabilities |
|---|---|
| Customer | Checkout, list personal orders, view order details, pay by card, cancel eligible orders, view status history |
| Admin | List all orders, start processing, mark as shipped with tracking information, mark as delivered, view any order history |

Order transitions are validated by domain rules. Shipping requires a `Processing`
order, delivery requires a `Shipped` order, and delivery marks cash-on-delivery
payments as successfully collected.

Protected endpoints require a JWT access token:

```http
Authorization: Bearer <access-token>
```

Administrative operations additionally require the `Admin` role or a specific
permission, such as `product:add` or `user:getAll`.

## ⚙️ Configuration

The API reads standard ASP.NET Core configuration (`appsettings.json`, user secrets,
or environment variables such as `ConnectionStrings__DefaultConnection`).

| Setting | Purpose |
|---|---|
| `ConnectionStrings:DefaultConnection` | SQL Server connection string |
| `Database:ApplyMigrations` | Apply EF Core migrations on startup |
| `Jwt:Key` | Secret used to sign access tokens |
| `Jwt:Issuer` / `Jwt:Audience` | JWT validation settings |
| `Jwt:ExpiryMinutes` | Access-token lifetime |
| `MailSetting:*` | SMTP server and sender configuration |

Card payments read the `Paymob` configuration section: `BaseUrl`, `SecretKey`,
`PublicKey`, `HmacSecret`, `CardIntegrationId`, `NotificationUrl` (the public URL of the
webhook endpoint), and `RedirectionUrl` (the storefront's `/payment-result` page).
`AppSettings:FrontendUrl` is the storefront address used in confirmation and
password-reset emails.

> [!IMPORTANT]
> Never commit production connection strings, SMTP credentials, JWT keys, or
> Paymob keys. Use a dedicated secret manager in deployed environments.

## 🔄 Request Flow

1. A React page calls the API through the shared client, which adds the access token.
2. A controller receives and maps the HTTP request.
3. MediatR dispatches a command or query to its application handler.
4. FluentValidation validates the request through the pipeline.
5. The handler coordinates domain logic through application interfaces.
6. Projection-based queries retrieve only the columns required by the use case.
7. Infrastructure implementations access SQL Server, Redis, files, email, or Paymob.
8. Transactions and concurrency tokens protect inventory and workflow updates.
9. The API returns a consistent success response or traceable Problem Details error,
   which the client turns into a page state or a form message.

## 🗺 Roadmap

- Wishlist and live notification screens in the storefront
- Product reviews
- Automated unit and integration test suites
- CI/CD pipeline and cloud deployment
- Metrics and distributed tracing

## 👨‍💻 Author

**Muhammad Asaad** — Full-Stack .NET Developer

- [GitHub](https://github.com/Muhammad-As3d)
- [LinkedIn](https://linkedin.com/in/muhammad-as3d)
- [Email](mailto:muhammad.as3d@gmail.com)

---

<div align="center">
If you find this project useful, consider giving it a star. ⭐
</div>
