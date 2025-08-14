# SiteCrackr

## Overview

SiteCrackr is a comprehensive AI-powered website audit tool that performs deep website analysis using multiple testing methodologies. Users can enter any website URL to receive detailed bug reports with AI-generated fix recommendations. The application combines Lighthouse audits, Puppeteer/Playwright testing, broken link checking, accessibility scanning, and performance monitoring into a unified analysis platform.

Key features include:
- **Comprehensive Testing**: Headless browser testing with Puppeteer and Playwright for UI/functionality validation
- **AI Bug Reporting**: DeepSeek AI generates detailed bug reports with prioritized fixes and business impact analysis  
- **Real-time Monitoring**: Live scan progress tracking with multi-stage analysis workflow
- **Performance Analysis**: Web Vitals monitoring (FCP, LCP, CLS, TTFB, FID) with detailed recommendations
- **Accessibility Auditing**: WCAG compliance checking with axe-core integration
- **Error Detection**: JavaScript errors, 404 pages, server errors, and network failures
- **Zero-cost Operation**: No login required for basic functionality with unlimited scans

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
- **Comprehensive Scanner Service**: 
  - Multi-layered website analysis combining multiple testing tools
  - Lighthouse integration for performance, accessibility, SEO, and best practices audits
  - Puppeteer automation for JavaScript error detection and Web Vitals measurement
  - Playwright integration for enhanced accessibility testing with axe-core
  - Smart broken link detection with detailed error categorization
  - Functionality testing (forms, links, mobile responsiveness, HTTPS validation)
- **Enhanced AI Analysis Service**:
  - DeepSeek AI integration with comprehensive bug report generation
  - Executive summaries with business impact assessment
  - Risk analysis and critical path identification  
  - Prioritized fix recommendations with time estimates
  - Root cause analysis linking related issues
  - Structured prompt engineering for detailed technical guidance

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