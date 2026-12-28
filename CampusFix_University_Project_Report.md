# CampusFix: An AI-Assisted University Campus Problem Resolution & Volunteer Operations System

---

**A Final Year / Capstone Project Report**  
Submitted in partial fulfillment of the requirements for the award of the degree in  
**[Department Name, e.g., Department of Computer Science & Engineering]**

---

| Project Metadata | Details |
| :--- | :--- |
| **Project Title** | **CampusFix** — AI-Assisted University Campus Problem Resolution & Volunteer Operations System |
| **Submitted By** | `[Student Name]` |
| **Student ID** | `[Student ID]` |
| **Department** | `[Department]` |
| **University** | `[University Name]` |
| **Course Title & Code** | `[Course Title & Code]` |
| **Supervised By** | `[Supervisor Name]` |
| **Submission Date** | `[Submission Date]` |

---

## Declaration

I hereby declare that the project report entitled **"CampusFix: An AI-Assisted University Campus Problem Resolution & Volunteer Operations System"** submitted to **[University Name]** is an authentic record of original software engineering work carried out by me under the supervision of **[Supervisor Name]**. The system design, source code, database schema, API specifications, and documentation presented in this report reflect the actual implemented codebase and have not been submitted elsewhere for the award of any other degree or diploma.

**Signature:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
**Name:** `[Student Name]`  
**Student ID:** `[Student ID]`  
**Date:** `[Submission Date]`

---

## Acknowledgement

I express my sincere gratitude to **[Supervisor Name]** for continuous technical guidance, architectural feedback, and encouragement throughout the development of **CampusFix**. I am also thankful to the faculty and technical staff of **[Department]**, **[University Name]**, whose real-world campus facility maintenance workflows inspired the design of this platform, and to my peers who assisted in evaluating usability, role-based access scenarios, and mobile responsiveness.

---

## Abstract

University campuses depend on reliable electrical, IT, HVAC, plumbing, multimedia, and sanitation infrastructure to sustain academic operations, yet many institutions still manage maintenance requests through fragmented paper registers, phone calls, or informal messaging channels. These ad-hoc workflows cause lost reports, unclear accountability, delayed repairs, and zero engagement from the student body. **CampusFix** addresses these operational bottlenecks through a full-stack web platform built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **TanStack Query**, **Express.js 5**, **Prisma ORM 7**, and **PostgreSQL**, complemented by **Cloudinary** cloud media storage and **Google Gemini Vision (`gemini-3.5-flash-lite`)**.

