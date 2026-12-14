1. # Christmas Shop
   Christmas Shop is a full-stack marketplace where customers can browse a product catalog, manage a cart, and place orders. Sellers can publish and maintain their own listings. The application is split into a React frontend and a NestJS backend composed of an HTTP API gateway and three NATS-connected services.

   

   > ![Registration Page](docs/images/Register.png)
   >
   > 
   >
   > 
   >
   > ![Catalog Page](docs/images/Catalog.png)
   ## Contents
   - [Features](#features)
   - [Architecture](#architecture)
   - [Getting started](#getting-started)
   - [Environment configuration](#configure-environment-variables)
   - [Running the application](#running-the-application)
   - [Using the application](#using-the-application)
   - [Database and migrations](#database-and-migrations)
   - [Technology stack](#technology-stack)
   - [Current setup notes](#current-setup-notes)
   - [Roadmap](#roadmap)
   ## Features
   ### Customers
   - Register an account as a customer or seller and sign in.
   - Browse a paginated catalog and search by product name.
   - Filter by category, price range, and the “Hot” flag; sort by price, title, or listing date.
   - Open a product for more details and add it to a cart.
   - Adjust quantities, remove cart items, and place an order.
   - View order history and update profile information.
   ### Sellers
   - Create a seller account.
   - Add catalog listings with a title, description, price, quantity, category, and image.
   - Edit or delete listings from the profile.
   - View order history and manage listings through the profile tabs.
   Catalog image uploads accept JPEG, PNG, WebP, and HEIF files up to 5 MB. Uploaded files are served by the API gateway from its `uploads` directory.
   > ![Item information](docs/images/Item_information.png)
   ## Architecture
   ```mermaid
   flowchart LR
       Browser[React frontend] -->|HTTP and REST| Gateway[NestJS API gateway]
       Gateway -->|NATS| Users[User service]
       Gateway -->|NATS| Catalog[Catalog service]
       Gateway -->|NATS| Orders[Order service]
       Users --> UsersDB[(PostgreSQL)]
       Catalog --> CatalogDB[(PostgreSQL)]
       Orders --> OrdersDB[(PostgreSQL)]
   ```
   The gateway exposes the browser-facing API and forwards requests to the user, catalog, and order services over NATS. Each service has its own TypeORM configuration and can be pointed at its own PostgreSQL database using its service-specific environment file.
   ## Getting started
   ### Prerequisites
   - Node.js and npm.
   - PostgreSQL, with a database available for each backend service.
   - A NATS server reachable by the gateway and all three services.
   The repository does not pin a Node.js version. It includes npm lockfiles for both applications, so use `npm ci` to install the locked dependencies.
   There is no Docker Compose configuration in the repository. PostgreSQL and NATS must be provided separately.
   ### Install dependencies
   From the repository root:
   ```sh
   cd backend
   npm ci
   cd ../frontend
   npm ci
   ```
   ### Configure environment variables
   Create the environment files listed below. Keep real credentials out of source control; the repository's `.gitignore` excludes `.env` files. No `.env.example` file is provided.
   | File                                                         | Variables                                                    |
   | ------------------------------------------------------------ | ------------------------------------------------------------ |
   | `backend/microservices/gateway/.env`                         | `JWT_SECRET` (required), `NATS_URL`, `PORT`, `PUBLIC_API_URL` |
   | `backend/microservices/user-service/.env`                    | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `NATS_URL` |
   | `backend/microservices/catalog-service/.env`                 | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `NATS_URL` |
   | `backend/microservices/order-service/.env`                   | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `NATS_URL` |
   | `frontend/.env`                                              | `REACT_APP_API_BASE_URL`                                     |
   | Use your PostgreSQL connection details for the `DB_*` values. Point each service to the intended database; using separate databases keeps the service data isolated. Set `NATS_URL` to the address of your NATS server (the code falls back to `nats://localhost:4222`). The gateway uses `PORT` if supplied and otherwise listens on port `3000`; `PUBLIC_API_URL` should be the gateway's browser-accessible base URL when generated catalog image links must be reachable outside the local machine. The frontend defaults `REACT_APP_API_BASE_URL` to `http://localhost:3000`. |                                                              |
   | Set `JWT_SECRET` to a strong, private value. The gateway requires it to start. Do not copy secrets into this README, commit them, or reuse a real production secret in local development. |                                                              |
   ## Running the application
   Start PostgreSQL and NATS first, then open a separate terminal for each backend process. Run each command from the `backend` directory:
   ```sh
   npm run start:gateway
   ```
   ```sh
   npm run start:user
   ```
   ```sh
   npm run start:catalog
   ```
   ```sh
   npm run start:order
   ```
   These scripts start the NestJS projects in watch mode. The gateway serves the HTTP API on port `3000` by default and exposes interactive API documentation at `http://localhost:3000/api`.
   In another terminal, start the frontend:
   ```sh
   cd frontend
   npm start
   ```
   The Create React App development server prints its local address when ready. Open that address in a browser. The frontend sends API requests to `REACT_APP_API_BASE_URL`, or to `http://localhost:3000` when the variable is unset.
   ## Using the application
   1. Open the frontend and register an account. Choose **Customer** to shop, or **Seller** to manage listings.
   2. Sign in with the account you created.
   3. Browse the catalog. Search, adjust the price range, choose categories, use the hot-items filter, or change the sort order.
   4. Open an item and add it to your cart. From the cart, update quantities or remove items.
   5. Select the checkout action to create an order. The cart is cleared after the order is created.
   6. Open **Profile** to view order history and edit profile details. Seller accounts can switch to their catalog items, then add, update, or delete listings.
   The current checkout creates an order record; payment processing and delivery management are not part of the implemented flow.
   > 
   >
   > ![Catalog Page](docs/images/Profile.png)
   >
   > 
   >
   > 
   >
   > ![Catalog Page](docs/images/Cart.png)
   ## Database and migrations
   The backend uses PostgreSQL through TypeORM. Schema setup currently differs by service:
   - The user and order services have TypeORM `synchronize` enabled, so they synchronize entity schemas at startup.
   - The catalog service has `synchronize` disabled and includes migration source files under `backend/microservices/catalog-service/src/database/migrations/`.
   - Migration source files also exist for the user and order services, but their TypeORM configurations do not provide a uniform migration command.
   - The backend `package.json` does not define migration scripts. The repository does not document or automate a migration command, and the actual migration state of a database cannot be inferred from the source files.
   Do not assume that migrations run when a service starts. Before deploying or changing a database schema, verify the migration setup for that service and back up the database.
   ## Technology stack
   | Technology                         | Role                                                         |
   | ---------------------------------- | ------------------------------------------------------------ |
   | React 18                           | Builds the single-page storefront and account interface.     |
   | TypeScript                         | Adds static types to the frontend and backend code.          |
   | Create React App (`react-scripts`) | Runs the frontend development server and production build.   |
   | React Router                       | Handles client-side routes for login, registration, catalog, cart, and profile pages. |
   | Redux Toolkit and RTK Query        | Store API state and provide query/mutation hooks for user, catalog, cart, and order operations. |
   | Material UI and Emotion            | Provide interface components, theming, and CSS-in-JS styling. |
   | NestJS                             | Structures the HTTP gateway and user, catalog, and order backend services. |
   | NATS                               | Carries request/reply messages between the gateway and backend services. |
   | PostgreSQL and TypeORM             | Persist users, catalog entries, carts, and orders, and map database tables to TypeScript entities. |
   | JWT and `bcrypt`                   | Support signed-in request authentication and password hashing. |
   | Express and Multer                 | Serve uploaded catalog images and handle multipart image uploads. |
   | Swagger / OpenAPI                  | Generate interactive API documentation for the gateway at `/api`. |
   | RxJS                               | Bridges NestJS microservice message streams to asynchronous gateway handlers. |
   | ESLint and Prettier                | Support backend linting and formatting through the provided npm scripts. |
   ## Current setup notes
   - The frontend and backend must both be running, along with PostgreSQL and NATS, for the complete application to work.
   - There is no bundled database seed script. Create accounts through the registration page; a seller account can add catalog items through the UI.
   - There is no Docker Compose setup or backend-wide migration script.
   - The repository includes frontend test and build scripts, plus backend lint and format scripts. It does not define a single command to start every service.
   ## Roadmap
   These are ideas for future development, not features currently available in the application:
   1. **Real-time notifications:** Publish order and inventory events through NATS and deliver them to connected users through WebSockets, with persisted notifications for users who are offline.
   2. **Buyer–seller messaging:** Add conversations tied to a listing or order, with authenticated WebSocket delivery, message history, and moderation/reporting tools.
   3. **Order lifecycle and payments:** Add order status transitions, seller fulfillment tools, shipping details, and a payment-provider integration with verified payment webhooks.
   4. **Catalog discovery:** Add richer product attributes, saved searches, favorites, recommendations, and more flexible filtering.
   5. **Trust and marketplace quality:** Introduce product reviews, seller ratings, listing moderation, and mechanisms to report problematic content.
   6. **Operational readiness:** Establish an explicit migration workflow for every service, add database backups, structured logs, health checks, metrics, and service-level tests.
   7. **Production delivery:** Add a documented production build and deployment process, secure secret management, and automated CI checks for frontend and backend changes.
