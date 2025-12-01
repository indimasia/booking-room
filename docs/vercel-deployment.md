# Vercel Deployment Guide for Booking Application

This guide will walk you through deploying your Next.js booking application to Vercel.

## Prerequisites

- A [Vercel account](https://vercel.com/signup) (free tier is sufficient)
- A PostgreSQL database (we'll use Vercel Postgres or another provider)
- Your GitHub/GitLab/Bitbucket repository connected to Vercel

## Step 1: Prepare Your Database

You have two main options for the PostgreSQL database:

### Option A: Vercel Postgres (Recommended)

1. Go to your [Vercel Dashboard](https://vercel.com/dashboard)
2. Click on the **Storage** tab
3. Click **Create Database**
4. Select **Postgres**
5. Choose a name for your database (e.g., `booking-db`)
6. Select a region close to your users
7. Click **Create**

Vercel will automatically provide you with the `DATABASE_URL` environment variable.

### Option B: External PostgreSQL Provider

You can use services like:
- **Neon** (https://neon.tech) - Free tier with generous limits
- **Supabase** (https://supabase.com) - Free tier available
- **Railway** (https://railway.app) - PostgreSQL hosting
- **AWS RDS**, **Google Cloud SQL**, or **Azure Database**

For any external provider, you'll need to get the `DATABASE_URL` connection string.

## Step 2: Deploy to Vercel

### Method 1: Deploy via Vercel Dashboard (Easiest)

1. **Push your code to a Git repository** (GitHub, GitLab, or Bitbucket)

2. **Go to Vercel Dashboard**
   - Visit [vercel.com/new](https://vercel.com/new)
   - Click **Import Project**

3. **Import your Git repository**
   - Select your Git provider
   - Find and select your `booking` repository
   - Click **Import**

4. **Configure your project**
   - **Framework Preset**: Next.js (should be auto-detected)
   - **Root Directory**: `./` (leave as default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)
   - **Install Command**: `npm install` (default)

5. **Add Environment Variables**
   
   Click on **Environment Variables** and add the following:

   | Name | Value | Notes |
   |------|-------|-------|
   | `DATABASE_URL` | `postgresql://user:password@host:5432/dbname` | Your PostgreSQL connection string |
   | `NEXTAUTH_SECRET` | Generate a random secret | Use `openssl rand -base64 32` to generate |
   | `NEXTAUTH_URL` | `https://your-app.vercel.app` | Your Vercel deployment URL |

   > **Important**: For `NEXTAUTH_URL`, you can initially use a placeholder like `https://booking-app.vercel.app`. After the first deployment, update it with your actual Vercel URL.

6. **Deploy**
   - Click **Deploy**
   - Wait for the build to complete (usually 1-3 minutes)

### Method 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy from your project directory**
   ```bash
   cd /Users/airm2/Herd/booking
   vercel
   ```

4. **Follow the prompts**
   - Set up and deploy? **Y**
   - Which scope? Select your account
   - Link to existing project? **N** (for first deployment)
   - What's your project's name? `booking` (or your preferred name)
   - In which directory is your code located? `./`
   - Want to override the settings? **N**

5. **Add environment variables**
   ```bash
   vercel env add DATABASE_URL
   vercel env add NEXTAUTH_SECRET
   vercel env add NEXTAUTH_URL
   ```

6. **Deploy to production**
   ```bash
   vercel --prod
   ```

## Step 3: Set Up the Database Schema

After your first deployment, you need to initialize your database:

1. **Install Vercel CLI** (if not already installed)
   ```bash
   npm install -g vercel
   ```

2. **Link your local project to Vercel**
   ```bash
   vercel link
   ```

3. **Pull environment variables**
   ```bash
   vercel env pull .env.local
   ```

4. **Run Prisma migrations**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Seed the database**
   ```bash
   npx prisma db seed
   ```

   This will create the default admin and test users:
   - **Admin**: `admin@example.com` / `admin`
   - **Test User**: `test@example.com` / `password`

## Step 4: Configure Build Settings (Optional)

Create a `vercel.json` file in your project root for advanced configuration:

```json
{
  "buildCommand": "prisma generate && next build",
  "installCommand": "npm install"
}
```

This ensures Prisma client is generated during the build process.

## Step 5: Update NEXTAUTH_URL

After your first deployment:

1. Note your Vercel deployment URL (e.g., `https://booking-xyz123.vercel.app`)
2. Go to your Vercel project settings
3. Navigate to **Environment Variables**
4. Update `NEXTAUTH_URL` to your actual deployment URL
5. Redeploy the application

## Environment Variables Summary

Here's a complete list of required environment variables:

```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public"

# NextAuth
NEXTAUTH_SECRET="your-generated-secret-key"
NEXTAUTH_URL="https://your-app.vercel.app"
```

### Generating NEXTAUTH_SECRET

Run this command in your terminal:
```bash
openssl rand -base64 32
```

Or use an online generator like [generate-secret.vercel.app](https://generate-secret.vercel.app/32)

## Troubleshooting

### Build Fails with Prisma Error

**Error**: `@prisma/client did not initialize yet`

**Solution**: Add a build command that generates Prisma client:
1. Go to Vercel project settings → General
2. Override build command: `prisma generate && next build`

### Database Connection Issues

**Error**: `Can't reach database server`

**Solution**: 
- Verify your `DATABASE_URL` is correct
- Ensure your database allows connections from Vercel's IP ranges
- For Vercel Postgres, make sure the database is in the same region

### NextAuth Callback URL Error

**Error**: `Invalid callback URL`

**Solution**: 
- Ensure `NEXTAUTH_URL` matches your Vercel deployment URL exactly
- Include the protocol (`https://`)
- Don't include trailing slashes

### Environment Variables Not Working

**Solution**:
- Redeploy after adding/updating environment variables
- Make sure variables are set for the correct environment (Production, Preview, Development)

## Custom Domain (Optional)

To add a custom domain:

1. Go to your Vercel project settings
2. Navigate to **Domains**
3. Add your custom domain
4. Follow the DNS configuration instructions
5. Update `NEXTAUTH_URL` to use your custom domain

## Continuous Deployment

Vercel automatically deploys:
- **Production**: When you push to your main/master branch
- **Preview**: When you create a pull request or push to other branches

## Monitoring and Logs

- **View logs**: Vercel Dashboard → Your Project → Deployments → Click on a deployment
- **Analytics**: Available in the Analytics tab (requires Pro plan for advanced features)
- **Error tracking**: Consider integrating Sentry or similar services

## Next Steps

1. ✅ Deploy your application
2. ✅ Set up your database
3. ✅ Run migrations and seed data
4. ✅ Test the application
5. 🎯 Configure custom domain (optional)
6. 🎯 Set up monitoring and error tracking
7. 🎯 Configure CI/CD workflows

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Prisma with Vercel](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)
- [NextAuth.js Documentation](https://next-auth.js.org/deployment)
