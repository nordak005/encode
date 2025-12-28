# Image Processing App

A full-stack web application built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Prisma, and MongoDB. Features authentication, image upload, and image processing API.

## Features

- **Authentication**: Email/password signup and login with JWT-based sessions
- **Database**: MongoDB with Prisma ORM
- **Image Upload**: Upload and preview images from the dashboard
- **Image Processing API**: Dummy API endpoint that returns processing results
- **Protected Routes**: Middleware-based route protection
- **Clean UI**: Modern, minimal interface with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB
- **ORM**: Prisma
- **Authentication**: JWT with httpOnly cookies
- **Password Hashing**: bcryptjs

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
# Database - MongoDB Connection String
# For local MongoDB: mongodb://localhost:27017/encode
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority
DATABASE_URL="mongodb://localhost:27017/encode"

# JWT Secret (generate a random string for production)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
```

**Important**: For production, generate a strong random secret for `JWT_SECRET`. You can use:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Database Setup

**Prerequisites**: Make sure MongoDB is installed and running on your system, or use MongoDB Atlas (cloud).

**For Local MongoDB**:

- Install MongoDB: https://www.mongodb.com/try/download/community
- Start MongoDB service: `mongod` (or use your system's service manager)

**For MongoDB Atlas** (Cloud):

- Sign up at https://www.mongodb.com/cloud/atlas
- Create a cluster and get your connection string
- Update `DATABASE_URL` in `.env` with your Atlas connection string

Generate Prisma Client and push schema to database:

```bash
# Generate Prisma Client
npm run prisma:generate

# Push schema to MongoDB (creates collections)
npm run prisma:push
```

This will create the `users` collection in your MongoDB database.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
encode/
├── app/
│   ├── api/
│   │   ├── login/route.ts          # Login API endpoint
│   │   ├── logout/route.ts         # Logout API endpoint
│   │   ├── me/route.ts              # Get current user endpoint
│   │   ├── process-image/route.ts  # Image processing API
│   │   └── signup/route.ts          # Signup API endpoint
│   ├── dashboard/
│   │   └── page.tsx                 # Protected dashboard page
│   ├── login/
│   │   └── page.tsx                 # Login page
│   ├── signup/
│   │   └── page.tsx                 # Signup page
│   ├── layout.tsx                   # Root layout
│   └── page.tsx                     # Home page (redirects)
├── lib/
│   ├── auth.ts                      # Authentication utilities
│   └── prisma.ts                    # Prisma client instance
├── prisma/
│   └── schema.prisma                # Database schema
├── middleware.ts                    # Route protection middleware
└── package.json
```

## API Endpoints

### Authentication

- `POST /api/signup` - Create a new user account
  - Body: `{ "email": "user@example.com", "password": "password123" }`
- `POST /api/login` - Login with email and password
  - Body: `{ "email": "user@example.com", "password": "password123" }`
- `POST /api/logout` - Logout current user

- `GET /api/me` - Get current authenticated user

### Image Processing

- `POST /api/process-image` - Process uploaded image (requires authentication)
  - Body: `FormData` with `image` field
  - Returns: `{ "labels": ["cat", "animal"], "confidence": 0.92, ... }`

## Database Schema

```prisma
model User {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  email     String   @unique
  password  String
  createdAt DateTime @default(now())

  @@map("users")
}
```

## Usage

1. **Sign Up**: Navigate to `/signup` and create a new account
2. **Login**: Use `/login` to sign in with your credentials
3. **Dashboard**: After logging in, you'll be redirected to `/dashboard`
4. **Upload Image**: Select an image file (max 10MB) and click "Process Image"
5. **View Results**: See the processing results displayed on the dashboard

## Development

### Prisma Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Push schema changes to MongoDB (MongoDB doesn't use migrations)
npm run prisma:push

# Open Prisma Studio (database GUI)
npm run prisma:studio
```

### Build for Production

```bash
npm run build
npm start
```

## Security Notes

- Passwords are hashed using bcryptjs (10 rounds)
- JWT tokens are stored in httpOnly cookies
- Protected routes are enforced via middleware
- File uploads are validated for type and size
- CORS and security headers should be configured for production

## License

MIT
