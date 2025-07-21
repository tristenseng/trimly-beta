# Trimly Beta

A modern work scheduling and pay calculation application built with Next.js 15, featuring dual work cycle calendars and an intelligent trim calculator.

## 🚀 Features

### Work Cycle Calendar
- **Dual Cycle Support**: Switch between Susan's and Hunter's work schedules
- **Interactive Calendar**: Hover/click on dates to see work types and payday information
- **Today Indicator**: Blue outline shows current date with popup details
- **Mobile Optimized**: Touch-friendly with persistent popups and scroll dismissal
- **Color-Coded Days**:
  - 🔴 Red: Takedown days
  - 🔵 Blue: Trim days
  - 🟢 Green border: Payday
  - ⭕ Blue ring: Today

### Trim Calculator
- **Real-time Calculations**: Auto-updates as you enter values
- **Smart Recommendations**: Shows targets, pace analysis, and commission calculations
- **Mobile Responsive**: Optimized touch targets and layouts
- **Commission Mode**: Toggle for commission-only work calculations
- **Performance Metrics**: Tracks pace, targets, and earnings potential

## 🛠️ Tech Stack

- **Framework**: Next.js 15.3.5 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4 with PostCSS
- **UI Components**: shadcn/ui (New York style)
- **Icons**: Lucide React
- **Font**: Geist (optimized with next/font)
- **Build Tool**: Turbopack

## 📦 Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/tristenseng/trimly-beta.git
   cd trimly-beta
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎯 Usage

### Calendar Navigation
- Click on **Susan** or **Hunter** to switch between work cycles
- Use arrow buttons to navigate between months
- Hover over colored dates to see work type information
- On mobile, tap dates for persistent 3-second popups

### Calculator Usage
1. Enter your hourly rate and hours worked
2. Input grams processed (optional for target calculation)
3. Adjust price per pound if needed
4. Toggle "Commission Only" for commission-based work
5. View real-time calculations and recommendations

## 📁 Project Structure

```
src/
├── app/                 # Next.js App Router
│   ├── globals.css     # Global styles
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Home page
├── components/         # React components
│   ├── ui/            # UI components
│   │   ├── work-cycle-calendar.tsx
│   │   └── trim-calculator.tsx
│   └── forms/         # Form components
└── lib/               # Utilities
    └── utils.ts       # Shared utilities
```

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Key Features Implementation

#### Work Cycles
- **Cycle 1 (Susan)**: 2 days takedown → 2 days off → 5 days trim → 1 day off (20-day cycle)
- **Cycle 2 (Hunter)**: 2 days takedown → 14 days off → 7 days trim → 15 days off (38-day cycle)

#### Payday Schedule
- Every other Friday starting July 11th, 2025
- Consistent across both work cycles
- Visual indicators with green borders

## 🎨 Design System

- **Colors**: CSS variables for theming with neutral base
- **Typography**: Geist font family with responsive sizing
- **Components**: shadcn/ui with consistent patterns
- **Responsive**: Mobile-first approach with sm/md/lg breakpoints

## 📱 Mobile Optimizations

- Touch-friendly 44px+ minimum touch targets
- Responsive padding and spacing
- Mobile-specific tooltip positioning
- Optimized calendar grid for small screens
- Touch gesture support (tap, scroll dismissal)

## 🚀 Deployment

This project is configured for deployment on [Vercel](https://vercel.com):

1. Connect your GitHub repository to Vercel
2. Vercel will automatically deploy on pushes to main branch
3. Environment variables and build settings are pre-configured

### Manual Deployment
```bash
npm run build
npm run start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is private and proprietary.

## 🐛 Known Issues

- Calendar today indicator requires page refresh when date changes
- Mobile tooltip positioning may need adjustment on very small screens

## 📞 Support

For questions or issues, please open a GitHub issue or contact the development team.

---

Built with ❤️ using Next.js and modern web technologies.