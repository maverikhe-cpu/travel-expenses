# Travel Expenses - Group Expense Splitting Application

A modern web application for tracking and splitting travel expenses among multiple users.

## Features

- **Multi-User Collaboration**: Create and join travel groups with friends and family
- **Smart Expense Tracking**: Log expenses with categories, descriptions, and receipt attachments
- **Multiple Split Types**:
  - Equal Split (AA) - Divide evenly among all participants
  - Unequal Split - Specify exact amounts for each person
  - Percentage-Based - Split by percentage
  - Share-Based - Split by weighted shares
- **Automatic Balance Calculation**: Real-time tracking of who owes whom
- **Optimal Settlements**: Calculate minimum transactions needed to settle all debts
- **Multi-Currency Support**: Track expenses in different currencies
- **Authentication**: Sign in with email/password, Google, or GitHub

## Tech Stack

- **Frontend**:
  - Next.js 16.1.1 (App Router)
  - React 19
  - TypeScript
  - Tailwind CSS 4
  - shadcn/ui components

- **Backend**:
  - tRPC (end-to-end type-safe APIs)
  - NextAuth 5.0 (authentication)
  - Prisma (ORM)

- **Database**:
  - PostgreSQL

- **UI Components**:
  - Radix UI primitives
  - Lucide React icons

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### Database Setup

#### Option 1: Docker (Recommended)

1. Start PostgreSQL with Docker:
```bash
docker-compose up -d
```

2. Run database migrations:
```bash
cd travel-expenses
npx prisma migrate dev --name init
```

#### Option 2: Local PostgreSQL

1. Update `.env` with your database connection string:
```
DATABASE_URL="postgresql://user:password@localhost:5432/travel_expenses?schema=public"
```

2. Run migrations:
```bash
cd travel-expenses
npx prisma migrate dev --name init
```

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/travel_expenses?schema=public"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-change-this-in-production"
NEXTAUTH_URL="http://localhost:3000"

# OAuth Providers (optional - for development, you can skip these)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
```

**Important**: Generate a secure `NEXTAUTH_SECRET` for production:
```bash
openssl rand -base64 32
```

### Installation

```bash
cd travel-expenses
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

**Note**: There's a known issue with Turbopack in Next.js 16 when building with Prisma. For production deployment, consider:

1. Using standard Webpack instead of Turbopack
2. Deploying to Vercel/Netlify which handles edge runtime automatically
3. Using a connection pooling solution like pgBouncer for edge compatibility

For now, use development mode:
```bash
npm run dev
```

## Project Structure

```
travel-expenses/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/             # API routes (auth, tRPC)
│   │   ├── auth/             # Authentication pages
│   │   ├── dashboard/        # User dashboard
│   │   └── group/           # Group management pages
│   ├── components/
│   │   └── ui/              # Reusable UI components
│   ├── lib/
│   │   ├── algorithms/       # Expense splitting & settlement algorithms
│   │   ├── auth.ts          # NextAuth configuration
│   │   └── prisma.ts        # Prisma client
│   └── server/
│       └── routers/         # tRPC routers (group, expense, settlement)
└── public/                       # Static assets
```

## Key Features Explained

### Expense Splitting Algorithms

Located in `src/lib/algorithms/split.ts`:

1. **Equal Split**: Amount ÷ number of participants
2. **Percentage Split**: Amount × percentage for each participant
3. **Share Split**: Amount × (participant_shares ÷ total_shares)
4. **Unequal Split**: Custom exact amounts per participant

### Settlement Calculation

Located in `src/lib/algorithms/settlement.ts`:

1. **Balance Calculation**: Tracks net position of each user
2. **Debt Simplification**: Reduces number of transactions using greedy algorithm
3. **Optimal Settlements**: Minimum transactions to settle all debts

### Database Schema

Key models:
- **User**: Account information with auth integration
- **Group**: Travel groups with currency support
- **GroupMember**: Membership with role-based permissions (ADMIN/MEMBER)
- **Expense**: Transactions with 4 split types and 6 categories
- **ExpenseSplit**: Individual shares per user
- **Settlement**: Final settlement transactions with status tracking

## Pages

1. **Landing Page** (`/`) - App introduction and sign-up CTA
2. **Sign In** (`/auth/signin`) - Multiple auth providers
3. **Dashboard** (`/dashboard`) - Group list and quick actions
4. **Group Details** (`/group/[id]`) - Expenses, balances, settlements
5. **Add Expense** (`/group/[id]/expenses/new`) - Create expense with split
6. **Settlements** (`/group/[id]/settlements`) - View and manage settlements

## API Routes

- **tRPC** (`/api/trpc/*`) - Type-safe API for frontend
  - `groups.*` - Group CRUD operations
  - `expenses.*` - Expense management
  - `settlements.*` - Balance and settlement calculations
- **NextAuth** (`/api/auth/*`) - Authentication callbacks

## Development Notes

### Running Migrations

```bash
# Create a new migration
npx prisma migrate dev --name add_category_field

# Generate Prisma client
npx prisma generate
```

### Resetting Database

```bash
# Drop all tables and re-run migrations
npx prisma migrate reset --force

# Or open Prisma Studio to inspect data
npx prisma studio
```

## Future Enhancements

- [ ] Member invitation system (email invites, shareable links)
- [ ] Expense editing and deletion
- [ ] Receipt upload and storage
- [ ] Export to CSV/PDF
- [ ] Real-time collaboration via WebSockets
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Expense categories customization
- [ ] Budget tracking and alerts
- [ ] Historical analytics and reporting

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
