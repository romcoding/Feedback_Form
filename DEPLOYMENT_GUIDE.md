# SwissAI Summit Q&A - Deployment Guide

This guide will walk you through deploying the SwissAI Summit Q&A application using **Vercel** (frontend) and **Render** (backend + database).

---

## Architecture Overview

- **Frontend (Vercel)**: React application with the display view and mobile submission form
- **Backend (Render)**: Express + tRPC API server
- **Database (Render)**: MySQL/PostgreSQL database for storing questions and answers
- **LLM Integration**: Uses Manus built-in LLM API (requires API key)

---

## Prerequisites

- GitHub account (already done ✅)
- Vercel account
- Render account
- Manus API key for LLM integration

---

## Part 1: Deploy Database on Render

### Step 1.1: Create MySQL Database

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"PostgreSQL"** (or MySQL if preferred)
3. Configure database:
   - **Name**: `swissai-summit-db`
   - **Database**: `swissai_summit`
   - **Region**: Choose closest to your audience (e.g., Frankfurt for Europe)
   - **Plan**: **Free** or **Starter** ($7/month for better performance)
4. Click **"Create Database"**
5. **IMPORTANT**: Copy the **Internal Database URL** (starts with `postgres://` or `mysql://`)
   - You'll need this for the backend deployment

---

## Part 2: Deploy Backend on Render

### Step 2.1: Create Web Service

1. In Render Dashboard, click **"New +"** → **"Web Service"**
2. Connect your GitHub repository:
   - Click **"Connect account"** if not already connected
   - Select **"romcoding/Feedback_Form"**
3. Configure the web service:
   - **Name**: `swissai-summit-backend`
   - **Region**: Same as database (e.g., Frankfurt)
   - **Branch**: `main`
   - **Root Directory**: Leave empty
   - **Runtime**: **Node**
   - **Build Command**: `pnpm install && pnpm build:server`
   - **Start Command**: `node server/_core/index.js`
   - **Plan**: **Free** or **Starter** ($7/month)

### Step 2.2: Configure Environment Variables

In the **Environment Variables** section, add these variables:

| Key | Value | Notes |
|-----|-------|-------|
| `NODE_ENV` | `production` | Required |
| `DATABASE_URL` | `[Your Internal Database URL from Step 1.1]` | **CRITICAL**: Use the internal URL from Render database |
| `JWT_SECRET` | `[Generate random 32+ character string]` | Use: `openssl rand -base64 32` |
| `BUILT_IN_FORGE_API_KEY` | `[Your Manus API Key]` | Get from Manus dashboard |
| `BUILT_IN_FORGE_API_URL` | `https://api.manus.im` | Manus API endpoint |
| `PORT` | `3000` | Default port |
| `OAUTH_SERVER_URL` | `https://api.manus.im` | OAuth server (if using auth) |
| `OWNER_OPEN_ID` | `[Your Manus Open ID]` | Optional: for admin access |
| `OWNER_NAME` | `[Your Name]` | Optional |

**How to get Manus API Key:**
- Log into your Manus account
- Go to Settings → API Keys
- Create a new API key with LLM access
- Copy the key and paste into `BUILT_IN_FORGE_API_KEY`

### Step 2.3: Deploy Backend

1. Click **"Create Web Service"**
2. Wait for deployment (5-10 minutes)
3. Once deployed, copy your backend URL (e.g., `https://swissai-summit-backend.onrender.com`)

### Step 2.4: Run Database Migrations

1. In Render dashboard, go to your backend service
2. Click **"Shell"** tab
3. Run migration command:
   ```bash
   pnpm db:push
   ```
4. Verify tables were created successfully

---

## Part 3: Deploy Frontend on Vercel

### Step 3.1: Import Project

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository:
   - Search for **"romcoding/Feedback_Form"**
   - Click **"Import"**

### Step 3.2: Configure Build Settings

1. **Framework Preset**: Vite
2. **Root Directory**: Leave as `./` (root)
3. **Build Command**: `pnpm install && pnpm build:client`
4. **Output Directory**: `client/dist`
5. **Install Command**: `pnpm install`

### Step 3.3: Configure Environment Variables

Add these environment variables in Vercel:

| Key | Value | Notes |
|-----|-------|-------|
| `VITE_API_URL` | `[Your Render backend URL]/api` | e.g., `https://swissai-summit-backend.onrender.com/api` |
| `VITE_APP_TITLE` | `SwissAI Summit Q&A` | App title |
| `VITE_APP_LOGO` | `/logo.svg` | Logo path (optional) |

### Step 3.4: Deploy Frontend

1. Click **"Deploy"**
2. Wait for deployment (2-5 minutes)
3. Once deployed, you'll get a URL like: `https://feedback-form-xyz.vercel.app`

---

## Part 4: Update Frontend API Configuration

After deploying backend, you need to update the frontend to point to your Render backend:

### Step 4.1: Update tRPC Client Configuration

1. Go to your GitHub repository
2. Edit `client/src/main.tsx`
3. Find line 43: `url: "/api/trpc"`
4. Change to: `url: "https://your-render-backend-url.onrender.com/api/trpc"`
5. Commit and push changes
6. Vercel will automatically redeploy

**Example:**
```typescript
const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: "https://swissai-summit-backend.onrender.com/api/trpc", // ← Your Render URL
      transformer: superjson,
      fetch(input, init) {
        return globalThis.fetch(input, {
          ...(init ?? {}),
          credentials: "include",
        });
      },
    }),
  ],
});
```

---

## Part 5: Upload QR Code

The QR code needs to be accessible from the frontend:

### Option A: Upload to Vercel (Recommended)

