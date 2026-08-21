# NexaCommerce Phase 0: Product Architecture

## Product concept
NexaCommerce is a commerce operations platform with two experiences: customers discover products and track orders, while admins manage the catalog, users, orders, and operational activity.

## Architecture

```mermaid
flowchart LR
  A[Auth Portal] --> Auth[Auth Service]
  C[Customer Portal] --> Auth
  C --> User[User Service]
  C --> Product[Product Service]
  C --> Order[Order Service]
  C --> Notify[Notification Service]
  Admin[Admin Portal] --> Auth
  Admin --> User
  Admin --> Product
  Admin --> Order
  Admin --> Notify
  Auth --> DB[(PostgreSQL)]
  User --> DB
  Product --> DB
  Order --> DB
  Notify --> DB
  Order -. REST now / events later .-> Product
  Order -. REST now / events later .-> User
  Order -. REST now / events later .-> Notify
```

All services expose `/health`, `/ready`, and versioned `/api/v1` routes. REST clients are kept behind service-client modules so the order-to-notification path can move to Kafka, SQS, SNS, or EventBridge without changing UI contracts.

## Service boundaries

| Service | Owns | First UI consumers |
| --- | --- | --- |
| Auth | Credentials, JWT, roles, session claims | All portals |
| User | Profile, preferences, user status, admin user management | Customer, Admin |
| Product | Catalog, categories, prices, inventory, search | Customer, Admin |
| Order | Cart, checkout, order lifecycle and totals | Customer, Admin |
| Notification | In-app notifications and delivery history | Customer, Admin |

Roles are `CUSTOMER` and `ADMIN`. Admin-only writes are enforced at the API boundary; the UI only reflects that policy.

## Customer journey

1. Landing page -> register -> account created -> sign in.
2. Dashboard -> products -> search/filter -> product detail -> add to cart.
3. Cart -> address -> demo payment -> review -> confirmation.
4. My Orders -> order detail -> lifecycle timeline.
5. Notification bell -> order status update -> notification detail.

## Admin journey

1. Sign in -> JWT role validation -> operations dashboard.
2. Products -> create/edit product -> inventory available to customers.
3. Orders -> select order -> change status -> notification created.
4. Users -> search user -> update status/profile.

## Screen map

- Auth Portal: welcome, sign in, register, forgot password, reset password, account created.
- Customer Portal: dashboard, product catalog, product detail, cart, checkout, order list, order detail/timeline, notifications, profile.
- Admin Portal: dashboard, users, products, product editor, orders, order detail/status editor, notifications, settings.

## Navigation

Customer navigation: Dashboard, Products, Orders, Notifications, Profile.

Admin navigation: Dashboard, Users, Products, Orders, Notifications, Settings.

Each portal uses a shared shell pattern: responsive sidebar on desktop, top bar plus drawer on mobile, page header, loading/empty/error states, and toast feedback.

## Core data model

- `roles` -> `users`
- `users` -> `orders` and `notifications`
- `products` -> `order_items`
- `orders` -> `order_items`
- `orders` -> notification events
- Future additions: `categories`, `inventory`, `refresh_tokens`, `user_preferences`.

## Local development architecture

Docker Compose runs PostgreSQL, five services, and three Vite portals. Host ports remain configurable because local machines may already use 3001 or 5432. Containers always use service DNS names and internal ports.

The current repository is being expanded incrementally from the verified Auth slice. The next vertical slice is Product Service plus Customer catalog UI; orders and notifications follow after the catalog contract is stable.
