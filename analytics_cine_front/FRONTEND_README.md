# 🎬 CineAnalytics Dashboard - Frontend

Modern, responsive cinema analytics dashboard built with **Next.js**, **Tailwind CSS**, and **Recharts** featuring a beautiful liquidglass theme.

## ✨ Features

- 🎨 **Modern Liquidglass UI** - Glassmorphism design with blur effects
- 🌓 **Dark/Light Theme Toggle** - Seamless theme switching
- 📊 **Interactive Charts** - Line, Bar, Pie, and Area charts
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- ⚡ **Real-time Data** - Live updates from backend API
- 🎯 **Date Range Filters** - Filter data by custom date ranges
- 🔍 **Cinema Analytics** - Deep dive into individual cinema performance

## 📋 Prerequisites

- Node.js 18+ or 20+
- npm or yarn
- Backend API running on `http://localhost:8080`

## 🚀 Getting Started

### 1. Installation

```bash
# Navigate to project directory
cd frontend/analytics_cine_front

# Install dependencies
npm install
# or
yarn install
```

### 2. Environment Setup

Create a `.env.local` file from the template:

```bash
cp .env.example .env.local
```

Edit `.env.local` to match your backend URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### 3. Run Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
analytics_cine_front/
├── app/
│   ├── layout.tsx              # Root layout with theme provider
│   ├── page.tsx                # Home (Dashboard)
│   ├── Header.tsx              # Navigation header
│   ├── theme-provider.tsx      # Dark/Light theme context
│   ├── StatsCards.tsx          # KPI cards component
│   ├── DailyTrendChart.tsx     # Line chart
│   ├── TopCinemasChart.tsx     # Bar chart
│   ├── CinemaDistributionChart.tsx # Pie chart
│   ├── HourlyDistributionChart.tsx # Area chart
│   └── globals.css             # Global styles
├── analytics-api.ts            # API client
├── tailwind.config.ts          # Tailwind configuration
├── postcss.config.mjs          # PostCSS config
├── next.config.ts              # Next.js configuration
├── package.json
└── tsconfig.json
```

## 🎨 Theme & Styling

### Liquidglass Design
- Glassmorphic cards with backdrop blur
- Gradient backgrounds (light and dark)
- Smooth transitions and animations
- Modern color palette (Blue → Purple)

### Theme Toggle
Located in the header - click the sun/moon icon to switch themes. Your preference is saved in localStorage.

## 📊 Dashboard Components

### 1. Stats Cards
Displays three key metrics:
- Total Messages
- Unique Cinemas
- Unique Users

### 2. Daily Trend Chart
Line chart showing message volume per day over a selected date range.

### 3. Top Cinemas Chart
Bar chart displaying the 10 most active cinemas.

### 4. Cinema Distribution Chart
Donut/Pie chart showing message distribution across all cinemas.

### 5. Hourly Distribution Chart
Area chart showing when messages are sent (by hour of day).

## 🔌 API Integration

All API calls are made through `analytics-api.ts`:

```typescript
import { analyticsAPI } from '@/analytics-api';

// Get stats
const stats = await analyticsAPI.getStats('2024-01-01', '2024-01-31');

// Get daily trend
const trend = await analyticsAPI.getDailyTrend('2024-01-01', '2024-01-31');

// Get top cinemas
const topCinemas = await analyticsAPI.getTopCinemas(10);

// Get specific cinema stats
const cinemaStats = await analyticsAPI.getCinemaStats('cinema_001');
```

## 🌐 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:8080` |

## 🛠️ Available Scripts

```bash
# Development
npm run dev

# Production build
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## 📦 Dependencies

- **React 19** - UI library
- **Next.js 16** - React framework
- **Tailwind CSS 4** - Utility-first CSS
- **Recharts** - React charting library
- **Axios** - HTTP client
- **Lucide React** - Icon library

## 🎯 Pages & Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Dashboard | Main analytics overview |
| `/cinemas` | Cinema Details | Individual cinema statistics (coming soon) |
| `/patterns` | Patterns Analysis | Time-based patterns (coming soon) |

## 🔐 Security Notes

- All API calls are made from the client (browser)
- Add authentication headers in `analytics-api.ts` if needed:

```typescript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## 🐛 Troubleshooting

### "Failed to load data"
- Ensure backend is running on `http://localhost:8080`
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Check browser console for CORS errors

### "Theme not persisting"
- Clear browser localStorage
- Check browser privacy settings

### Charts not displaying
- Ensure data is being returned from the API
- Check browser console for errors
- Verify date format is correct (YYYY-MM-DD)

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Push to GitHub
git push origin main

# Connect to Vercel and deploy
# Add environment variable in Vercel dashboard
```

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 📝 Notes

- Application uses Next.js App Router (modern approach)
- All components are client components (using 'use client')
- TypeScript for type safety
- Responsive design works on all screen sizes
- Data is automatically cached locally

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT License - Feel free to use this project for any purpose.

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the backend documentation
3. Check API response formats

---

**Built with ❤️ for Cinema Analytics**

Version 1.0.0 • Last Updated: 2024
