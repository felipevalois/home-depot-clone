# Nubank App Clone

## Overview

This project is a high-fidelity mobile web application that replicates the Nubank banking app interface. It's designed as a demonstration prototype for Kevel ad server integration. The application focuses on pixel-perfect recreation of Nubank's mobile interface, including the home page with account information and a shopping section with product listings, promotions, and cashback offers.

The stack consists of a React-based frontend with TypeScript, shadcn/ui components, and Tailwind CSS for styling, backed by an Express server with in-memory data storage.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework Choice**: React with TypeScript and Vite as the build tool
- **Rationale**: React provides a component-based architecture ideal for building reusable UI elements. TypeScript adds type safety, reducing runtime errors. Vite offers fast development builds and hot module replacement.
- **Mobile-First Design**: The application is optimized for mobile viewport (375x812px) with a max-width constraint of 430px centered on larger screens, ensuring consistent mobile-like experience across devices.

**UI Component System**: shadcn/ui with Radix UI primitives
- **Rationale**: shadcn/ui provides accessible, customizable components that can be directly modified in the codebase rather than imported from node_modules. Radix UI primitives ensure accessibility compliance.
- **Styling**: Tailwind CSS with custom color scheme matching Nubank's brand (primary purple: #820AD1)
- **Design System**: Uses HSL color variables for theming flexibility, with custom border radius values and elevation effects

**State Management**: TanStack Query (React Query)
- **Rationale**: Handles server state management, caching, and data fetching with minimal boilerplate. Configured with infinite stale time and no automatic refetching to reduce unnecessary API calls.
- **Client-Side Routing**: Wouter for lightweight routing without the overhead of React Router

### Backend Architecture

**Server Framework**: Express.js with TypeScript
- **Rationale**: Express provides a minimal, unopinionated framework suitable for serving a React SPA and simple REST endpoints.
- **Request Logging**: Custom middleware logs all API requests with timing information for debugging and monitoring.

**Data Storage**: In-memory storage using Map and array structures
- **Current Implementation**: `MemStorage` class implements the `IStorage` interface with hardcoded mock data for products, promotions, cashback brands, and account information.
- **Design Pattern**: Storage abstraction through interface allows easy swapping to database-backed implementation later.
- **Mock Data**: Includes Brazilian Portuguese text, realistic pricing, and Unsplash images for products.

**API Design**: RESTful endpoints
- `/api/products` - Product listings for shopping page
- `/api/promotions` - Promotional offers with discount information
- `/api/cashback-brands` - Cashback partner brands
- `/api/categories` - Shopping categories
- `/api/account` - User account balance and information

### Build and Deployment

**Build Process**: Custom esbuild configuration for server, Vite for client
- **Server Bundling**: esbuild bundles server code with selective dependency bundling to reduce syscalls and improve cold start times. Specific dependencies are bundled while others remain external.
- **Client Build**: Vite handles React compilation, CSS processing, and asset optimization.
- **Output Structure**: Client builds to `dist/public`, server builds to `dist/index.cjs`

**Development Environment**: 
- Hot module replacement via Vite for frontend
- tsx for TypeScript execution without compilation step during development
- Replit-specific plugins for development banner and runtime error overlay

### Design System Implementation

**Brand Fidelity**: Exact recreation of Nubank's visual identity
- Purple gradient header backgrounds (darker to lighter)
- Signature purple color (#820AD1) for primary actions and branding
- Portuguese language UI text matching original app
- Rounded corners, subtle shadows, and specific spacing matching reference screenshots

**Typography**: System font stack prioritizing platform-native fonts
- Hierarchy uses Tailwind text size utilities (text-3xl for balance, text-lg for headers, text-base for body)
- Light gray text for metadata and secondary information

**Component Patterns**:
- White cards with rounded corners and shadow for content sections
- Purple circular buttons with semi-transparent backgrounds for navigation
- Icon-based navigation with SVG graphics
- Profile indicator with notification badge

## External Dependencies

### Core Framework Dependencies
- **React 18**: UI framework with hooks and concurrent features
- **Express**: Web server framework
- **Vite**: Build tool and development server with HMR

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **Radix UI**: Accessible component primitives (accordion, dialog, dropdown, etc.)
- **shadcn/ui**: Component library configuration and patterns
- **class-variance-authority**: Variant-based component styling
- **Lucide React**: Icon library for UI elements

### Data Management
- **TanStack Query**: Server state management and data fetching
- **Wouter**: Lightweight client-side routing
- **Drizzle ORM**: Database toolkit (configured but not actively used with in-memory storage)
- **Zod**: Schema validation for type safety

### Database Configuration
- **Drizzle Kit**: Database migration tool configured for PostgreSQL
- **PostgreSQL Dialect**: Configured but not connected (ready for future database integration)
- **Schema Location**: `shared/schema.ts` defines data models

### Development Tools
- **TypeScript**: Static typing for JavaScript
- **PostCSS**: CSS processing with Autoprefixer
- **Replit Plugins**: Development banner, cartographer, and runtime error modal for Replit environment

### Build Tools
- **esbuild**: Fast JavaScript bundler for server code
- **tsx**: TypeScript execution engine for development

### Date and Utilities
- **date-fns**: Date manipulation and formatting utilities
- **nanoid**: Unique ID generation
- **clsx/twMerge**: Conditional className utilities