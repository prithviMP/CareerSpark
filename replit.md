# LinkedIn Growth AI Platform

## Overview

LinkedIn Growth AI is a full-stack web application that empowers professionals to create authentic LinkedIn content using AI-powered persona analysis. The platform analyzes successful LinkedIn creators' writing styles and generates content that matches their unique voice, tone, and engagement patterns. Users can create multiple AI personas, generate content variations, schedule posts, and track analytics - all within a clean, productivity-focused interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & UI Library**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server for fast HMR and optimized builds
- **Wouter** for lightweight client-side routing (replacing heavier alternatives like React Router)
- **TanStack Query (React Query)** for server state management, caching, and data synchronization

**Design System**
- **shadcn/ui** components built on Radix UI primitives for accessible, unstyled components
- **Tailwind CSS** for utility-first styling with custom design tokens
- **CSS Variables** for theming (light/dark mode support)
- Design inspired by Linear and Notion — white sidebar, LinkedIn blue (#0077b5 / 215 95% 50%) accent
- Polished B2B SaaS visual identity: white cards, subtle borders, skeleton loaders, icon-enhanced empty states
- Page header shows current page title + global "Quick Create" button
- Sidebar footer shows user avatar and account info

**State Management Strategy**
- Server state: TanStack Query with optimistic updates
- UI state: React hooks (useState, useContext)
- Theme state: Context API with localStorage persistence
- No global state management library needed (keeping it simple)

**Key UI Patterns**
- Sidebar navigation with collapsible sections
- Multi-step wizard flows for persona creation
- Card-based layouts for content display
- Toast notifications for user feedback
- Dialog/modal overlays for focused interactions

### Backend Architecture

**Runtime & Framework**
- **Node.js** with Express.js for the API server
- **TypeScript** throughout for type safety across frontend and backend
- **tsx** for development-time TypeScript execution

**API Design**
- RESTful API endpoints following resource-based conventions
- JSON request/response format
- Error handling middleware for consistent error responses
- Request logging middleware for observability

**Core Modules**
- **Authentication**: User session management with LinkedIn OAuth 2.0 integration
- **Personas Module**: CRUD operations for AI writing personas
- **Content Module**: Post generation and management
- **Scheduling Module**: Automated post scheduling with background job processor
- **Analytics Module**: Engagement metrics tracking
- **LinkedIn Integration**: OAuth flow, token management, and Posts API integration

**AI Integration - Mastra Framework**
- **Mastra Core** as the AI orchestration layer
- **Agent-based architecture** with specialized agents:
  - `PersonaAnalyzerAgent`: Analyzes LinkedIn posts to extract writing style characteristics
  - `ContentGeneratorAgent`: Generates content matching persona styles
  - `QuickGeneratorAgent`: Multi-persona content generation from single ideas
- **Tool system** for modular AI capabilities:
  - `styleAnalyzerTool`: Extracts tone, structure, vocabulary patterns
  - `contentValidatorTool`: Validates posts against LinkedIn best practices
- **AI Provider Waterfall**: Multi-provider fallback chain for maximum uptime
  - Primary: **Groq** (GROQ_API_KEY) — Llama 3.3 70B at 500+ tok/s, free, no CC
  - Secondary: **Cerebras** (CEREBRAS_API_KEY) — 14,400 req/day free
  - Tertiary: Gemini 2.0 Flash (GEMINI_API_KEY) if available
  - Fallback: OpenRouter (OPENROUTER_API_KEY) — gpt-oss-20b and Llama free models
  - All providers use raw `openai` SDK with custom `baseURL` (OpenAI-compatible)
- Prompt engineering for authentic voice replication

### Data Storage

**Database**
- **PostgreSQL** via Neon serverless for production scalability
- **Drizzle ORM** for type-safe database queries and migrations
- WebSocket support via `ws` package for Neon's serverless architecture

**Schema Design**
- `users`: Authentication, user profiles, and LinkedIn OAuth credentials (linkedinId, access/refresh tokens, token expiry)
- `personas`: AI persona definitions with writing style JSON
- `posts`: Generated content with status tracking (draft/scheduled/published/failed), variations, and LinkedIn post IDs
- `analytics`: Engagement metrics per post (views, likes, comments, shares, engagement rate)
- `resumes`: Base resume per user (parsedData JSON, selectedTemplate, originalText)
- `tailored_resumes`: AI-tailored versions per job description (linked to base resume)

**Data Patterns**
- JSONB columns for flexible, schema-less data (writing styles, post variations)
- Foreign key relationships with cascade deletes
- Timestamp tracking for all entities
- Status enums for workflow states (draft → scheduled → published)

### External Dependencies

**AI Services**
- **OpenRouter API**: Gateway for accessing multiple AI models with single API key
  - Currently using: `mistralai/mistral-small-3.1-24b-instruct:free` (free tier)
  - Supports 110+ models from various providers (OpenAI, Anthropic, Google, Meta, DeepSeek, Mistral, etc.)
  - Free tier: 50 requests/day, 20 requests/minute
  - Mistral Small 3.1: 24B parameters, 96K context, verified tool calling support
- **Mastra AI Framework**: Agent orchestration and tool management

**Database & Storage**
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle Kit**: Database migrations and schema management

**Authentication & LinkedIn Integration**
- **LinkedIn OAuth 2.0**: Full OAuth flow with OpenID Connect
- **Security**: Cryptographically secure state validation (crypto.randomBytes), server-side state storage with 10-minute TTL
- **Token Management**: Automatic token refresh with 60-day expiry, stale token cleanup
- **Publishing API**: LinkedIn Posts API v2 integration for immediate and scheduled publishing
- **Scopes**: openid, profile, email, w_member_social (post creation permissions)

**UI Component Libraries**
- **Radix UI**: 20+ primitive components (Dialog, Dropdown, Tabs, etc.)
- **Lucide React**: Icon library
- **cmdk**: Command palette component
- **react-day-picker**: Calendar/date picker
- **recharts**: Data visualization for analytics

**Development Tools**
- **Replit-specific plugins**: Runtime error overlay, cartographer, dev banner
- **PostCSS & Autoprefixer**: CSS processing
- **esbuild**: Production bundling for server code

**Deployment Targets**
- Frontend: Designed for Vercel/Netlify deployment
- Backend: Configured for Railway or AWS ECS
- Database: Neon serverless PostgreSQL

## Recent Changes (April 2026)

### AI Resume Builder (April 9, 2026)
- **New Feature**: Added a full Resume Builder accessible via the sidebar ("Resume Builder" link)
- **3-Step Workflow**: Upload → Template → Edit & Export
  - Step 1: Upload PDF (via multer + pdf-parse) or paste raw text; AI (GPT-4o) parses into structured JSON
  - Step 2: Visual template picker with 3 professionally designed templates (Classic, Modern, Minimal)
  - Step 3: Split-panel editor — left side structured section editor, right side live HTML preview
- **AI Chat/Tailoring Panel**: Collapsible AI assistant — paste a job description or free-text instruction; GPT-4o rewrites only the relevant sections (experience bullets, summary, skills)
- **Diff Indicator**: Modified bullets highlighted in yellow with a "modified" badge; per-bullet revert control to restore originals
- **Export**: PDF export (jsPDF) and DOCX export (docx package) — both apply template typography and spacing
- **Database**: `resumes` and `tailored_resumes` tables added to schema and migrated
- **Backend Endpoints**: POST /api/resume/parse-text, POST /api/resume/upload, GET /api/resume, PUT /api/resume, POST /api/resume/tailor, GET /api/resume/tailored, GET /api/resume/export/pdf, GET /api/resume/export/docx
- **Templates**: Defined in `shared/resume-templates.ts` with fonts, colors, heading styles, and spacing used by both browser preview CSS and PDF/DOCX export
- **Packages**: multer, pdf-parse, jspdf, docx, @types/multer, @types/pdf-parse

## Recent Changes (October 2025)

### OpenRouter Integration (October 23, 2025)
- **Free AI Model Access**: Using OpenRouter for cost-effective AI generation with multiple free models
- **Implementation**: Using `createOpenAI` from `@ai-sdk/openai` with custom baseURL to OpenRouter
- **Current Model**: `mistralai/mistral-small-3.1-24b-instruct:free` - verified tool calling support
- **Why Mistral Small 3.1**:
  - Explicitly supports function calling, JSON outputs, and tool use
  - 24B parameters, 96K token context window
  - Released March 2025 with stable tool calling API
  - Most reliable free model for Mastra agents (DeepSeek/Gemini had rate limiting)
- **Benefits**: 
  - Zero API costs with free tier (50 requests/day)
  - Access to 110+ models through single API
  - Easy model switching without code changes
  - Verified compatibility with Mastra tool system
- **Technical Details**:
  - All three agents updated: PersonaAnalyzer, ContentGenerator, QuickGenerator
  - Avoided dependency conflicts by using existing AI SDK packages
  - Maintained backward compatibility with existing tool integrations
- **Model History**: Gemini API → OpenRouter Gemini 2.0 → DeepSeek (rate limited) → Gemini 2.0 Flash (rate limited) → Mistral Small 3.1 (stable)

### Dashboard Dynamic Data (October 23, 2025)
- **Real-time Stats**: Dashboard now displays actual data from backend APIs
- **Dynamic Metrics**: Total posts, personas, scheduled posts, and engagement calculations
- **Upcoming Posts**: Shows real scheduled posts sorted by schedule time
- **Loading States**: Proper loading indicators while fetching data
- **API Integration**: Connected to `/api/posts`, `/api/personas`, and `/api/analytics` endpoints

### Daily Content Ideas Recommendation System (October 23, 2025)
- **AI-Powered Idea Generation**: Automatically generates 7-10 personalized content ideas daily
- **Smart Categorization**: Ideas organized into 3 categories:
  - `trending`: Current events, timely topics, viral discussions on LinkedIn
  - `best_practice`: How-to guides, frameworks, actionable tips, lessons learned
  - `persona_based`: Ideas tailored to specific personas leveraging their unique voice
- **Database Layer**: New `content_ideas` table with category, target persona, reasoning, and usage tracking
- **Mastra AI Agent**: Created `ideasGeneratorAgent` using Mistral Small 3.1 to generate contextual ideas based on:
  - User's existing personas and writing styles
  - Past posting history (avoids repetition)
  - LinkedIn best practices (engagement patterns, trending strategies)
- **Backend APIs**:
  - GET /api/ideas - Fetch current content ideas
  - POST /api/ideas/generate - Generate new ideas manually
  - POST /api/ideas/refresh - Force refresh ideas
  - POST /api/ideas/:id/use - Mark idea as used
- **Daily Auto-Refresh Scheduler**:
  - Checks every hour if 24+ hours have passed since last refresh
  - Automatically generates fresh ideas at midnight
  - Immediate generation on server startup
  - Cleans up old ideas older than 24 hours
- **Enhanced Quick Idea Generator UI**:
  - Ideas grid display with category badges (color-coded)
  - Quick action buttons per idea: Generate Post, Copy, Mark as Used
  - Refresh and Generate More buttons with loading states
  - Seamless integration with existing post generation flow
- **Category Alignment**: Fixed critical schema mismatch to ensure agent, storage, API, and UI all use consistent category values
- **Testing**: End-to-end tests verify ideas display, category badges, quick actions, refresh functionality, and integration with post generation

### LinkedIn Preview Component (Completed)
- **Authentic LinkedIn UI**: Created LinkedIn-style preview component showing posts exactly as they appear on LinkedIn
- **Profile Integration**: Displays real LinkedIn profile info (name, headline, picture) from OAuth
- **Interactive Preview**: Toggle between text view and LinkedIn preview in both ContentGenerator and PostCard
- **Preview Locations**: Available in content generation flow and post management (drafts/scheduled/published)
- **Design Fidelity**: Matches LinkedIn's post card design with engagement buttons, profile layout, and typography

### Quick Idea Generator (Completed)
- **Multi-Persona Generation**: Generate posts for a single idea across ALL user personas simultaneously
- **Mastra AI Integration**: New QuickGenerator agent using GPT-4o-mini for style-adaptive content
- **Workflow**: One idea input → N posts (one per persona), each matching that persona's unique voice
- **API Endpoint**: `/api/generate-quick` orchestrates multi-persona generation via Mastra
- **UI Features**: 
  - Single input field for post idea
  - Generates posts using all ready personas
  - LinkedIn preview for each generated post
  - Copy to clipboard and save as draft per post
  - Shows persona name for each variation
- **Use Case**: Quickly see how the same message sounds in different voices/styles

### LinkedIn OAuth Integration (Completed)
- **OAuth Flow**: Implemented secure LinkedIn OAuth 2.0 with OpenID Connect
- **State Validation**: Server-side state storage using crypto.randomBytes (cryptographically secure)
- **Token Management**: Automatic refresh with 60-day expiry, proper error handling and cleanup
- **Connection UI**: LinkedInConnect component with status checking and reconnect functionality
- **Security**: CSRF protection via state verification, stale token cleanup on refresh failures

### Post Scheduling System (Completed)
- **Background Scheduler**: In-memory job processor checking every minute for due posts
- **Token Refresh**: Automatic token refresh in scheduler before publishing
- **Smart Publishing**: Validates LinkedIn connection, refreshes expired tokens, handles failures gracefully
- **Schedule API**: Enhanced publish endpoint to accept optional scheduledFor parameter
- **UI Components**: Date/time picker with recommended posting times (7am, 9am, 12pm, 5pm)
- **Status Management**: Posts flow through draft → scheduled → published/failed states

### Architecture Notes
- Currently using simplified "demo_user" approach for MVP
- In production, will implement full multi-user authentication and per-user token storage
- In-memory scheduler suitable for MVP; production would use Bull/Agenda with Redis
- LinkedIn API doesn't support native scheduling; scheduler calls API at scheduled time

### Security Improvements
- OAuth state uses crypto.randomBytes(32) instead of Math.random()
- Server-side state verification with 10-minute TTL and single-use consumption
- Stale token cleanup on refresh failures
- Proper error handling throughout OAuth and publishing flows

### Warm Path Agent
- The Warm Path flow accepts only contacts the user pastes or enters, then plans ethical discovery angles, prioritizes supplied contacts, and drafts grounded notes.
- CareerSpark never scrapes for people, sends LinkedIn invites/messages, or uses browser automation. Users review, edit, copy, open profiles, and send manually.
- Daily caps are guidance (15 by default) to encourage thoughtful outreach and reduce LinkedIn account-restriction risk.