1. Generate QR code pointing to your Vercel URL:
   ```bash
   # Install qrcode library if not already installed
   pnpm add qrcode
   
   # Generate QR code
   node generate_qr.mjs https://your-vercel-url.vercel.app
   ```

2. Upload `qr-code.png` to Vercel:
   - Go to your Vercel project → **Settings** → **Storage**
   - Or place in `client/public/` folder and redeploy

### Option B: Use External Image Host

1. Upload `qr-code.png` to any image hosting service (Imgur, Cloudinary, etc.)
2. Update `client/src/pages/DisplayView.tsx` line 98:
   ```tsx
   <img 
     src="https://your-image-host.com/qr-code.png" 
     alt="Scan to submit question" 
     className="w-40 h-40"
   />
   ```

---

## Part 6: Configure CORS (Important!)

Your backend needs to allow requests from your Vercel frontend:

1. Go to Render dashboard → Your backend service
2. Add environment variable:
   - **Key**: `CORS_ORIGIN`
   - **Value**: `https://your-vercel-url.vercel.app`

3. Update `server/_core/index.ts` to use this variable (if not already configured)

---

## Part 7: Test Your Deployment

### 7.1: Test Desktop Display

1. Open your Vercel URL in a browser: `https://your-vercel-url.vercel.app`
2. You should see:
   - Four industry columns (FSI, Healthcare, Manufacturing, Others)
   - QR code in bottom left
   - Any existing questions displayed

### 7.2: Test Mobile Submission

1. Open your Vercel URL on a mobile device or resize browser to mobile width
2. You should see only the submission form
3. Try submitting a test question:
   - Select an industry
   - Enter a question
   - Click "Submit Question"
4. Check the desktop view - your question should appear with "NEW" badge
5. Wait 10-20 seconds - LLM should generate an answer

### 7.3: Test QR Code

1. Print or display the QR code
2. Scan with a phone camera
3. Should open the mobile submission form
4. Submit a question and verify it appears on the display

---

## Part 8: Production Checklist

Before your event, verify:

- [ ] Backend is running and accessible
- [ ] Database is connected and migrations are applied
- [ ] Frontend loads without errors
- [ ] Mobile submission form works
- [ ] Desktop display shows all four industries
- [ ] QR code scans correctly and opens mobile form
- [ ] Questions are submitted successfully
- [ ] LLM generates answers (check API key is valid)
- [ ] Carousel rotates every 10 seconds
- [ ] New questions show "NEW" badge for 1 minute
- [ ] Test from multiple devices (iOS, Android, desktop)

---

## Troubleshooting

### Backend won't start
- Check Render logs for errors
- Verify `DATABASE_URL` is correct (use internal URL, not external)
- Ensure all required environment variables are set
- Check if database migrations ran successfully

### Frontend shows "Failed to fetch"
- Verify `VITE_API_URL` points to correct Render backend URL
- Check CORS configuration on backend
- Ensure backend is running (check Render dashboard)
- Open browser console for detailed error messages

### LLM not generating answers
- Verify `BUILT_IN_FORGE_API_KEY` is valid
- Check Render backend logs for LLM errors
- Ensure you have credits/quota in your Manus account
- Test LLM API directly with curl

### Questions not appearing
- Check if database connection is working
- Verify tRPC client URL is correct
- Open browser console for API errors
- Check Render backend logs

### QR code not working
- Ensure QR code image is accessible (check URL in browser)
- Verify QR code points to correct Vercel URL
- Try regenerating QR code with correct URL

---

## Cost Estimate

### Free Tier (Suitable for testing/small events)
- **Vercel**: Free (100GB bandwidth/month)
- **Render Backend**: Free (750 hours/month, sleeps after 15min inactivity)
- **Render Database**: Free (90 days, then $7/month)
- **Total**: $0 for first 90 days, then $7/month

### Paid Tier (Recommended for live events)
- **Vercel**: Free (sufficient for most events)
- **Render Backend**: $7/month (Starter - no sleep, better performance)
- **Render Database**: $7/month (Starter - persistent, better performance)
- **Total**: $14/month

**Note**: Free tier backend "sleeps" after 15 minutes of inactivity and takes 30-60 seconds to wake up. For live events, use paid tier to avoid delays.

---

## Scaling for Large Events

If you expect 100+ simultaneous users:

1. **Upgrade Render Backend**: Use "Standard" plan ($25/month) for more CPU/RAM
2. **Upgrade Database**: Use "Standard" plan ($20/month) for better performance
3. **Add Redis Cache**: Cache LLM responses to reduce API calls
4. **Rate Limiting**: Limit submissions to 1 question per user per minute

---

## Support

If you encounter issues:

1. Check Render logs: Dashboard → Your Service → Logs
2. Check Vercel logs: Dashboard → Your Project → Deployments → Click deployment → Logs
3. Check browser console: F12 → Console tab
4. Review this guide's Troubleshooting section

---

## Quick Reference

### Important URLs
- **GitHub Repo**: https://github.com/romcoding/Feedback_Form
- **Vercel Dashboard**: https://vercel.com/dashboard
- **Render Dashboard**: https://dashboard.render.com/
- **Manus API**: https://api.manus.im

### Key Files
- `client/src/main.tsx` - tRPC client configuration
- `client/src/pages/DisplayView.tsx` - Desktop display view
- `client/src/pages/MobileSubmit.tsx` - Mobile submission form
- `server/routers.ts` - API endpoints
- `server/db.ts` - Database queries
- `drizzle/schema.ts` - Database schema

### Useful Commands
```bash
# Run locally
pnpm install
pnpm dev

# Database migrations
pnpm db:push

# Build for production
pnpm build:client  # Frontend
pnpm build:server  # Backend

# Generate QR code
node generate_qr.mjs https://your-url.com
```

---

Good luck with your SwissAI Summit! 🚀
