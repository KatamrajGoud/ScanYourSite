# SiteCrackr

## Overview

SiteCrackr is a modern web application that provides AI-driven website analysis and reporting. Users can enter any website URL to receive comprehensive reports on bugs, performance issues, accessibility problems, and SEO concerns. The application runs automated audits using Lighthouse and broken link checking, then leverages DeepSeek AI to provide actionable fix recommendations in plain English with code examples.

Key features include real-time scan progress tracking, detailed issue categorization with severity levels, AI-generated explanations and solutions, and historical scan tracking. The application is designed to be zero-cost and requires no login for basic functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: TailwindCSS with shadcn/ui component library for consistent UI design
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives wrapped with custom styling for accessibility and consistency

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for scan management and results retrieval
- **Background Processing**: Asynchronous website scanning with status tracking
- **Error Handling**: Centralized error middleware with structured error responses

### Data Layer
- **Database**: PostgreSQL via Neon (serverless PostgreSQL) 
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Schema Design**: 
  - Users table for optional authentication
  - Scans table for tracking scan status, scores, and metadata
  - Issues table for storing individual problems found during scans
- **Connection Management**: Connection pooling with @neondatabase/serverless

### Core Services
- **Website Scanner Service**: 
  - Lighthouse integration for performance, accessibility, and SEO audits
  - Broken link detection using automated crawling
  - Chrome automation via chrome-launcher for headless testing
- **AI Analysis Service**:
  - DeepSeek AI integration for intelligent issue analysis
  - Structured prompt engineering for consistent output format
  - Fallback to mock analysis when AI service unavailable

### Real-time Features
- **Scan Progress Tracking**: Polling-based updates every 2 seconds during active scans
- **Status Management**: Multi-stage scan workflow (pending → running → completed/failed)
- **Live Updates**: React Query's refetch interval for real-time scan status

### Development Tooling
- **Hot Reloading**: Vite development server with HMR support
- **Database Migrations**: Drizzle Kit for schema management and migrations
- **Type Safety**: Full TypeScript coverage across frontend, backend, and shared schemas
- **Code Quality**: Path aliases for clean imports and consistent code organization

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database for data persistence
- **AI Service**: DeepSeek AI API for intelligent issue analysis and recommendations

### Website Analysis Tools  
- **Google Lighthouse**: Automated website auditing for performance, accessibility, SEO, and best practices
- **Chrome Browser**: Headless Chrome automation for running audits and tests
- **Broken Link Checker**: Website crawling for identifying dead links and resources

### UI/UX Libraries
- **Radix UI**: Unstyled, accessible UI primitives for consistent user interface
- **TailwindCSS**: Utility-first CSS framework for responsive design
- **Lucide Icons**: Icon library for consistent iconography
- **Font Awesome**: Additional icon set for specialized UI elements

### Development & Build Tools
- **Vite**: Fast build tool and development server with TypeScript support
- **React Query**: Server state management with caching and background updates
- **Wouter**: Lightweight routing solution for single-page application navigation