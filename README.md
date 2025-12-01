# Booking Application

This is a Next.js application for booking rooms.

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- PostgreSQL database

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd booking
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Set up environment variables:
    Create a `.env` file in the root directory and add the following:
    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/booking?schema=public"
    NEXTAUTH_SECRET="your-secret-key"
    NEXTAUTH_URL="http://localhost:9002"
    ```

### Database Setup

1.  Generate Prisma client:
    ```bash
    npx prisma generate
    ```

2.  Push schema to database:
    ```bash
    npx prisma db push
    ```

3.  Seed the database with initial data:
    ```bash
    npx prisma db seed
    ```

### Running the Application

Run the development server:

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

## Default Credentials

The database seed creates the following default users:

-   **Admin User**
    -   Email: `admin@example.com`
    -   Password: `admin`

-   **Test User**
    -   Email: `test@example.com`
    -   Password: `password`
