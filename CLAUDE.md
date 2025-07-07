# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server with Turbopack (Next.js 15.3.5)
- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint to check code quality

## Project Architecture

This is a Next.js 15 project using the App Router with TypeScript and Tailwind CSS.

### Tech Stack
- **Framework**: Next.js 15.3.5 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4 with PostCSS
- **UI Components**: shadcn/ui (New York style) with Lucide icons
- **Font**: Geist font family (optimized with next/font)

### Directory Structure
```
src/
├── app/          # App Router pages and layouts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/   # Reusable components
│   ├── forms/    # Form components
│   └── ui/       # shadcn/ui components
└── lib/          # Utility functions
    └── utils.ts  # Shared utilities (likely includes cn() helper)
```

### Key Configuration
- **TypeScript**: Configured with strict mode and path aliases (`@/*` maps to `./src/*`)
- **shadcn/ui**: Configured with New York style, CSS variables, and RSC support
- **Tailwind**: Uses CSS variables for theming with neutral base color
- **Build**: Uses Turbopack for faster development builds

### Component Architecture
- Uses shadcn/ui component library for consistent UI patterns
- Components organized by type (forms, ui)
- Follows Next.js App Router conventions for server/client components
- Path aliases configured for clean imports (@/components, @/lib, @/ui)

### Styling Approach
- Tailwind CSS v4 with PostCSS configuration
- CSS variables for theming support
- Global styles in src/app/globals.css
- Dark mode support built-in via Tailwind utilities

## Development Notes

The project appears to be in early development stages with the work-cycle-calendar.tsx component being the main custom component. The calendar template image suggests this may be a productivity/time management application.

When working with this codebase:
- Use the existing shadcn/ui components and patterns
- Follow the established directory structure
- Leverage the configured path aliases for imports
- Maintain TypeScript strict mode compliance