The platform establishes an auditable, role-based ticket lifecycle (`OPEN`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`, `REOPENED`) backed by atomic Prisma database transactions (`TicketHistory`) and before/after photographic evidence. To accelerate intake, a global floating **AI Conversational Ticket Assistant** inspects uploaded facility photos and multilingual chat messages (English, Bengali, or Banglish), merges saved user profile location defaults (`building` and `floor`), validates extracted structured fields server-side, and renders a human-in-the-loop review card before submission. Furthermore, CampusFix introduces a fraud-resistant **Student Volunteer & Certificate Engine** that awards standardized priority-weighted credit hours (`0.5h` to `3.0h`) exclusively on reporter-verified `CLOSED` tickets toward Bronze (`10h`), Silver (`25h`), and Gold (`50h`) LinkedIn-ready credentials verifiable via public QR codes at `/verify/[certificateCode]`. Static TypeScript checks (`npx tsc --noEmit`), production Next.js compilation, and modular serverless bundle testing confirm clean type safety and deployability across Vercel and local environments.

---

## Table of Contents

- [Declaration](#declaration)
- [Acknowledgement](#acknowledgement)
- [Abstract](#abstract)
- [Chapter 1: Introduction](#chapter-1-introduction)
  - [1.1 Background & Motivation](#11-background--motivation)
  - [1.2 Problem Statement](#12-problem-statement)
  - [1.3 Project Objectives](#13-project-objectives)
  - [1.4 Scope of the System](#14-scope-of-the-system)
- [Chapter 2: System Analysis & Requirements Engineering](#chapter-2-system-analysis--requirements-engineering)
  - [2.1 User Roles & RBAC Matrix](#21-user-roles--rbac-matrix)
  - [2.2 Functional Requirements (FR)](#22-functional-requirements-fr)
  - [2.3 Non-Functional Requirements (NFR)](#23-non-functional-requirements-nfr)
- [Chapter 3: System Architecture & Technology Stack](#chapter-3-system-architecture--technology-stack)
  - [3.1 High-Level System Architecture](#31-high-level-system-architecture)
  - [3.2 Backend Modular Architecture (`Route -> Middleware -> Controller -> Service`)](#32-backend-modular-architecture-route---middleware---controller---service)
  - [3.3 Frontend Architecture (SSR + CSR Hybrid)](#33-frontend-architecture-ssr--csr-hybrid)
  - [3.4 Technology Stack Justification Table](#34-technology-stack-justification-table)
- [Chapter 4: Database Design](#chapter-4-database-design)
  - [4.1 Entity-Relationship Diagram (ERD)](#41-entity-relationship-diagram-erd)
  - [4.2 Schema Breakdown & Indexing Strategy](#42-schema-breakdown--indexing-strategy)
- [Chapter 5: Core System Workflows & Key Engineering Solutions](#chapter-5-core-system-workflows--key-engineering-solutions)
  - [5.1 End-to-End Ticket Lifecycle & State Machine](#51-end-to-end-ticket-lifecycle--state-machine)
  - [5.2 Volunteer Application & Fraud-Proof Certificate Engine](#52-volunteer-application--fraud-proof-certificate-engine)
  - [5.3 AI Conversational Photo-to-Ticket & Auto-Triage Workflow](#53-ai-conversational-photo-to-ticket--auto-triage-workflow)
  - [5.4 Cloud Media Upload Pipeline](#54-cloud-media-upload-pipeline)
- [Chapter 6: Complete REST API Documentation](#chapter-6-complete-rest-api-documentation)
  - [6.1 Authentication & User Profile Endpoints (`/api/v1/auth`, `/api/v1/users`)](#61-authentication--user-profile-endpoints-apiv1auth-apiv1users)
  - [6.2 Ticket Lifecycle & Public Tracking Endpoints (`/api/v1/tickets`)](#62-ticket-lifecycle--public-tracking-endpoints-apiv1tickets)
  - [6.3 Ticket Comments Endpoints (`/api/v1/tickets/:ticketId/comments`)](#63-ticket-comments-endpoints-apiv1ticketsticketidcomments)
  - [6.4 Admin Governance & Analytics Endpoints (`/api/v1/admin`)](#64-admin-governance--analytics-endpoints-apiv1admin)
  - [6.5 Cloud Upload & AI Intake Endpoints (`/api/v1/upload`, `/api/v1/ai`)](#65-cloud-upload--ai-intake-endpoints-apiv1upload-apiv1ai)
  - [6.6 Volunteer & Certificate Registry Endpoints (`/api/v1/volunteers`, `/api/v1/certificates`)](#66-volunteer--certificate-registry-endpoints-apiv1volunteers-apiv1certificates)
  - [6.7 Representative JSON Request & Response Payloads](#67-representative-json-request--response-payloads)
- [Chapter 7: UI/UX Design & Visual Walkthrough](#chapter-7-uiux-design--visual-walkthrough)
  - [7.1 Visual Design System & Typography](#71-visual-design-system--typography)
  - [7.2 Core Screen & Feature Walkthrough](#72-core-screen--feature-walkthrough)
- [Chapter 8: Security, Data Integrity & Engineering Best Practices](#chapter-8-security-data-integrity--engineering-best-practices)
- [Chapter 9: Testing & Verification](#chapter-9-testing--verification)
  - [9.1 Testing Strategy & Build Checks](#91-testing-strategy--build-checks)
  - [9.2 Test Case Matrix](#92-test-case-matrix)
- [Chapter 10: Limitations, Future Enhancements & Conclusion](#chapter-10-limitations-future-enhancements--conclusion)
  - [10.1 Current Limitations](#101-current-limitations)
  - [10.2 Future Roadmap](#102-future-roadmap)
  - [10.3 Conclusion](#103-conclusion)
- [References](#references)

---

## Chapter 1: Introduction

### 1.1 Background & Motivation

Smooth university operations rely heavily on well-maintained lecture halls, laboratories, IT networks, multimedia equipment, plumbing, HVAC systems, and clean common spaces. In many campuses, students and faculty report broken fans, faulty projectors, Wi-Fi outages, or water leaks using physical complaint books, scattered emails, or verbal escalation to departmental clerks. Without a centralized digital workflow, issues frequently go unrecorded, duplicate reports pile up, and reporters receive no visibility into repair progress.

At the same time, motivated university students represent an underutilized operational asset. Involving students as **Campus Support Volunteers** accelerates issue resolution while cultivating civic responsibility—provided their contributions are objectively measured, protected against gaming, and recognized through verifiable credentials suitable for academic portfolios, CVs, and LinkedIn profiles. **CampusFix** was engineered to unify modern issue tracking, multimodal AI intake, and verified volunteer credentialing in one cohesive web platform.

### 1.2 Problem Statement

Traditional university campus maintenance processes suffer from five core structural deficiencies:

1. **High-Friction Problem Reporting:** Long manual forms discourage students and teachers from reporting problems on the spot—especially when they must repeatedly enter building, floor, category, and severity metadata.
2. **Lack of Transparency & Accountability:** Reporters cannot track whether a ticket is queued, actively worked on, or forgotten, while administrators lack real-time visibility into category trends and building-level hotspots.
3. **Unverified Repair Closures:** Maintenance tasks are often marked completed internally without photographic proof or confirmation from the original reporter, leading to recurring unresolved defects.
4. **Informal Communication Gaps:** Clarifying room numbers or hardware symptoms relies on out-of-band phone calls rather than an auditable, ticket-scoped comment thread.
5. **Unstructured Volunteer Recognition:** Existing campus volunteer programs typically rely on self-reported or elapsed wall-clock hours, making credentials difficult to audit and easy to inflate.

### 1.3 Project Objectives

The primary objectives achieved by **CampusFix** are:

- **Centralized Multi-Role Issue Tracking:** Deliver a structured ticket pipeline covering eight campus categories (`ELECTRICAL`, `IT_SUPPORT`, `PLUMBING`, `CLEANING`, `FURNITURE`, `MULTIMEDIA`, `HVAC`, `OTHER`) and four priority tiers (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), indexed with unique tracking codes (`NUB-1001`, `NUB-1002`, etc.).
- **Strict Role-Based Access Control (RBAC):** Enforce clear privilege boundaries across `Public Visitor`, `USER`, `STAFF`, and `ADMIN` actors across both Express REST routes and Next.js App Router views.
- **Reporter-Verified Quality Loop & Audit Trail:** Require maintenance staff to supply resolution notes (and optional proof photos) before a ticket transitions to `RESOLVED`, empowering the reporter to either verify and rate (`CLOSED`) or reject and reopen (`REOPENED`), with every status change recorded atomically in `TicketHistory`.
- **AI-Assisted Photo-to-Ticket Intake:** Integrate a conversational vision assistant (`@google/genai` with `gemini-3.5-flash-lite`) capable of analyzing facility photos and chat messages in English, Bengali, or Banglish, prefilling saved user profile location defaults (`building` and `floor`), and outputting validated structured ticket drafts.
- **Standardized Volunteer Certification & QR Verification:** Provide a student-to-staff volunteer application pipeline paired with deterministic credit-hour accounting (`0.5h`–`3.0h` per closed ticket), tiered certificates (`BRONZE`, `SILVER`, `GOLD`), high-resolution PNG/PDF export, LinkedIn deep linking, and a public cryptographic-code verification registry (`/verify/[certificateCode]`).

### 1.4 Scope of the System

| Boundary | Covered in CampusFix | Explicitly Outside Current Scope |
| :--- | :--- | :--- |
| **Issue Reporting & AI Intake** | Web form (`ReportProblemModal`) and global floating AI chat assistant (`FloatingAiWidget`) supporting drag-and-drop/paste photo analysis, profile location auto-fill, and inline draft editing. | Native iOS/Android mobile apps or offline-first local storage queues. |
| **Workflow & Audit Trail** | Ticket creation, admin assignment with priority override, staff workbench transitions, reporter verification/reopening, rating/feedback, and `TicketHistory` logs. | Automated SLA breach escalation cron jobs or external email/SMS dispatch gateways. |
| **Communication** | Ticket-scoped comment threads (`POST`/`GET /api/v1/tickets/:ticketId/comments`) with optional Cloudinary attachment URLs and polling refresh. | Persistent bi-directional WebSocket servers or push notifications. |
| **Volunteer & Certificates** | Volunteer application submission, admin approval (`USER -> STAFF`), credit hour aggregation on `CLOSED` tickets, tier claims, 3x PNG/A4 PDF export, LinkedIn links, and public QR verification. | Integration with university registrar/ERP transcript systems or payroll/stipend accounting. |
| **Analytics & User Governance** | Public impact metrics (`/api/v1/tickets/public/stats`), public ticket tracker (`/track`), and admin analytics + user role/activation management (`/api/v1/admin/*`). | Automated hardware IoT sensor telemetry or predictive maintenance ML pipelines. |

---

## Chapter 2: System Analysis & Requirements Engineering

### 2.1 User Roles & RBAC Matrix

Access control in CampusFix is enforced on the backend via the `middleware(...roles)` guard (`Backend/src/app/middleware/middleware.ts`), resource-level ownership assertions (`assertTicketAccess`), and service-level identity checks, complemented by Next.js SSR route gating (`DashboardRouteGate.tsx` and `AuthGuestGate.tsx`).

| Capability / Operation | Public Visitor | `USER` (Student / Teacher) | `STAFF` (Volunteer / Maintenance) | `ADMIN` |
| :--- | :---: | :---: | :---: | :---: |
| View Landing Page, Impact Metrics & Public Ticket Feed | Yes | Yes | Yes | Yes |
| Track Any Ticket by `#NUB-XXXX` Code (`/track`) | Yes | Yes | Yes | Yes |
| Verify Certificate Authenticity (`/verify/[certificateCode]`) | Yes | Yes | Yes | Yes |
| Interact with AI Widget Public Concierge (Local FAQ, Zero AI Cost) | Yes | N/A | N/A | N/A |
| Sign Up, Sign In, Sign Out & Manage Own Profile (`building`/`floor`) | Yes (Auth) | Yes | Yes | Yes |
| Submit New Issue Ticket (`POST /api/v1/tickets`) | No | Yes | No (`403`) | Yes |
| Use AI Conversational Photo-to-Ticket Endpoint (`POST /api/v1/ai/ticket-assistant`) | No | Yes | Yes | Yes |
| Upload Facility / Proof Photos (`POST /api/v1/upload`) | No | Yes | Yes | Yes |
| List & Inspect Tickets (`GET /api/v1/tickets`, `/:id`) | No | Own Reported | Assigned Queue | All Tickets |
| Comment on Accessible Non-Closed Tickets | No | Own Reported | Assigned Only | All Non-Closed |
| Update Ticket Status (`ASSIGNED -> IN_PROGRESS -> RESOLVED`) | No | No | Assigned Only | No |
| Verify Resolution (`APPROVE -> CLOSED` with Rating, or `REJECT -> REOPENED`) | No | Own `RESOLVED` Only | No | No |
| Apply to Become Campus Support Volunteer (`POST /api/v1/volunteers/apply`) | No | Yes | No | No |
| View Own Latest Volunteer Application Status | No | Yes | Yes | No |
| View Certificate Progress (`GET /api/v1/certificates/my-progress`) | No | No | Yes | Yes |
| Claim Unlocked Certificate (`BRONZE` / `SILVER` / `GOLD`) | No | No | Yes | No |
| Assign Tickets to Staff & Override Priority (`PATCH /api/v1/tickets/:id/assign`) | No | No | No | Yes |
| Review Volunteer Applications (`APPROVE` promotes user to `STAFF`) | No | No | No | Yes |
| Manage Users, Roles, Active Status & System Analytics (`/api/v1/admin/*`) | No | No | No | Yes (Except Self) |

### 2.2 Functional Requirements (FR)

- **FR-01 — Authentication & Profile Management:** Users register with email, password (minimum 8 characters), and optional university metadata (`universityId`, `phone`, `department`, `designation`, `building`, `floor`). Authentication supports Better Auth email/password sessions alongside signed HTTP-only `accessToken` JWT cookies (`7-day` expiry) and Bearer token headers. Users can update profile details, avatar photos, and default campus `building` and `floor` via `PATCH /api/v1/users/me`.
- **FR-02 — Ticket Creation & Lifecycle Control:** Authorized users (`USER`, `ADMIN`) create tickets with title, description, category, priority, building, floor, room number, and up to 5 attachment URLs. Each ticket receives an auto-incremented `NUB-1001+` code and priority-mapped `creditHours`. Admins assign tickets to active `STAFF` members and may override priority (automatically recalculating `creditHours`). Assigned staff progress tickets from `ASSIGNED` to `IN_PROGRESS` and `RESOLVED` (mandatory `resolutionNote`, optional `resolutionProofUrls`). Reporters verify `RESOLVED` tickets by approving (`CLOSED`, optional `1`–`5` rating and feedback) or rejecting (`REOPENED`, mandatory `rejectionReason`).
- **FR-03 — Comments & Audit Trail:** Reporters, assigned staff, and admins can post and read chronological comments on a ticket (`POST`/`GET /api/v1/tickets/:ticketId/comments`). Commenting is blocked once a ticket reaches `CLOSED`. Every ticket creation, assignment, status change, and verification appends an immutable `TicketHistory` entry inside the same database transaction.
- **FR-04 — Volunteer Application Workflow:** Users with role `USER` submit volunteer applications (`department`, `skills`, `motivation`, optional `idCardUrl`). Duplicate `PENDING` applications are rejected. Admins filter paginated applications by status and approve or reject them; `APPROVE` atomically updates the application and upgrades the user's `role` to `STAFF`, updates `department` if provided, and sets `designation` to `"Campus Support Volunteer"`.
- **FR-05 — Certificate Milestone & Public Verification Engine:** Staff view real-time progress aggregated solely from `CLOSED` assigned tickets across `BRONZE` (`10` hours), `SILVER` (`25` hours), and `GOLD` (`50` hours). Upon meeting thresholds, staff claim each tier once, generating a unique `CERT-CF-{YEAR}-{1001+N}` record exported as 3x PNG, landscape A4 PDF, LinkedIn credential deep link, and scannable QR code pointing to `/verify/[certificateCode]`.
- **FR-06 — Admin Analytics & Governance:** Admins search and filter users by role, department, active flag, or text query, view live active workload counts (`assignedTickets`), toggle user role/active status (self-modification forbidden), and inspect system-wide status, category, and priority distributions plus recent tickets.
- **FR-07 — AI Conversational Photo-to-Ticket Assistant:** Authenticated users send text, optional image (`<= 5MB`), conversation `history`, and `currentDraft` via `multipart/form-data`. The assistant extracts and merges `title`, `description`, `category`, `priority`, `building`, `floor`, and `roomNumber`, honoring saved profile `building` and `floor` defaults unless overridden, and displays an editable `TicketReadyCard` once all 7 fields are valid. Unauthenticated visitors interact with zero-cost local concierge quick actions.
- **FR-08 — Cloud Media Upload:** Authenticated users upload 1–5 JPEG, PNG, or WebP images (`<= 5MB` each) via Multer memory storage directly to Cloudinary (`campusfix` folder), receiving secure HTTPS URLs.

### 2.3 Non-Functional Requirements (NFR)

- **Security:** HTTP-only `accessToken` cookies, CORS origin allowlisting (`isAllowedOrigin`) paired with `credentials: true`, Better Auth dynamic `trustedOrigins`, Zod schema validation on payloads/parameters, strict `safeUserSelect` projections (preventing credential leakage), and RBAC + resource ownership enforcement.
- **Data Integrity:** Multi-step state mutations (`createTicket`, `assignTicket`, `updateTicketStatus`, `verifyTicket`, `reviewApplication`, `claimCertificate`) execute inside `prisma.$transaction`, enforcing atomic consistency between primary records, audit logs, and role promotions.
- **Performance & Scalability:** Next.js 16 Cache Components + Partial Prerendering (`cacheComponents: true`), TanStack Query request deduplication & targeted cache invalidation, PostgreSQL composite indexing, and `globalThis` PrismaClient reuse for serverless cold/warm invocations.
- **Reliability & Fault Tolerance:** Exponential-backoff retry (`900ms`, `1800ms`) and automatic fallback model invocation (`gemini-3.8-flash`) for transient `429`/`5xx` Gemini API errors; server-side fallback normalization (`OTHER` category, `MEDIUM` priority) when AI JSON omits enums.
- **Usability & Accessibility:** Mobile-first responsive layouts, skeleton loading states, live inline validation feedback, keyboard accessibility, reduced-motion CSS overrides (`prefers-reduced-motion`), and drag-and-drop / clipboard paste (`Ctrl+V`) photo support in the AI widget.

---

## Chapter 3: System Architecture & Technology Stack

### 3.1 High-Level System Architecture

CampusFix follows a decoupled client-server architecture bridged by a **First-Party Same-Origin Next.js API Proxy** (`frontend/app/api/v1/[...path]/route.ts`). Routing browser requests through `/api/v1/...` eliminates third-party cookie blocking across `.vercel.app` deployments and ensures HTTP-only authentication cookies bind directly to the frontend domain so Next.js Server Components (`auth.server.ts`) can read `cookies()` during SSR navigation.

```mermaid
flowchart LR
    U["Browser Client (Next.js App Router + React 19 + TanStack Query)"] -->|Same-Origin HTTPS /api/v1/*| P["Next.js API Proxy Route (app/api/v1/[...path]/route.ts)"]
    U -->|SSR Page Navigation + First-Party Cookie| SSR["Next.js Server Components (DashboardRouteGate & AuthGuestGate)"]
    P -->|Server-to-Server REST + Adapted Set-Cookie| E["Express.js 5 API Server (Backend/src/app/app.ts)"]
    SSR -->|GET /api/v1/users/me| E
    E --> M["Auth, RBAC, Multer & Zod Middlewares"]
    M --> S["Modular Domain Services"]
    S -->|Prisma ORM 7 + @prisma/adapter-pg| DB[("PostgreSQL Database")]
    S -->|Upload Stream Buffer| CL["Cloudinary Media CDN"]
    S -->|Multimodal Vision JSON| AI["Google Gemini API (gemini-3.5-flash-lite)"]
```

### 3.2 Backend Modular Architecture (`Route -> Middleware -> Controller -> Service`)

The backend (`d:\PROJECTS\CampusFix\Backend\src`) organizes domain features into self-contained folders under `src/app/modules/` (`User`, `Ticket`, `Comment`, `Admin`, `Upload`, `Volunteer`, `Certificate`, `Ai`, and `Router`):

1. **Routing Layer (`*.route.ts` & `Router/index.route.ts`):** Maps HTTP endpoints under `/api/v1/*`, attaching role guards (`middleware(Role.USER, ...)`), file upload parsers (`uploadImagesMiddleware` / `uploadSingleImageMiddleware`), and Zod validators (`validateRequest`, `validateParams`).
2. **Middleware & Error Layer (`middleware.ts`, `validateRequest.ts`, `cashAsync.ts`, `AppError.ts`):** `resolveAuthenticatedUser` validates either the `Authorization: Bearer` header, the `accessToken` JWT cookie, or the Better Auth session cookie. `cashAsync` wraps async route handlers to catch thrown `AppError` or unexpected exceptions and emit structured JSON (`{ success: false, status: "error", message }`), supplemented by a global Express JSON error middleware in `app.ts`.
3. **Controller Layer (`*.controller.ts`):** Extracts validated body, query parameters, path parameters, uploaded files, and `req.user`, invokes the corresponding service method, and returns standardized responses via `sendResponse` (`{ success, message, data, meta? }`).
4. **Service Layer (`*.service.ts`):** Encapsulates business logic, Prisma queries, `QueryBuilder` dynamic filtering/pagination, `$transaction` state mutations, Cloudinary streaming, and Gemini Vision orchestration with zero direct coupling to Express `req`/`res`.

### 3.3 Frontend Architecture (SSR + CSR Hybrid)

The frontend (`d:\PROJECTS\CampusFix\frontend`) blends Next.js 16 App Router Server Components with interactive Client Components:

- **Server-Side Session Protection (`services/auth.server.ts`, `DashboardRouteGate.tsx`, `AuthGuestGate.tsx`):** Protected routes (`/dashboard`, `/dashboard/tickets`, `/dashboard/tickets/new`, `/dashboard/assigned-queue`, `/dashboard/chat`) forward incoming browser cookies via `getServerSession()` (`cache: "no-store"`) inside `<Suspense>` boundaries (required by `cacheComponents: true`), redirecting unauthenticated users to `/login` before client hydration. Conversely, `/login` and `/register` redirect already-authenticated users to `/dashboard`.
- **Service & Hook Separation (`services/*.client.ts`, `hooks/*.ts`):** All client HTTP requests pass through `lib/api.ts` (`apiRequest` and `resolveApiUrl`), cleanly wrapped in typed domain services (`auth.client.ts`, `ticket.client.ts`, `volunteer.client.ts`, `certificate.client.ts`, `admin.client.ts`, `upload.client.ts`, `ai.client.ts`) and consumed exclusively through TanStack Query hooks (`useAuth.ts`, `useTickets.ts`, `useVolunteer.ts`, `useCertificates.ts`, `useAdmin.ts`, `useAiAssistant.ts`) with automatic cross-query invalidation and `sonner` toast feedback.
- **Root Layout & Global AI Shell (`app/layout.tsx`):** Wraps pages in `QueryProvider` and mounts `<FloatingAiWidget />` inside `<Suspense fallback={null}>`, auto-hiding on `/login`, `/register`, and `/verify/*`.

### 3.4 Technology Stack Justification Table

| Layer | Technology (Exact Repo Version) | Engineering Justification |
| :--- | :--- | :--- |
| **Frontend Framework** | `next` (`16.4.6`), `react` (`19.3.0`) | App Router provides server-side session checks (`getServerSession`), nested route layouts, Cache Components + Partial Prerendering, and built-in API route proxying (`/api/v1/[...path]`). |
| **Language & Validation** | `typescript` (`^5` FE / `^7.0.2` BE), `zod` (`^4.6.7`) | End-to-end static type safety plus runtime Zod validation shared conceptually across backend request guards and frontend React form schemas. |
| **Styling & Design System** | `tailwindcss` (`4.3.3`), `lucide-react` (`^1.83.0`), `lottie-react` (`^3.1.2`), `sonner` (`^2.0.8`) | Rapid utility-first styling with CSS `@theme` design tokens, lightweight crisp vector icons, smooth vector auth animations, and non-blocking toast notifications. |
| **Server State & Caching** | `@tanstack/react-query` (`^5.108.4`) | Deduplicates session/ticket queries across Navbar, Dashboard, and AI Widget while automating optimistic UI refreshes via targeted `invalidateQueries`. |
| **Certificate Export & QR** | `qrcode.react` (`^4.2.0`), `html-to-image` (`^1.11.13`), `jspdf` (`^4.2.1`) | Generates crisp inline verification SVGs, 3x high-DPI PNG exports for LinkedIn sharing, and exact `1120x792` landscape PDF certificates strictly client-side. |
| **Backend Runtime & API** | `express` (`^5.3.0`), `tsup` (`^9.0.0`), `tsx` (`^4.23.15`) | Lightweight, predictable REST middleware routing; Express 5 natively handles async routing, while `tsup` compiles a self-contained single-file ESM serverless bundle (`api/index.js`) for Vercel. |
| **Database & ORM** | `PostgreSQL`, `prisma` (`^7.10.1`), `@prisma/adapter-pg` (`^7.10.1`), `pg` (`^8.23.1`) | Relational ACID guarantees (`$transaction`), composite indexing, generated TypeScript client (`src/generated/prisma`), and pooled Postgres driver adapter compatible with serverless environments. |
| **Authentication** | `better-auth` (`^1.7.28`), `cookie-parser` (`^1.4.7`) | Combines database-backed `Session` / `Account` management and crypto JWT signing (`signJWT`/`verifyJWT`) with HTTP-only cross-site cookie support. |
| **Cloud Media & File Intake** | `multer` (`^2.5.0`), `cloudinary` (`^2.11.0`) | Memory-buffered upload parsing enforces strict 5MB / MIME-type checks before streaming buffers directly to Cloudinary without touching ephemeral serverless disks. |
| **AI Vision Engine** | `@google/genai` (`^3.7.0`) | Multimodal `gemini-3.5-flash-lite` (with `gemini-3.8-flash` fallback) accepts inline base64 image buffers alongside structured JSON prompts to power Photo-to-Ticket extraction. |

---

## Chapter 4: Database Design

### 4.1 Entity-Relationship Diagram (ERD)

The following ERD is derived directly from `d:\PROJECTS\CampusFix\Backend\prisma\schema.prisma` (`postgresql` datasource):

```mermaid
erDiagram
    User {
        string id PK
        string name
        string email UK
        boolean emailVerified
        string image
        string universityId UK
        string phone
        string department
        string designation
        string building
        string floor
        Role role
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Session {
        string id PK
        string token UK
        datetime expiresAt
        string ipAddress
        string userAgent
        string userId FK
    }

    Account {
        string id PK
        string accountId
        string providerId
        string userId FK
        string password
    }

    Verification {
        string id PK
        string identifier
        string value
        datetime expiresAt
    }

    Ticket {
        string id PK
        string ticketCode UK
        string title
        string description
        TicketCategory category
        Priority priority
        TicketStatus status
        float creditHours
        string building
        string floor
        string roomNumber
        string reporterId FK
        string assignedStaffId FK
        int rating
        datetime createdAt
    }

    Comment {
        string id PK
        string ticketId FK
        string authorId FK
        string message
        string attachmentUrl
        datetime createdAt
    }

    TicketHistory {
        string id PK
        string ticketId FK
        string changedById FK
        TicketStatus oldStatus
        TicketStatus newStatus
        string note
        datetime createdAt
    }

    StaffApplication {
        string id PK
        string userId FK
        string department
        string skills
        string motivation
        string idCardUrl
        ApplicationStatus status
        string adminNote
        string reviewedById FK
        datetime createdAt
    }

    Certificate {
        string id PK
        string certificateCode UK
        string userId FK
        CertificateTier tier
        float totalHours
        int ticketsResolved
        datetime issuedAt
    }

    User ||--o{ Session : "has"
    User ||--o{ Account : "owns"
    User ||--o{ Ticket : "reports (ReportedTickets)"
    User ||--o{ Ticket : "assigned (AssignedTickets)"
    User ||--o{ Comment : "authors"
    User ||--o{ TicketHistory : "records"
    User ||--o{ StaffApplication : "submits (Applicant)"
    User ||--o{ StaffApplication : "reviews (Reviewer)"
    User ||--o{ Certificate : "earns"
    Ticket ||--o{ Comment : "contains"
    Ticket ||--o{ TicketHistory : "logs"
```

### 4.2 Schema Breakdown & Indexing Strategy

| Table (`@@map`) | Purpose & Key Columns | Indexes, Constraints & Referential Actions |
| :--- | :--- | :--- |
| **`User` (`user`)** | Stores students, teachers, maintenance staff/volunteers, and admins, including default campus location (`building`, `floor`) and `role` (`USER`, `STAFF`, `ADMIN`). | `@unique([email])`, `@unique universityId`, composite `@@index([role, department])` for fast staff dispatch filtering. |
| **`Session` (`session`)** | Better Auth persistent session tokens, expiry timestamps, IP address, and User-Agent metadata. | `@unique([token])`, `@@index([userId])`, `onDelete: Cascade` to revoke sessions automatically if a user is deleted. |
| **`Account` (`account`)** | Stores Better Auth provider credentials and hashed passwords linked to `User`. | `@@index([userId])`, `onDelete: Cascade`. |
| **`Verification` (`verification`)** | Stores short-lived email/account verification tokens for Better Auth. | `@@index([identifier])`. |
| **`Ticket` (`ticket`)** | Core maintenance entity containing `ticketCode`, issue metadata, `creditHours` (`Float`, default `1.0`), location (`building`, `floor`, `roomNumber`), media arrays (`attachmentUrls`, `resolutionProofUrls`), `rating`, and SLA timestamps (`assignedAt`, `resolvedAt`, `closedAt`). | `@unique ticketCode`; indexes on `[status, priority]`, `[category]`, `[reporterId]`, `[assignedStaffId]`, `[createdAt(sort: Desc)]`. `reporter` uses `onDelete: Restrict` (preserving audit history), while `assignedStaff` uses `onDelete: SetNull`. |
| **`Comment` (`comment`)** | Chronological discussion messages attached to tickets with optional `attachmentUrl`. | Composite `@@index([ticketId, createdAt])`; `onDelete: Cascade` from both `Ticket` and `User`. |
| **`TicketHistory` (`ticket_history`)** | Immutable state-transition log recording `oldStatus`, `newStatus`, `changedById`, and `note`. | Composite `@@index([ticketId, createdAt])` for chronological timeline reconstruction; `onDelete: Cascade`. |
| **`StaffApplication` (`staff_application`)** | Volunteer intake records storing `department`, `skills`, `motivation`, optional `idCardUrl`, `status` (`PENDING`, `APPROVED`, `REJECTED`), `adminNote`, and `reviewedById`. | Indexes on `[status]` and `[userId]`; applicant `onDelete: Cascade`, reviewer `onDelete: SetNull`. |
| **`Certificate` (`certificate`)** | Issued milestone credentials storing `certificateCode`, `tier` (`BRONZE`, `SILVER`, `GOLD`), `totalHours`, `ticketsResolved`, and `issuedAt`. | `@unique certificateCode`, composite **`@@unique([userId, tier])`** (preventing duplicate claims per tier at the database level), `@@index([userId])`, `onDelete: Cascade`. |

---

## Chapter 5: Core System Workflows & Key Engineering Solutions

### 5.1 End-to-End Ticket Lifecycle & State Machine

Every maintenance issue follows a strictly guarded state machine enforced inside `TicketServices` (`Backend/src/app/modules/Ticket/ticket.service.ts`). Invalid transitions (for example, marking an unassigned `OPEN` ticket as `RESOLVED` or letting non-reporters close tickets) are rejected with `400 Bad Request` or `403 Forbidden`. All state transitions execute within `prisma.$transaction`, guaranteeing that ticket updates and `TicketHistory` audit records succeed or fail atomically.

```mermaid
stateDiagram-v2
    [*] --> OPEN : User or Admin creates ticket (NUB-1001+, creditHours by priority)
    OPEN --> ASSIGNED : Admin assigns active STAFF + optional priority override
    ASSIGNED --> IN_PROGRESS : Assigned STAFF starts repair work
    IN_PROGRESS --> RESOLVED : Assigned STAFF submits resolutionNote + proof URLs
    RESOLVED --> CLOSED : Reporter APPROVES (optional rating 1-5 + feedback)
    RESOLVED --> REOPENED : Reporter REJECTS (mandatory rejectionReason)
    REOPENED --> ASSIGNED : Admin reassigns STAFF
    ASSIGNED --> ASSIGNED : Admin updates assignee or priority
    CLOSED --> [*]
```

### 5.2 Volunteer Application & Fraud-Proof Certificate Engine

A naive volunteer tracking system that measures wall-clock duration between `assignedAt` and `resolvedAt` invites manipulation (such as leaving an easy ticket open for days to inflate hours). CampusFix solves this through two architectural guarantees implemented in `ticket.service.ts`, `volunteer.service.ts`, and `certificate.service.ts`:

1. **Standardized Priority-Weighted Credit Hours:** On ticket creation (and whenever an Admin updates `priority` during `assignTicket`), `getCreditHoursByPriority` deterministically assigns fixed effort weights:
   - `LOW`: **0.5 hours**
   - `MEDIUM`: **1.0 hour**
   - `HIGH`: **2.0 hours**
   - `CRITICAL`: **3.0 hours**
2. **Reporter-Verified Closure Rule:** `getVerifiedCreditStats` (`certificate.service.ts`) executes `prisma.ticket.aggregate` filtering strictly on **`assignedStaffId === userId` AND `status === TicketStatus.CLOSED`**. Unresolved, in-progress, or unverified `RESOLVED` tickets contribute **0.0 hours** until the student/teacher who reported the problem verifies and closes the ticket.

#### Volunteer Promotion & Milestone Claim Pipeline
- **Application & Atomic Promotion:** Students apply via `POST /api/v1/volunteers/apply`; `volunteer.service.ts` blocks duplicate `PENDING` applications (`400`). When an `ADMIN` approves via `PATCH /api/v1/volunteers/applications/:id/review`, `prisma.$transaction` updates the application and elevates the applicant (`role: Role.STAFF`, `designation: "Campus Support Volunteer"`, updated `department`).
- **Tier Thresholds & Claiming:** Tiers require `BRONZE` (**10h**), `SILVER` (**25h**), and `GOLD` (**50h**). Claiming via `POST /api/v1/certificates/claim` recalculates verified `CLOSED` hours server-side, reports exact `hoursRemaining` if short, enforces `@@unique([userId, tier])`, and generates sequential codes (`CERT-CF-{YEAR}-{1001+N}`).
- **LinkedIn-Ready Presentation & Public Verification:** `PremiumCertificate.tsx` renders a fixed `1120px x 792px` responsive A4-landscape design featuring `Cinzel` and `Great Vibes` typography, scalloped metallic seal SVG, verified metrics (`totalHours`, `ticketsResolved`, `issuedAt`), and a live `QRCodeSVG` linking to `/verify/[certificateCode]`. `CertificateActions.tsx` exports 3x high-resolution PNG (`html-to-image`), landscape A4 PDF (`jsPDF`), clipboard verify links, and pre-filled LinkedIn `CERTIFICATION_NAME` profile URLs.

### 5.3 AI Conversational Photo-to-Ticket & Auto-Triage Workflow

To reduce ticket submission from multi-field form entry to a 10-second conversational experience, CampusFix integrates `@google/genai` (`gemini-3.5-flash-lite`) via `AiServices.ticketAssistant` and `FloatingAiWidget`:

```mermaid
sequenceDiagram
    actor U as Authenticated User
    participant UI as FloatingAiWidget and AiChatWindow
    participant PX as Next.js Proxy Route
    participant AIS as Express AiServices and Multer
    participant DB as PostgreSQL Database
    participant GM as Gemini Vision API
    participant CL as Cloudinary and Ticket API

    U->>UI: Drop or paste photo + type message or room number
    UI->>PX: POST multipart form-data (image, message, history, currentDraft)
    PX->>AIS: Forward request + first-party cookie
    AIS->>DB: Query user default building & floor
    AIS->>AIS: Merge currentDraft + profile defaults into LOCATION_FIELDS_STILL_NEEDED
    AIS->>GM: Send prompt + base64 inlineData (responseMimeType application/json)
    alt Transient 429 or 503 error
        AIS->>GM: Exponential backoff retry (900ms, 1800ms) + gemini-3.8-flash fallback
    end
    GM-->>AIS: JSON reply, isValidCampusIssue, draft
    AIS->>AIS: Validate enums (TicketCategory, Priority), compute missingFields & isReadyToSubmit
    AIS-->>PX: JSON structured assistant response
    PX-->>UI: Update 4-step telemetry bar & chat thread
    alt isReadyToSubmit is true
        UI->>U: Slide in TicketReadyCard (Edit or Submit)
        U->>UI: Click Submit Campus Ticket
        UI->>CL: POST /api/v1/upload (attach images) -> attachmentUrls
        UI->>CL: POST /api/v1/tickets -> Created NUB-XXXX ticket
    end
```

Key engineering safeguards in this pipeline include:
- **Zero-Quota Public Protection:** Unauthenticated visitors see Mode A (`AiChatWindow.tsx`), a local FAQ concierge with zero calls to `/api/v1/ai/ticket-assistant` and direct `/login` CTAs.
- **Profile Location Pre-fill with Chat Override:** Saved `building` and `floor` fields in `User` populate `effectiveDraft` and `USER_PROFILE_LOCATION_DEFAULTS`, allowing users to type only the `roomNumber` in chat while still overriding building/floor conversationally or via the inline `Quick Set` drawer.
- **Server-Side AI Safety Verification:** The backend never trusts AI flags blindly—it validates `draft.category` against Prisma `TicketCategory` (default `OTHER`), `draft.priority` against `Priority` (default `MEDIUM`), recomputes `missingFields` over all seven required fields in TypeScript, and enforces off-topic image rejection (`isValidCampusIssue === false`).

### 5.4 Cloud Media Upload Pipeline

File uploads (`POST /api/v1/upload` and `POST /api/v1/ai/ticket-assistant`) pass through `upload.middleware.ts`:
- Uses `multer.memoryStorage()` so files remain strictly in memory buffers (essential for stateless Vercel Serverless execution where local filesystem writes are non-persistent).
- Rejects non-image MIME types outside `image/jpeg`, `image/png`, and `image/webp` and caps uploads at `5 MB` per file and `5` files (`MAX_FILES = 5`) via `uploadImagesMiddleware` / `uploadSingleImageMiddleware`, converting `MulterError` instances cleanly into `400 AppError` responses.
- `UploadServices.uploadImages` validates Cloudinary credentials and streams buffers concurrently via `cloudinary.uploader.upload_stream` into the `"campusfix"` folder, returning HTTPS `secure_url` strings stored on `Ticket.attachmentUrls`, `Ticket.resolutionProofUrls`, `Comment.attachmentUrl`, `User.image`, and `StaffApplication.idCardUrl`.

---

## Chapter 6: Complete REST API Documentation

All backend endpoints are mounted under **`/api/v1`** (`Backend/src/app/app.ts` and `Router/index.route.ts`) and return standardized JSON envelopes: `{ success: boolean, message: string, data: T, meta?: PaginationMeta }`.

### 6.1 Authentication & User Profile Endpoints (`/api/v1/auth`, `/api/v1/users`)

| Method | Endpoint | Allowed Roles | Request Payload / Params | Expected Response |
| :--- | :--- | :--- | :--- | :--- |
| `ALL` | `/api/v1/auth/*splat` | Public | Better Auth protocol requests (`toNodeHandler(auth)`) | Better Auth JSON / session cookies |
| `POST` | `/api/v1/users/signup` | Public | `{ name, email, password (min 8), universityId?, phone?, department?, designation?, building?, floor? }` | `201 Created`: `{ user, token, accessToken }` + `Set-Cookie` |
| `POST` | `/api/v1/users/signin` | Public | `{ email, password }` | `200 OK`: `{ user, token, accessToken }` + `Set-Cookie` (`403` if deactivated) |
| `POST` | `/api/v1/users/signout` | Public | Authenticated cookies | `200 OK`: clears `accessToken` & Better Auth session cookies |
| `GET` | `/api/v1/users/me` | Authenticated | Session cookie / `Bearer` JWT | `200 OK`: `{ user }` (`safeUserSelect` without sensitive fields) |
| `PATCH` | `/api/v1/users/me` | `USER`, `STAFF`, `ADMIN` | `{ name?, universityId?, phone?, department?, designation?, building?, floor?, image? }` (min 1 field) | `200 OK`: `{ user }` (`409` if duplicate `universityId`) |

### 6.2 Ticket Lifecycle & Public Tracking Endpoints (`/api/v1/tickets`)

| Method | Endpoint | Allowed Roles | Request Payload / Params | Expected Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/tickets` | `USER`, `ADMIN` | `{ title, description, category, priority?, building, floor, roomNumber, attachmentUrls? }` | `201 Created`: created ticket with `NUB-1001+` `ticketCode` and `creditHours` |
| `GET` | `/api/v1/tickets/public` | Public | Query: `status?`, `priority?`, `category?`, `building?`, `search?`, `page?`, `limit?`, `sortBy?`, `sortOrder?` | `200 OK`: paginated public tickets (`publicTicketUserSelect`) + `meta` |
| `GET` | `/api/v1/tickets/public/stats` | Public | None | `200 OK`: `{ totalTickets, resolvedCount, activeCount, openCount, resolutionRate, averageRating, ratedCount, avgResolutionHours, buildingStats, categoryStats }` |
| `GET` | `/api/v1/tickets/public/track/:ticketCode` | Public | Param: `ticketCode` (e.g., `NUB-1001` or `#NUB-1001`) | `200 OK`: public ticket details + chronological `history` (`404` if missing) |
| `GET` | `/api/v1/tickets` | `USER`, `STAFF`, `ADMIN` | Same `listTicketsQuerySchema` filters (`page` default `1`, `limit` default `10`) | `200 OK`: role-scoped tickets (reporter / assigned staff / all) + `meta` |
| `GET` | `/api/v1/tickets/:id` | `USER`, `STAFF`, `ADMIN` | Param: `id` | `200 OK`: ticket + `reporter`, `assignedStaff`, `history`, `comments` (`403` if unauthorized) |
| `PATCH` | `/api/v1/tickets/:id/assign` | `ADMIN` | `{ staffId, priority?, note? }` | `200 OK`: updated `ASSIGNED` ticket (recalculates `creditHours` if `priority` provided) |
| `PATCH` | `/api/v1/tickets/:id/status` | `STAFF` | `{ status: "IN_PROGRESS" or "RESOLVED", resolutionNote?, resolutionProofUrls? }` (`resolutionNote` required on `RESOLVED`) | `200 OK`: updated ticket + `TicketHistory` entry |
| `PATCH` | `/api/v1/tickets/:id/verify` | `USER` | `{ action: "APPROVE" or "REJECT", rating? (1-5), feedback?, rejectionReason? }` (`rejectionReason` required on `REJECT`) | `200 OK`: transitions `RESOLVED` ticket to `CLOSED` or `REOPENED` |

### 6.3 Ticket Comments Endpoints (`/api/v1/tickets/:ticketId/comments`)

| Method | Endpoint | Allowed Roles | Request Payload / Params | Expected Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/tickets/:ticketId/comments` | `USER`, `STAFF`, `ADMIN` (Ticket Access Only) | Param: `ticketId` (UUID); Body: `{ message, attachmentUrl? }` | `201 Created`: comment with `author` (`400` if ticket is `CLOSED`, `403` if no ticket access) |
| `GET` | `/api/v1/tickets/:ticketId/comments` | `USER`, `STAFF`, `ADMIN` (Ticket Access Only) | Param: `ticketId` (UUID) | `200 OK`: comments ordered ascending by `createdAt` |

### 6.4 Admin Governance & Analytics Endpoints (`/api/v1/admin`)

| Method | Endpoint | Allowed Roles | Request Payload / Params | Expected Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/users` | `ADMIN` | Query: `role?`, `department?`, `isActive?`, `search?`, `page?`, `limit?` | `200 OK`: users list with active `assignedTickets` workload count + `meta` |
| `PATCH` | `/api/v1/admin/users/:id/role` | `ADMIN` | Param: `id`; Body: `{ role?, isActive?, department?, designation? }` | `200 OK`: updated user (`400` if admin targets self) |
| `GET` | `/api/v1/admin/analytics` | `ADMIN` | None | `200 OK`: `{ totalTickets, statusCounts, categoryCounts, priorityCounts, recentTickets }` |

### 6.5 Cloud Upload & AI Intake Endpoints (`/api/v1/upload`, `/api/v1/ai`)

| Method | Endpoint | Allowed Roles | Request Payload / Params | Expected Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/upload` | `USER`, `STAFF`, `ADMIN` | `multipart/form-data`: `images` (1–5 files, JPEG/PNG/WebP, `<= 5MB` each) | `200 OK`: `{ urls: string[] }` Cloudinary HTTPS URLs |
| `POST` | `/api/v1/ai/ticket-assistant` | `USER`, `STAFF`, `ADMIN` | `multipart/form-data`: `image?`, `message?`, `history?` (JSON array), `currentDraft?` (JSON object); requires `image` or non-empty `message` | `200 OK`: `{ reply, isValidCampusIssue, draft, missingFields, isReadyToSubmit }` |

### 6.6 Volunteer & Certificate Registry Endpoints (`/api/v1/volunteers`, `/api/v1/certificates`)

| Method | Endpoint | Allowed Roles | Request Payload / Params | Expected Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/volunteers/apply` | `USER` | `{ department (min 2), skills (min 5), motivation (min 15), idCardUrl? }` | `201 Created`: `StaffApplication` (`PENDING`; `400` if `PENDING` already exists) |
| `GET` | `/api/v1/volunteers/my-application` | `USER`, `STAFF` | None | `200 OK`: latest `StaffApplication` (including `reviewedBy`) or `null` |
| `GET` | `/api/v1/volunteers/applications` | `ADMIN` | Query: `status?`, `page?`, `limit?` | `200 OK`: paginated applications ordered `createdAt: "desc"` + `meta` |
| `PATCH` | `/api/v1/volunteers/applications/:id/review` | `ADMIN` | Param: `id`; Body: `{ action: "APPROVE" or "REJECT", adminNote? }` | `200 OK`: updated application (on `APPROVE`, promotes user to `STAFF`) |
| `GET` | `/api/v1/certificates/my-progress` | `STAFF`, `ADMIN` | None | `200 OK`: `{ totalHours, ticketsResolved, tiers, certificates }` |
| `POST` | `/api/v1/certificates/claim` | `STAFF` | `{ tier: "BRONZE" / "SILVER" / "GOLD" }` | `201 Created`: issued `Certificate` (`400` if insufficient hours or already claimed) |
| `GET` | `/api/v1/certificates/verify/:certificateCode` | Public | Param: `certificateCode` (case-insensitive) | `200 OK`: verified certificate + recipient metadata (`404` if invalid) |

### 6.7 Representative JSON Request & Response Payloads

**1. Create Ticket (`POST /api/v1/tickets`)**
```json
// Request
{
  "title": "Projector displaying no HDMI signal in Lecture Room 304",
  "description": "The ceiling-mounted classroom projector powers on but fails to detect laptop input. Both VGA and HDMI wall ports were tested without signal.",
  "category": "MULTIMEDIA",
  "priority": "HIGH",
  "building": "Academic Building A",
  "floor": "3rd Floor",
  "roomNumber": "Room 304",
  "attachmentUrls": [
    "https://res.cloudinary.com/demo/image/upload/v1733500000/campusfix/projector.jpg"
  ]
}

// Response (201 Created)
{
  "success": true,
  "message": "Ticket created successfully",
  "data": {
    "id": "8e44c9b2-6f2a-4c91-a210-4f7c2a9b1031",
    "ticketCode": "NUB-1014",
    "status": "OPEN",
    "priority": "HIGH",
    "creditHours": 2.0,
    "building": "Academic Building A",
    "floor": "3rd Floor",
    "roomNumber": "Room 304"
  }
}
```

**2. AI Ticket Assistant (`POST /api/v1/ai/ticket-assistant`)**
```json
// Response (200 OK)
{
  "success": true,
  "message": "AI ticket assistant response generated successfully",
  "data": {
    "reply": "I detected a malfunctioning ceiling fan (saved under Academic Building A, 3rd Floor). Which room number is this in?",
    "isValidCampusIssue": true,
    "draft": {
      "title": "Malfunctioning ceiling fan in classroom",
      "description": "The ceiling fan has stopped rotating and requires electrical inspection. Maintenance check is recommended to restore classroom ventilation.",
      "category": "ELECTRICAL",
      "priority": "MEDIUM",
      "building": "Academic Building A",
      "floor": "3rd Floor",
      "roomNumber": ""
    },
    "missingFields": ["roomNumber"],
    "isReadyToSubmit": false
  }
}
```

**3. Public Certificate Verification (`GET /api/v1/certificates/verify/CERT-CF-2026-1001`)**
```json
// Response (200 OK)
{
  "success": true,
  "message": "Certificate verified successfully",
  "data": {
    "id": "f4c1a904-91a3-4a8e-9b1c-83d9e10f8211",
    "certificateCode": "CERT-CF-2026-1001",
    "tier": "BRONZE",
    "totalHours": 12.5,
    "ticketsResolved": 9,
    "issuedAt": "2026-12-04T15:30:00.000Z",
    "user": {
      "id": "usr_101",
      "name": "NUB MAFIKUL",
      "universityId": "2655",
      "department": "CSE",
      "designation": "Campus Support Volunteer",
      "image": null
    }
  }
}
```

---

## Chapter 7: UI/UX Design & Visual Walkthrough

### 7.1 Visual Design System & Typography

CampusFix implements a cohesive modern-academic visual language anchored in `d:\PROJECTS\CampusFix\frontend\app\globals.css` and `app/layout.tsx`:

- **Color Palette & Surface Depth:** Deep midnight ink (`#050816`, `--color-ink`) paired with crisp pearl/slate dashboard canvases (`#F3F4F6`, `#FFFFFF`), glassmorphic frosted panels (`backdrop-blur-xl`), and a signature indigo-to-cyan action gradient (`.btn-primary`: `#6366f1 -> #3b82f6 -> #06b6d4`).
- **Editorial Typography Stack:** Loaded via `next/font/google`: `Plus Jakarta Sans` (`--font-jakarta`) for clean UI legibility, paired exclusively on executive credentials (`PremiumCertificate.tsx`) with `Cinzel` (`--font-cert-serif`) for authoritative uppercase headings and `Great Vibes` (`--font-cert-script`) for calligraphic recipient names.
- **Interactive Motion & Responsive Layout:** Scroll-triggered reveal transitions (`ScrollReveal.tsx`), vector Lottie showcase animations (`LottiePlayer.tsx` for `/login` and `/register`), quantum orbital CSS keyframes for the floating AI launcher (`AiOrbLauncher.tsx`), and `prefers-reduced-motion` accessibility safeguards.

### 7.2 Core Screen & Feature Walkthrough

1. **Public Landing Page & Real-Time Operations Preview (`app/(commonLayout)/page.tsx`, `track/page.tsx`, `campus-impact/page.tsx`):** Showcases the hero call-to-action, live campus stats, recent ticket feed (`RecentReportsPreview.tsx`), 4-step workflow breakdown, and public `#NUB-XXXX` live milestone tracker (`/track`).

> `[INSERT SCREENSHOT 7.1: CampusFix Landing Page & Interactive Recent Reports Preview]`

2. **Split-Screen Glassmorphic Auth Pages (`app/login/page.tsx`, `app/register/page.tsx`, `AuthLayout.tsx`):** Features blurred campus photography, animated Lottie vector illustrations, inline Zod error messages, and server-side guest guards redirecting active sessions straight to `/dashboard`.

> `[INSERT SCREENSHOT 7.2: Split-Screen Login & Register Pages with Lottie Animations]`

3. **Student / Reporter Dashboard & Verification Loop (`UserDashboardView.tsx`, `ProfileView.tsx`, `TicketDetailModal.tsx`):** Displays KPI cards (`Total`, `Open/Reopened`, `In Progress`, `Resolved`), one-click volunteer application modal (`VolunteerApplyModal.tsx`), before/after repair photo comparison, interactive 1–5 star verification & reopen dialog, and profile settings including default `building` and `floor`.

> `[INSERT SCREENSHOT 7.3: Student/User Dashboard & Before/After Resolution Verification]`

4. **Staff Workbench, Assigned Queue & Certificate Milestones (`StaffDashboardView.tsx`, `StaffAssignedQueueView.tsx`, `StaffImpactCertificatesSection.tsx`):** Prioritizes active assignments (`CRITICAL` to `LOW`), provides quick resolution note templates, Cloudinary proof upload, live ticket chat (`LiveChatView.tsx`), and visual Bronze -> Silver -> Gold progress milestones.

> `[INSERT SCREENSHOT 7.4: Staff Workbench & Certificate Milestone Progress]`

5. **Admin Analytics, Dispatch & Volunteer Review (`AdminDashboardView.tsx`, `AdminAnalyticsSection.tsx`, `AdminUsersSection.tsx`, `AdminVolunteerApplicationsSection.tsx`):** Equips administrators with status/category/priority breakdowns, live staff workload counts, one-click ticket assignment with priority adjustment, user role/active status toggles, and a pending volunteer approval queue.

> `[INSERT SCREENSHOT 7.5: Admin Analytics Dashboard, Ticket Dispatch & Volunteer Approval Queue]`

6. **Executive LinkedIn-Ready Certificate & Public QR Registry (`PremiumCertificate.tsx`, `CertificateActions.tsx`, `app/verify/[certificateCode]/page.tsx`):** Renders a navy-and-gold framed certificate with 28 silver guilloché vector lines, scalloped tier rosette seal, verified credit hours, scannable `QRCodeSVG`, 3x PNG/PDF export, LinkedIn deep-link export, and public credential lookup.

> `[INSERT SCREENSHOT 7.6: Premium LinkedIn-Ready Certificate & Public QR Verification Page]`

7. **Global Floating AI Robot Console (`FloatingAiWidget.tsx`, `AiOrbLauncher.tsx`, `AiChatWindow.tsx`, `TicketReadyCard.tsx`):** Features a counter-rotating holographic orb launcher with blinking cyber-visor mascot, drag-and-drop & clipboard-paste image intake, 4-node connected progress stepper, profile location `Quick Set` drawer, and an obsidian-header `TicketReadyCard` with inline editing.

> `[INSERT SCREENSHOT 7.7: Global Floating AI Robot Photo-to-Ticket Chat & Ready-to-Submit Card]`

---

## Chapter 8: Security, Data Integrity & Engineering Best Practices

1. **First-Party Cookie Architecture & Cross-Origin Security:** Authentication issues signed `accessToken` JWT cookies (`httpOnly: true`, `SameSite=None; Secure` on cross-site HTTPS backends) alongside Better Auth session cookies. In `frontend/app/api/v1/[...path]/route.ts`, Next.js terminates browser requests on the same origin and rewrites upstream `Set-Cookie` attributes (`SameSite=Lax`, stripping upstream `Domain`) so cookies remain inaccessible to client JavaScript (`HttpOnly`) yet immediately readable by SSR `cookies()`.
2. **Defense-in-Depth CORS & Origin Validation:** `Backend/src/config/env.ts` (`isAllowedOrigin`) strictly normalizes trailing slashes and restricts `credentials: true` responses to configured `FRONTEND_URL`, `BETTER_AUTH_URL`, Vercel project/preview domains, and local development ports—synced dynamically with Better Auth's `trustedOrigins` callback.
3. **Layered RBAC & Ownership Isolation:** Coarse route role checks (`middleware(Role.USER, ...)`) are reinforced by resource-level guards (`assertTicketAccess` in `ticketAccess.ts` checking `reporterId === user.userId` or `assignedStaffId === user.userId`) and strict status-owner rules (only the assigned staff member can update repair status; only the original reporter can approve or reject resolution).
4. **Privilege-Escalation & Self-Lock Prevention:** `AdminServices.updateUserRole` prohibits administrators from modifying their own `role` or `isActive` status (`400 Bad Request`), and `UserServices.getMeService` / `resolveAuthenticatedUser` immediately block deactivated accounts (`isActive === false`).
5. **Sensitive Data Projection & Input Sanitization:** All database responses project user profiles strictly through `safeUserSelect` or `publicTicketUserSelect`, stripping password hashes and internal tokens. All bodies, queries, and URL parameters undergo Zod parsing (`validateRequest`, `validateParams`) before touching database services.
6. **Transactional Atomicity & AI Output Verification:** Critical multi-table updates run inside `prisma.$transaction`. In `AiServices.ticketAssistant`, model outputs undergo markdown fence stripping, strict enum verification against `TicketCategory` and `Priority`, and deterministic TypeScript calculation of `missingFields` and `isReadyToSubmit`.

---

## Chapter 9: Testing & Verification

### 9.1 Testing Strategy & Build Checks

Verification across CampusFix combined automated static checks, production bundle verification, serverless HTTP smoke tests, and role-based functional scenarios:

- **Static Type Safety:** Executed `npx tsc --noEmit` across both `d:\PROJECTS\CampusFix\Backend` and `d:\PROJECTS\CampusFix\frontend` following every architectural change—confirming zero TypeScript errors across Prisma generated types, Zod schemas, Express modules, and React 19 components.
- **Next.js 16 Production Compilation:** Executed `npm run build` (`next build` with Turbopack and `cacheComponents: true`) confirming clean static/partial prerendering across all 17 application pages (`/`, `/about`, `/campus-impact`, `/contact`, `/features`, `/track`, `/login`, `/register`, `/dashboard/*`, `/verify/[certificateCode]`) plus the dynamic `/api/v1/[...path]` proxy route.
- **Serverless Bundle & CORS Smoke Verification:** Executed `pnpm run build` (`prisma generate` + `tsup` ESM bundling into `Backend/api/index.js`) and validated `GET /` (`200 OK`) and `OPTIONS /api/v1/tickets/public` (`204 No Content`, `Access-Control-Allow-Credentials: true`) under simulated `NODE_ENV=production` execution without requiring `PORT`.
- **End-to-End Integration & UI Checks:** Verified `add_user_default_location` Prisma migration against PostgreSQL and validated core interactive flows during development (auth cookie routing, Gemini Vision extraction, profile location defaults, and certificate showcase UI). *(Note: No automated Jest, Vitest, or Playwright unit/E2E suite is currently configured in `package.json`.)*

### 9.2 Test Case Matrix

| ID | Module / Scenario | Actor / Input | Expected System Behavior | Verification Basis |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | User Registration & Sign-In | `POST /api/v1/users/signup` & `signin` with valid data | `201`/`200`; `accessToken` + Better Auth cookies set first-party via proxy; `/dashboard` opens cleanly. | Code inspection (`user.service.ts`, `route.ts`) & `next build` |
| **TC-02** | Deactivated Account Sign-In | Deactivated user signs in (`isActive: false`) | `403 Forbidden`: `"Your account has been deactivated"`; session deleted if issued. | Code inspection (`user.service.ts`, `middleware.ts`) |
| **TC-03** | Priority Credit-Hour Calculation | Create `CRITICAL` ticket (`POST /api/v1/tickets`) | `201 Created`; generates `NUB-1001+` code with `creditHours = 3.0` and `OPEN` `TicketHistory`. | Code inspection (`ticket.service.ts`) & `tsc --noEmit` |
| **TC-04** | Staff Ticket Creation Block | `STAFF` sends `POST /api/v1/tickets` | `403 Forbidden`: `"Forbidden: Insufficient permissions"`. | RBAC guard (`ticket.route.ts`: `middleware(Role.USER, Role.ADMIN)`) |
| **TC-05** | Unauthorized Comment Access | Unrelated `USER` posts comment on another user's ticket | `403 Forbidden` via `assertTicketAccess`. | Code inspection (`comment.service.ts`, `ticketAccess.ts`) |
| **TC-06** | Comment on Closed Ticket | Reporter comments on a `CLOSED` ticket | `400 Bad Request`: `"Cannot comment on a closed ticket"`. | Code inspection (`comment.service.ts`) |
| **TC-07** | Admin Self-Demotion Block | `ADMIN` calls `PATCH /api/v1/admin/users/:ownId/role` | `400 Bad Request`: `"You cannot modify your own role or active status"`. | Code inspection (`admin.service.ts`) |
| **TC-08** | Ticket Verification & Reopen Loop | Reporter calls `PATCH /:id/verify` (`REJECT` without reason, then with reason) | Without `rejectionReason` -> `400`; with reason -> `REOPENED` + `TicketHistory` entry. | Code inspection (`ticket.validation.ts`, `ticket.service.ts`) |
| **TC-09** | Duplicate Volunteer Application | `USER` with `PENDING` application calls `POST /volunteers/apply` | `400 Bad Request`: `"You already have a pending volunteer application"`. | Code inspection (`volunteer.service.ts`) |
| **TC-10** | Volunteer Approval Transaction | `ADMIN` calls `PATCH /volunteers/applications/:id/review` (`APPROVE`) | Application marked `APPROVED`; applicant promoted to `Role.STAFF` (`"Campus Support Volunteer"`). | Code inspection (`volunteer.service.ts`) |
| **TC-11** | Premature Certificate Claim | `STAFF` with `6.0` verified `CLOSED` hours claims `BRONZE` (`10h`) | `400 Bad Request`: `"You need 4 more verified credit hours to unlock the BRONZE certificate"`. | Code inspection (`certificate.service.ts`) |
| **TC-12** | Public Certificate Verification | Unauthenticated `GET /api/v1/certificates/verify/:code` | `200 OK` with recipient + verified metrics (`404` for unknown code). | Code inspection (`certificate.route.ts`, `certificate.service.ts`) |
| **TC-13** | Oversized / Invalid Upload | User selects `.txt` file or `> 5MB` image in Upload / AI Widget | Rejected client-side via `toast.error` and server-side (`400 AppError` in `upload.middleware.ts`). | Code inspection (`upload.middleware.ts`, `AiChatWindow.tsx`) |
| **TC-14** | AI Profile Location Defaults | User saves `building` & `floor` in Profile, uploads photo | Backend injects defaults into prompt; Gemini asks only for `roomNumber` unless overridden in chat. | Code inspection (`ai.service.ts`, `AiChatWindow.tsx`) & user-verified AI workflow |
| **TC-15** | AI Visitor Quota Protection & Off-Topic Guard | Logged-out visitor clicks FAQ chips / Auth user uploads selfie | Visitor incurs 0 backend AI calls; off-topic photo sets `isValidCampusIssue: false`, `isReadyToSubmit: false`. | Code inspection (`AiChatWindow.tsx`, `ai.service.ts`) |

---

## Chapter 10: Limitations, Future Enhancements & Conclusion

### 10.1 Current Limitations

1. **Polling vs. Real-Time Push Transport:** Ticket details and live chat (`TicketDetailModal`, `LiveChatView`) currently refresh via HTTP query invalidation and timed polling rather than persistent WebSockets, introducing slight latency between replies.
2. **Absence of Automated Test Suites:** While TypeScript compilation and Next.js production builds run cleanly, `Backend/package.json` and `frontend/package.json` do not yet include automated Jest/Vitest unit tests or Playwright end-to-end tests.
3. **No Out-of-Band Notification Channels:** Status updates, assignment alerts, and volunteer approvals appear within the web dashboard without automated email, SMS, or push notifications.
4. **Serverless Request Body Ceiling:** On Vercel serverless deployments, routing `multipart/form-data` uploads through serverless functions is constrained by Vercel's ~4.5 MB request body ceiling, requiring users to upload standard compressed photos or send multiple smaller requests.

### 10.2 Future Roadmap

- **WebSocket Real-Time Updates:** Introduce Socket.IO or Server-Sent Events (SSE) for instant multi-user ticket chat, live status updates, and real-time admin dispatch alerts.
- **Automated SLA Escalation & Notifications:** Add scheduled cron jobs to escalate overdue `CRITICAL` or `HIGH` tickets and send transactional notifications via Resend/Nodemailer and web push.
- **Direct-to-Cloudinary Signed Uploads:** Switch large photo uploads to signed Cloudinary client-direct uploads to bypass serverless body size caps while retaining server-side validation.
- **QR Room Signage Scanning & PWA:** Generate printable room QR stickers (`building` + `floor` + `roomNumber` deep links) and package the Next.js frontend as an installable Progressive Web App.
- **Automated CI Test Harness:** Integrate Vitest/Supertest API regression suites alongside Playwright RBAC end-to-end verification in GitHub Actions.

### 10.3 Conclusion

**CampusFix** demonstrates how modern full-stack web engineering, strict relational data modeling, and multimodal generative AI can transform fragmented university campus maintenance into an accountable, participatory operations ecosystem. Through clean modular separation (`Route -> Middleware -> Controller -> Service`), transactional Prisma audit trails, a same-origin cookie proxy bridging split Next.js/Express deployments, an interactive Vision AI intake assistant, and fraud-resistant priority-credit volunteer certificates with public QR verification, the platform delivers measurable value to students, maintenance personnel, and university administrators alike.

---

## References

1. **Next.js Documentation (App Router, Cache Components & Route Handlers):** https://nextjs.org/docs
2. **React 19 Official Documentation:** https://react.dev
3. **Express.js 5 API Reference:** https://expressjs.com
4. **Prisma ORM 7 & PostgreSQL Adapter Documentation:** https://www.prisma.io/docs
5. **PostgreSQL Official Documentation:** https://www.postgresql.org/docs/
6. **Better Auth Documentation:** https://www.better-auth.com/docs
7. **TanStack Query v5 Documentation:** https://tanstack.com/query/latest
8. **Zod Schema Validation Documentation:** https://zod.dev
9. **Google Gemini API & `@google/genai` SDK Documentation:** https://ai.google.dev/gemini-api/docs
10. **Cloudinary Node.js Upload Stream SDK Documentation:** https://cloudinary.com/documentation/node_integration
11. **Tailwind CSS v4 Documentation:** https://tailwindcss.com/docs
12. **Vercel Serverless Functions & Deployment Configuration Docs:** https://vercel.com/docs
