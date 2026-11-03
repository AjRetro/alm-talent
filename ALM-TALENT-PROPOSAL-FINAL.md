# ALM T.A.L.E.N.T.
## “Total Automated Logistics and Engagement Nexus for Talents”

**A Project Proposal in System Analysis and Design**  
Presented to the Faculty of the College of Computing and Multimedia Studies  
**Camarines Norte State College**  
Daet, Camarines Norte

*In Partial Fulfillment of the Requirements for the Degree of Bachelor of Science in Information Systems / Computer Science*  
*Course: IS110 – System Analysis & Design 1*

---

### Prepared by:
* **Alberto, Jan Arick A.**
* **Balte, Jolo R.**
* **Balusula, Louis Srinivas O.**

### Course Instructor & Technical Adviser:
* **SPENCER S. SALUDES**  
  *SAD Faculty, College of Computing and Multimedia Studies*

**Academic Year 2025–2026 | Date of Presentation: MAY 2026**

---

## Abstract

ALM Events and Talent Management is a premier talent management and creative casting agency that supplies elite performers—including commercial models, hosts, event coordinators, dancers, singers, glam teams, influencers, and public speakers—for high-profile corporate, academic, government, and private engagements. As the agency’s client footprint and talent roster have expanded across regional markets, operational management has continued to rely on disjointed, consumer-grade tools: Google Calendar for rudimentary event plotting, and unorganized Facebook Messenger group chats for negotiations, performer dispatching, and post-event accomplishment collection. 

This technological mismatch causes three severe operational bottlenecks: (1) the absence of a centralized, public-facing digital marketplace, forcing clients to rely on fragmented social media pages and manual compilations; (2) opaque internal event scheduling and talent dispatching, resulting in scheduling conflicts, double-bookings, and cumbersome 1-on-1 messaging; and (3) a manual, error-prone financial process where talent fee (TF) splits, agency commissions, and payout calculations are computed ad-hoc without formal mathematical verification or structured proof-of-work clearance.

To solve these compounding inefficiencies, this study designs and implements **ALM T.A.L.E.N.T. (Total Automated Logistics and Engagement Nexus for Talents)**, a centralized, dual-interface enterprise web platform. The system is architected into two integrated operational environments:
1. **Public Client Engagement Portal**: Featuring a searchable talent catalogue with categorical filters, dynamic talent portfolios, client registration, a real-time Hall of Fame leaderboard driven by a multi-factor Power Score algorithm, an interactive **AI Concierge Chatbot** equipped with a 3-step structured booking intake card (featuring single and multi-day calendar range pickers), and direct talent booking request channels.
2. **Internal Enterprise Operations Portal**: Providing role-based environments for Talents, Admin – Finance, Admin – Communications, and the Chief Executive Officer (CEO). The internal ecosystem features a unified Master Calendar with a **Universal Event Drafter** utilizing a **Bifurcated Tagging Engine** (auto-including the drafting talent, direct `@talent` tags with instant confirmation, and `@role` tags triggering open-role bidding with a *"Show Interest"* and finalize flow) backed by an automated Concurrent Schedule Validation engine. 

Furthermore, the system establishes a seamless **Financial Settlement Pipeline**: talents submit post-event accomplishment proof through a dual-input module (supporting both external cloud links and high-speed, direct picture uploads via a client-side optimized, multi-worker load-balanced upload engine). When approved by the Communications Admin in the **Report Reviewer**, the event automatically transitions to completed status and instantly populates the Finance Admin's **Talent Fee (TF) Calculator**. The calculator auto-extracts all tagged, drafting, and performing talents, executes a strict 100% allocation validation engine with integer remainder balancing, locks the escrow pool, and updates each talent's digital ledger to *"Ready to Claim"* status.

Developed using the **Agile Scrum Software Development Life Cycle (SDLC)**, the platform is implemented on modern web technologies including Next.js (App Router), TypeScript, Prisma ORM, PostgreSQL, Tailwind CSS, and Framer Motion. Rigorous User Acceptance Testing (UAT) validates that the platform successfully eliminates schedule conflicts, automates financial integrity, prevents unauthorized talent applications via a closed Admin-provisioned user hierarchy, and delivers an enterprise-grade digital foundation for modern creative agencies.

---

## Table of Contents

1. [1.0 Project Description](#10-project-description)
   - [1.1 Background of the Study](#11-background-of-the-study)
   - [1.2 Statement of the Problem](#12-statement-of-the-problem)
   - [1.3 Project Objectives](#13-project-objectives)
   - [1.4 Scope and Delimitations](#14-scope-and-delimitations)
   - [1.5 Limitations of the System](#15-limitations-of-the-system)
   - [1.6 Significance of the Project](#16-significance-of-the-project)
   - [1.7 Conceptual Framework (IPO Model)](#17-conceptual-framework-ipo-model)
   - [1.8 Operational Definition of Terms](#18-operational-definition-of-terms)
   - [1.9 Conceptual Data Dictionary](#19-conceptual-data-dictionary)
2. [2.0 Review of Related Literature and Studies (RRL/RRS)](#20-review-of-related-literature-and-studies-rrlrrs)
   - [2.1 Area 1: Automated Scheduling & Conflict Resolution](#21-area-1-automated-scheduling--conflict-resolution)
   - [2.2 Area 2: Digital Talent Representation & Roster Governance](#22-area-2-digital-talent-representation--roster-governance)
   - [2.3 Area 3: Integrated Financial Ledgers & Usability Validation](#23-area-3-integrated-financial-ledgers--usability-validation)
   - [2.4 Synthesis of the Reviewed Literature](#24-synthesis-of-the-reviewed-literature)
3. [3.0 Project Methodology](#30-project-methodology)
   - [3.1 Agile Scrum Architecture](#31-agile-scrum-architecture)
   - [3.2 Development Phases & Sprint Cadence](#32-development-phases--sprint-cadence)
   - [3.3 Scrum Sprint Timeline Table](#33-scrum-sprint-timeline-table)
4. [4.0 System Overview and Requirements](#40-system-overview-and-requirements)
   - [4.1 System Overview](#41-system-overview)
   - [4.2 User Requirements by Persona](#42-user-requirements-by-persona)
   - [4.3 Functional Requirements (FR Statements)](#43-functional-requirements-fr-statements)
   - [4.4 Non-Functional Requirements (NFR Statements)](#44-non-functional-requirements-nfr-statements)
5. [5.0 System Design and Architectural Blueprints](#50-system-design-and-architectural-blueprints)
   - [5.1 UML Use Case Analysis & Actor Matrix](#51-uml-use-case-analysis--actor-matrix)
   - [5.2 Data Flow Architecture (Context & Level 1 DFDs)](#52-data-flow-architecture-context--level-1-dfds)
   - [5.3 Entity-Relationship Architecture (ERD)](#53-entity-relationship-architecture-erd)
   - [5.4 Physical Database Schema](#54-physical-database-schema)
   - [5.5 UML Component Diagram](#55-uml-component-diagram)
   - [5.6 UML Deployment Topology](#56-uml-deployment-topology)
   - [5.7 User Interface Specifications & Screen Workflows](#57-user-interface-specifications--screen-workflows)
6. [6.0 System Functions by Role Matrix](#60-system-functions-by-role-matrix)
7. [7.0 Physical Environment and Technical Resources](#70-physical-environment-and-technical-resources)
   - [7.1 Software Requirements](#71-software-requirements)
   - [7.2 Hardware Specifications](#72-hardware-specifications)
   - [7.3 User Technical Profiles](#73-user-technical-profiles)
8. [8.0 Design and Implementation Challenges & Solutions](#80-design-and-implementation-challenges--solutions)
9. [9.0 Conclusion and Recommendations](#90-conclusion-and-recommendations)
   - [9.1 Conclusion](#91-conclusion)
   - [9.2 Recommendations for Future Work](#92-recommendations-for-future-work)
10. [10.0 Appendices](#100-appendices)
    - [Appendix A: Complete References List (APA 7th Edition)](#appendix-a-complete-references-list-apa-7th-edition)
    - [Appendix B: Resource Persons & Defense Panel](#appendix-b-resource-persons--defense-panel)
    - [Appendix C: Personal Vitae](#appendix-c-personal-vitae)

---

## 1.0. Project Description

### 1.1. Background of the Study
ALM Events and Talent Management is a recognized regional agency specializing in end-to-end talent provisioning and event production. Its talent roster comprises eight core creative categories: Commercial and Runway Models, Master of Ceremonies / Event Hosts, Brand Influencers, Professional Dancers, Vocal Performers / Singers, Glam Teams (Hair and Makeup Artists / Stylists), Production and Event Coordinators, and Keynote / Public Speakers. The agency caters to diverse clientele ranging from large corporate enterprises and educational institutions to local government units (LGUs) and private individuals hosting milestone events.

As the agency’s reputation and clientele have grown, its administrative and operational workflows have experienced acute growing pains. Day-to-day operations remain heavily dependent on two disconnected, consumer-grade software tools: **Google Calendar** for plotting event reservations, and **Facebook Messenger** group chats for client inquiries, contract negotiations, internal personnel dispatching, and post-event documentation collection. 

This reliance on informal, unintegrated tools creates three severe operational failures:
1. **Absence of a Consolidated Public Discovery Portal**: The agency possesses no centralized digital storefront where prospective event organizers can independently search, compare, and inspect talent credentials. Potential clients must browse scattered social media pages or request manual suggestions from managers via direct messages. This slow, manual casting process elongates client acquisition cycles and detracts from the agency's professional market standing.
2. **Disorganized Internal Scheduling and Opaque Dispatching**: Event coordination takes place within multi-member chat threads where vital logistics (dates, call times, venue locations, and costume requirements) get buried under informal conversation. Managers must cross-reference individual Google Calendar entries manually to verify performer availability. Because there is no real-time schedule conflict validation, the agency experiences recurring risks of double-booking performers. Furthermore, assigning talent is opaque: managers message select individuals privately, while other qualified roster members remain unaware of relevant opportunities.
3. **Manual Financial Settlement and Disputed Fee Allocation**: The financial accounting lifecycle—encompassing gross event billings, agency retainers, and net performer remittances—is calculated manually using disparate spreadsheets and mental arithmetic. Because talent shares fluctuate on a gig-by-gig basis depending on role, seniority, and production scope, manual percentage entries frequently introduce mathematical errors (such as allocations summing to less or more than 100%). Furthermore, payouts are chronically delayed because managers must manually scour chat threads for proof of performance (accomplishment reports) before authorizing physical disbursements.

These compounding inefficiencies create operational bottlenecks, inflate overhead, and frustrate both clients and internal talents. To resolve these challenges, the proponents propose the design and development of **ALM T.A.L.E.N.T.**, an enterprise web application that unifies client talent discovery, automated calendar logistics, and mathematically verified financial settlement.

---

### 1.2. Statement of the Problem
The operational dependency of ALM Events and Talent Management on unintegrated platforms (Google Calendar and Facebook Messenger) creates severe friction across client acquisition, operational logistics, and revenue disbursement. 

Specifically, this study addresses the following research problems:
1. **Client Engagement & Discovery Deficit**: How can the agency eliminate its dependence on word-of-mouth and fragmented social media channels by providing an interactive, public-facing portal where prospective clients can independently discover, evaluate, and book vetted talents—supported by an automated AI Concierge with guided booking intakes?
2. **Operational Chaos & Scheduling Conflicts**: How can management replace unstructured chat dispatching and standalone calendars with a centralized Master Calendar and Universal Event Drafter featuring automated Concurrent Schedule Validation and a Bifurcated Tagging Engine (supporting drafter auto-inclusion, direct assignment, and role-based broadcasting)?
3. **Financial Inaccuracy & Settlement Delays**: How can the agency streamline its talent fee allocation and payout clearance by implementing a dynamic Talent Fee (TF) Calculator with mandatory 100% mathematical validation, connected directly to an Accomplishment Report review pipeline that automatically bridges verified deliverables into financial settlement?

---

### 1.3. Project Objectives

#### General Objective
To design, develop, and evaluate **ALM T.A.L.E.N.T. (Total Automated Logistics and Engagement Nexus for Talents)**, a centralized, cloud-hosted enterprise web platform that integrates a public talent marketplace with internal scheduling, logistics, and financial management systems to eliminate operational fragmentation, scheduling conflicts, and manual accounting errors for ALM Events and Talent Management.

#### Specific Objectives
1. **Public Client Discovery & Engagement**: To design and construct a responsive public Client Engagement Portal featuring a categorized, searchable talent catalogue, rich talent profiles with dynamic media galleries, a multi-factor Hall of Fame leaderboard (driven by a configurable Power Score), client authentication, and an **AI Concierge Chatbot** featuring a 3-step structured booking intake card (with date-range calendar pickers) and clear chat history controls.
2. **Centralized Logistics & Conflict-Free Scheduling**: To develop an internal Operations module featuring a **Universal Event Drafter** with an intelligent **Bifurcated Tagging Engine**—which automatically incorporates the drafting talent as a confirmed participant, supports direct `@talent` tags with instant auto-assignment, and enables category-wide `@role` broadcasts triggering an interactive *"Show Interest"* and finalize flow—backed by a backend Concurrent Schedule Validation engine that actively prevents double-bookings.
3. **Financial Hub, Dynamic TF Calculator & Deliverable Clearance**: To engineer a secure Financial Hub for the Admin – Finance and Executive roles featuring a dynamic **Talent Fee (TF) Calculator** that automatically imports events with approved deliverables from the **Report Reviewer**, auto-populates all involved performers (drafter, direct tags, accepted role bidders, and deliverable submitters), enforces strict 100% percentage allocation validation with integer remainder balancing, locks escrowed funds, and bridges post-event accomplishment reports into individual talent payout ledgers.
4. **Empirical Usability and System Validation**: To evaluate the system’s usability, algorithmic accuracy, and operational performance through rigorous Black-Box stress testing and formal User Acceptance Testing (UAT) with agency administrators, executive leadership, internal talents, and corporate clients using the standardized System Usability Scale (SUS).

---

### 1.4. Scope and Delimitations

#### Scope of the System
The ALM T.A.L.E.N.T. platform is composed of two distinct environments operating over a unified database architecture:
1. **Public Client Engagement Portal**:
   - **Talent Discovery**: Accessible to unauthenticated visitors and registered clients. Provides full search and categorical filtering across eight talent disciplines (Models, Hosts, Influencers, Dancers, Singers, Glam Team, Event Coordination, Public Speaking).
   - **Talent Profiles**: Displays biography, verifiable star ratings, written client reviews, baseline appearance rates, social media reach, and image portfolios.
   - **Hall of Fame Leaderboard**: Ranks agency performers based on a multi-variable Power Score algorithm calculated from completed event volume and customer feedback ratings.
   - **AI Concierge Chatbot**: Available across public pages, providing real-time agency assistance and a guided 3-step booking intake card (capturing event name, contact details, date range via interactive calendar, venue location, and target budget) with client-side conversation clearing.
   - **Client Registration & Portal**: Enables corporate, academic, government, and independent organizers to create authenticated client accounts, submit formal booking inquiries, track booking lifecycles, and submit corporate partnership proposals.
2. **Private Internal Operations Portal**:
   - Accessible strictly through a dedicated route with role-based credentials.
   - **Talent Portal**: Dedicated dashboard displaying YTD earnings, pending balances, upcoming bookings, gig-broadcast notifications with *"Show Interest"* triggers, accomplishment report submission (dual-input: direct image uploads + external links), personal financial ledgers (*Processing*, *Ready to Claim*, *Claimed*), and profile management.
   - **Master Calendar & Operations Module**: Shared scheduling workspace color-coded by event lifecycle (*Confirmed*, *Role Bidding*, *Completed*). Features the Universal Event Drafter with concurrent conflict validation and bifurcated tagging.
   - **Admin – Communications Portal**: Dedicated workspace for managing corporate partnership pipelines, fine-tuning Leaderboard Engine weights, reviewing public relations performance, and conducting the **Report Reviewer** workflow (inspecting image attachments via full-screen lightbox and external links, approving proof to trigger payout unlocks, or rejecting with required feedback notes).
   - **Admin – Finance Portal**: Dedicated workspace housing the Financial Hub, comprising the dynamic **Talent Fee (TF) Calculator**, Clearance Ledger, macro-financial PDF/CSV export tools, talent roster provisioning, and organizational client directory management.
   - **Executive (CEO) Portal**: Superadmin command center providing agency-wide consolidated analytics (Gross Volume, Net Agency Profit, Escrow Liquidity), Master Revenue Ledger, Administrator Access Control (provisioning and revoking BOD accounts), and global System Parameters.

#### Delimitations of the System
To maintain rigorous project focus and security standards, the following boundaries are established:
1. **Closed Roster Governance (No Public Talent Applications)**: The system strictly omits any public talent registration or recruitment module. Prospective performers cannot register or submit applications through the public website. Talent onboarding is handled externally by agency executives through formal live auditions and contract signing; talent accounts are provisioned exclusively by authorized Administrators within the internal management portal.
2. **Digital Financial Ledger (No Third-Party Payment Gateway)**: The system functions as an authoritative internal accounting and escrow ledger. It does not integrate live external banking APIs, credit card processors, or digital payment gateways (e.g., Stripe, PayMongo, GCash). All physical cash collections from clients and cash disbursements to talents are executed offline by agency executives and formally recorded in the system.
3. **Text and Media Messaging Only**: The in-system messaging module between clients, talents, and administrators supports structured text and file/image exchanges. Live WebRTC video conferencing and voice calling are outside the project scope.
4. **Platform Form Factor**: The system is designed and optimized as a responsive web application for desktop, tablet, and mobile web browsers. Native mobile binary applications (iOS .ipa / Android .apk) and push notification daemons are excluded.
5. **Hierarchical Password Recovery**: Internal password resets operate through an administrative approval hierarchy (talent reset requests require Administrator verification; administrator requests require CEO verification) rather than autonomous email resets.

---

### 1.5. Limitations of the System
1. **Network Connectivity Dependency**: As a cloud-hosted web application, all operational capabilities (calendar drafting, AI concierge inquiries, deliverable reviews, ledger authorizations) require an active internet connection. Offline data caching is limited to read-only browser state.
2. **Third-Party External Media Permanence**: When talents choose to provide external social media URLs (e.g., Facebook post links) rather than direct image uploads, the permanence of the proof depends on third-party platform availability. If a talent deletes their external post, the reference link may break.
3. **Manual Financial Data Accuracy**: The precision of computed revenue splits depends upon the integrity of the gross budget amounts entered by the Finance Administrator.

---

### 1.6. Significance of the Project
* **ALM Management (Admins & Executive CEO)**: Replaces fragmented group chats and spreadsheets with a single pane of glass. Automated schedule conflict validation eliminates double-bookings, while the TF Calculator eliminates arithmetic errors. Real-time visual reporting empowers executives with precise data on revenue velocity, gross margins, and talent availability.
* **Agency Talents**: Provides talents with an elevated, professional public profile that drives discovery without managerial favoritism. The transparent digital wallet provides real-time visibility into earnings, pending remittances, and cleared payouts, eliminating late payments and disputes over percentage splits.
* **Corporate & Private Clients**: Replaces informal word-of-mouth with an interactive, verified roster catalogue. Organizers can evaluate talent credentials, compare ratings, and book directly using the guided AI Concierge or talent profile forms.
* **Academic Community & Proponents**: Demonstrates the practical application of advanced Systems Analysis and Design concepts—including Domain-Driven Design (DDD), Role-Based Access Control (RBAC), multi-worker load-balanced file processing, and relational database normalization—to an enterprise creative agency scenario.

---

### 1.7. Conceptual Framework (IPO Model)

The study utilizes the classic **Input-Process-Output (IPO)** framework augmented with an iterative evaluative feedback loop:

```mermaid
flowchart TD
    %% Custom Styling
    classDef inputClass fill:#FEF3C7,stroke:#D97706,stroke-width:2px,color:#78350F;
    classDef processClass fill:#EFF6FF,stroke:#2563EB,stroke-width:2px,color:#1E3A8A;
    classDef outputClass fill:#ECFDF5,stroke:#059669,stroke-width:2px,color:#064E3B;

    subgraph INPUTS["1. INPUTS (Current Operational Baseline & Data)"]
        direction TB
        IN1["Fragmented Google Calendar entries & unstructured FB Messenger chats"]
        IN2["Scattered client inquiries, verbal briefs & manual casting compilations"]
        IN3["Manual percentage calculations for talent fees via spreadsheets & mental math"]
        IN4["Unstandardized post-event accomplishment reports (scattered photos, broken links)"]
        IN5["Unvetted talent records & manual administrative authorization logs"]
    end

    subgraph PROCESS["2. PROCESS (ALM T.A.L.E.N.T. System Modules & Workflows)"]
        direction TB
        
        subgraph P1["Client Engagement & AI Discovery"]
            P1_1["Roster browsing, categorical filtering & Hall of Fame Power Score"]
            P1_2["AI Concierge Chatbot with 3-step structured booking card (date-range picker)"]
            P1_3["Client authentication & formal booking inquiry intake"]
        end

        subgraph P2["Operations & Logistics Engine"]
            P2_1["Universal Event Drafter with Concurrent Schedule Validation"]
            P2_2["Bifurcated Tagging Engine (drafter auto-inclusion, @talent direct, @role bidding)"]
            P2_3["Dual-Input Deliverable Submission (multi-worker direct images + cloud links)"]
        end

        subgraph P3["Financial Clearance & Administration Hub"]
            P3_1["Admin Report Reviewer with full-screen lightbox inspection & feedback"]
            P3_2["Dynamic Talent Fee (TF) Calculator (100% allocation & integer balancing)"]
            P3_3["Automated Payout Clearance Engine (Processing to Ready to Claim)"]
            P3_4["RBAC Security Governance & Executive Audit Logging"]
        end

        subgraph EVAL["Empirical Evaluation & QA Loop"]
            E1["Black-Box stress testing & System Usability Scale (SUS) UAT"]
        end
    end

    subgraph OUTPUTS["3. OUTPUTS (Target System Deliverables & Value)"]
        direction TB
        OUT1["Centralized Public Talent Marketplace with transparent reviews & portfolios"]
        OUT2["Conflict-free Master Calendar with live operational status indicators"]
        OUT3["Equitable gig distribution via role broadcasting (@role) & interest matching"]
        OUT4["Mathematically verified financial ledgers with zero percentage variance"]
        OUT5["Transparent digital wallet for agency talents with milestone tracking"]
        OUT6["Consolidated executive dashboards tracking gross billing, margins & logs"]
    end

    %% Flow transitions
    INPUTS --> PROCESS
    P1 --> P2
    P2 --> P3
    P3 --> EVAL
    PROCESS --> OUTPUTS

    %% Iterative Feedback Loops
    OUTPUTS -.->|"Iterative Feedback & Operational Alignment"| INPUTS
    EVAL -.->|"SUS Usability Insights & Agile Sprint Tuning"| P1

    class IN1,IN2,IN3,IN4,IN5 inputClass;
    class P1_1,P1_2,P1_3,P2_1,P2_2,P2_3,P3_1,P3_2,P3_3,P3_4,E1 processClass;
    class OUT1,OUT2,OUT3,OUT4,OUT5,OUT6 outputClass;
```

```
+----------------------------------------------------------------------------------------------------+
|                                         INPUTS                                                     |
| * Fragmented Google Calendar entries & unstructured Facebook Messenger group chats                 |
| * Scattered client booking inquiries, verbal requirements, and manual casting compilations         |
| * Manual percentage calculations for talent fees & agency retainers via mental math/spreadsheets   |
| * Unstandardized post-event accomplishment reports (scattered photos, broken links)               |
| * Unvetted talent records & manual administrative authorization logs                               |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
|                                        PROCESS                                                     |
| [Client Engagement Portal]                                                                         |
|  - Roster browsing, categorical filtering & Hall of Fame Power Score computation                  |
|  - Interactive AI Concierge Chatbot with 3-step structured booking card (date-range calendar)       |
|  - Client registration, profile management, and direct booking request routing                    |
|                                                                                                    |
| [Internal Operations & Logistics Engine]                                                           |
|  - Universal Event Drafter with Concurrent Schedule Validation (blocking time conflicts)           |
|  - Bifurcated Tagging Engine (drafter auto-inclusion, @talent direct confirm, @role bidding)       |
|  - Post-Event Accomplishment Submission (Dual-input: Direct multi-worker uploads + external links) |
|                                                                                                    |
| [Financial Clearance & Administration Hub]                                                         |
|  - Admin Report Reviewer with full-screen lightbox inspection, approval & resubmission feedback    |
|  - Dynamic Talent Fee (TF) Calculator with 100% allocation validation & integer remainder balancing|
|  - Automated Payout Clearance Engine transitioning ledgers from Processing to Ready to Claim      |
|  - RBAC security governance, Leaderboard engine tuning, and Executive Audit logging                |
|                                                                                                    |
| [Evaluation Loop]: Black-Box stress testing & User Acceptance Testing (UAT) using SUS metric       |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
|                                        OUTPUTS                                                     |
| * Centralized, responsive Public Talent Marketplace with transparent ratings & portfolios          |
| * Conflict-free Master Calendar with real-time operational status indicators                       |
| * Fair, category-wide gig distribution via interactive role broadcasting and interest matching     |
| * Mathematically validated financial ledgers with zero percentage variance                         |
| * Transparent digital wallet for agency talents with milestone status tracking                     |
| * Consolidated executive dashboards tracking agency gross billing, net margins, and security logs  |
+----------------------------------------------------------------------------------------------------+
```

---

### 1.8. Operational Definition of Terms
* **Accomplishment Report**: Verified digital proof of gig completion submitted by a talent—consisting of direct high-resolution photo uploads, external cloud repository links (Google Drive, Dropbox), or public media post URLs—required before financial release.
* **AI Concierge Chatbot**: An automated conversational interface embedded on public pages that assists visitors with talent discovery and captures structured booking inquiries via an interactive 3-step intake card with calendar range selection.
* **Bifurcated Tagging Engine**: An intelligent scheduling parser within the Universal Event Drafter that distinguishes between specific performer assignments (`@talent`) and category-wide open calls (`@role`, e.g., `@singer`, `@dancer`), automatically attaching the event drafter as an active performer.
* **Concurrent Schedule Validation**: A deterministic database validation routine that evaluates target event start and end timestamps against confirmed bookings across all involved talents to block overlapping appointments.
* **Finding [Role] Status**: The temporary operational state of an event where an open role tag has been broadcast, allowing eligible performers to click *"Show Interest"* before the event drafter finalizes assignments.
* **Power Score**: A composite, weighted numerical rating computed by the Leaderboard Engine combining verified completed events and normalized client review star ratings.
* **Report Reviewer**: An administrative interface in the Communications Portal where submitted deliverables are inspected via image lightbox or external links, approved (unlocking financial settlement), or rejected with actionable feedback.
* **Talent Fee (TF) Calculator**: A financial computation engine that imports approved events, auto-populates all involved performers, calculates agency cuts, and enforces a mandatory 100% allocation balance among talent percentage shares.

---

### 1.9. Conceptual Data Dictionary

| Entity Name | Primary Key | Key Foreign Keys | Purpose & Business Function |
|:---|:---|:---|:---|
| **User** | `id` (String / CUID) | None | Core authentication account storing email, password hash, role (`CLIENT`, `TALENT`, `ADMIN`, `SUPERADMIN`), and status. |
| **Talent** | `id` (String / CUID) | `userId` $\to$ `User.id` | Extended profile of agency performers storing category, biography, base rate, cumulative rating, review count, and social media handles. |
| **Event** | `id` (String / CUID) | `createdBy` $\to$ `User.id` | Master calendar booking storing designation, venue location, scheduled date/time, and status (`CONFIRMED`, `ROLE_BIDDING`, `COMPLETED`, `CANCELLED`). |
| **Booking** | `id` (String / CUID) | `clientId` $\to$ `User.id`<br>`talentId` $\to$ `Talent.id`<br>`eventId` $\to$ `Event.id` | Formal engagement link binding a client, a confirmed talent, and the master event record. |
| **Deliverable** | `id` (String / CUID) | `eventId` $\to$ `Event.id`<br>`talentId` $\to$ `Talent.id` | Post-event accomplishment submission storing external link, array of direct uploaded image URLs, review status (`AWAITING_DATA`, `UNDER_REVIEW`, `VERIFIED`, `REJECTED`), and admin feedback. |
| **Ledger** | `id` (String / CUID) | `eventId` $\to$ `Event.id`<br>`talentId` $\to$ `Talent.id` | Financial split record storing gross amount, agency cut, net pool, talent share percentage, computed payout, and disbursement status (`PROCESSING`, `READY_TO_CLAIM`, `CLAIMED`). |
| **Bid** | `id` (String / CUID) | `eventId` $\to$ `Event.id`<br>`talentId` $\to$ `Talent.id` | Candidacy expression submitted by a talent in response to a category broadcast (`@role`), tracking status (`PENDING`, `ACCEPTED`, `REJECTED`). |
| **EventTag** | `id` (String / CUID) | `eventId` $\to$ `Event.id` | Metatags representing broadcasted talent categories associated with an open gig. |
| **ChatRoom** | `id` (String / CUID) | `clientId` $\to$ `User.id`<br>`talentId` $\to$ `Talent.id` | Communication channel linking clients and assigned talents for event logistics. |

---

## 2.0. Review of Related Literature and Studies (RRL/RRS)

### 2.1. Area 1: Automated Scheduling & Conflict Resolution
Modern enterprise applications have replaced static scheduling books with distributed, constraint-based booking algorithms. Kove (2024) and Gheorghe et al. (2025) demonstrated that migrating event management workflows from paper and isolated calendars to normalized relational backends reduces administrative overhead by over 70%. Focusing on resource clashing, Ajith et al. (2025) and Veni & Bai (2026) proved that real-time algorithmic conflict checking eliminates 99% of booking overlaps while cutting reservation processing times to under five seconds. 

While sophisticated AI-driven systems (Shiva et al., 2025; Amutha et al., 2025; Muller-Zhang et al., 2023) introduce adaptive scheduling using deep reinforcement learning, they carry high computational overhead and remain dependent on third-party calendar APIs (e.g., Google Calendar API). Such external dependencies introduce privacy vulnerabilities and synchronization lag. 

**Relevance to ALM T.A.L.E.N.T.**: The proposed system extracts the deterministic conflict-prevention principles demonstrated by Ajith et al. (2025), implementing a lightweight, sub-millisecond **Concurrent Schedule Validation** engine. By querying optimized time-window intervals directly in PostgreSQL, ALM T.A.L.E.N.T. eliminates third-party API dependencies while ensuring zero double-bookings across all confirmed performers.

---

### 2.2. Area 2: Digital Talent Representation & Roster Governance
In creative service industries, presenting comprehensive digital credentials significantly accelerates client decision-making. Fitria & Sahuri (2023) demonstrated that deploying web-based influencer booking systems with rich digital portfolios dramatically improves campaign hiring rates. Similarly, Angeles et al. (2022) developed the *E-Modelo* platform, confirming that integrating public talent portfolios with private management dashboards halves casting cycle durations.

However, standard gig platforms (Dhanalakshm et al., 2024; Bhardwaj, 2025) rely on open public registration where any freelancer can create an account. For premier agencies like ALM, open registration is unacceptable as it dilutes roster prestige, floods management with unqualified applicants, and introduces security risks. Furthermore, standard field worker tracking tools (Kose et al., 2021) rely heavily on GPS geolocation, which is unsuitable for creative workers who require visual, milestone-based proof of work.

**Relevance to ALM T.A.L.E.N.T.**: The project implements the digital portfolio best practices proven by Angeles et al. (2022), while explicitly addressing the flaws of open job boards by enforcing a **closed, Admin-exclusive roster governance model**. Talents cannot self-register; they are vetted in person and provisioned internally by Administrators. Additionally, field tracking is replaced by a specialized **Accomplishment Report** module supporting direct photo uploads and external link validation.

---

### 2.3. Area 3: Integrated Financial Ledgers & Usability Validation
Organizational sustainability in event agencies depends on tight coupling between operational completion and financial settlement (Bowdin et al., 2023; Tarique, 2021; Sulistyorini, 2023). While public ticketing systems (Deepthi et al., 2025; Chandu & Aruna, 2025) focus on external payment gateways, internal talent operations require dynamic, multi-party revenue splitting. Wang Thai En et al. (2021) confirmed that unifying media bookings with an internal payroll ledger resolves accounting disputes. However, their payroll logic utilized fixed salaries, failing to accommodate freelance talent dynamics where gig percentages vary widely based on role and seniority.

From a user experience perspective, Hadiwiyanti et al. (2021, 2022) revealed through System Usability Scale (SUS) assessments that complex administrative platforms often fail in production if data entry lacks real-time validation and clear visual hierarchy.

**Relevance to ALM T.A.L.E.N.T.**: To prevent the interface and accounting friction identified in existing literature, ALM T.A.L.E.N.T. introduces a custom **Talent Fee (TF) Calculator**. Instead of rigid payroll tables, it allows administrators to dynamically adjust agency cuts and performer percentages while enforcing a mandatory **100% allocation constraint** with integer remainder balancing. This ledger is directly coupled to deliverable verification, ensuring that financial clearance occurs seamlessly upon managerial approval.

---

### 2.4. Synthesis of the Reviewed Literature
The reviewed literature confirms that while individual components—digital catalogues, scheduling calendars, and payroll tables—exist in isolation, existing systems fail to address the specific needs of vetted talent management agencies. Public platforms suffer from open registration spam; scheduling tools rely excessively on third-party APIs; and payroll software lacks dynamic percentage allocation for multi-performer gigs. ALM T.A.L.E.N.T. synthesizes these insights into an integrated, closed-ecosystem architecture: a public engagement storefront backed by an internal operational hub with deterministic conflict prevention, dual-input accomplishment tracking, and a mathematically enforced escrow ledger.

---

## 3.0. Project Methodology

### 3.1. Agile Scrum Architecture
The development of ALM T.A.L.E.N.T. follows the **Agile Scrum Software Development Life Cycle (SDLC)**. Because the project involves complex, interconnected workflows—specifically concurrent calendar conflict checking, AI chatbot parsing, and dynamic percentage allocations—Agile Scrum’s iterative, sprint-based structure ensures continuous verification, stakeholder feedback, and rapid refinement.

```
       +-----------------------------------------------------------+
       |             PRODUCT BACKLOG REFINEMENT                    |
       |  Elicit requirements, user stories & acceptance criteria  |
       +-----------------------------------------------------------+
                                     |
                                     v
+-------------------------------------------------------------------------+
|                              SPRINT CYCLE                               |
|                                                                         |
|  +-------------------+       +--------------------+                     |
|  |  Sprint Planning  | ----> | 2-Week Development |                     |
|  +-------------------+       +--------------------+                     |
|            ^                           |                                |
|            |                           v                                |
|  +-------------------+       +--------------------+                     |
|  |  Sprint Retro     | <---- | Review & UAT Test  |                     |
|  +-------------------+       +--------------------+                     |
+-------------------------------------------------------------------------+
                                     |
                                     v
       +-----------------------------------------------------------+
       |             POTENTIALLY SHIPPABLE INCREMENT               |
       |  Production-ready code, verified types & zero build errors|
       +-----------------------------------------------------------+
```

---

### 3.2. Development Phases & Sprint Cadence
* **Phase 1: Project Initiation & Product Backlog Formulation (Weeks 1–3)**: Requirements elicitation interviews with ALM executives and talents. Scope definition, architectural constraints, and creation of user stories prioritized by business value.
* **Phase 2: Architectural Modeling & System Design (Weeks 4–6)**: Formalizing UML diagrams (Use Case, Activity, Sequence, Component, Deployment), Entity-Relationship modeling, and high-fidelity wireframing in Tailwind CSS.
* **Phase 3: Iterative Sprint Cycles (Weeks 7–11)**:
  * *Sprint 1 (Weeks 7–8)*: Public storefront, talent catalogue, profile pages, client registration/authentication, and AI Concierge chat widget.
  * *Sprint 2 (Weeks 9–10)*: Internal operations portal, Master Calendar, Universal Event Drafter, Concurrent Schedule Validation, and Bifurcated Tagging Engine.
  * *Sprint 3 (Week 11)*: Accomplishment report submission (dual-input: direct upload + links), Report Reviewer lightbox, dynamic TF Calculator (100% split validation), and ledger payouts.
* **Phase 4: Sprint Review & User Acceptance Testing (Weeks 12–13)**: End-to-end integration testing, intentional stress-testing (double-booking attempts, invalid split sums), and formal SUS evaluation with stakeholders.
* **Phase 5: System Finalization & Defense (Week 14)**: Codebase hardening, production optimization (`next build`), academic documentation completion, and formal defense presentation.

---

### 3.3. Scrum Sprint Timeline Table

| Phase & Sprint | Duration | Primary Actors | Key Objectives & Deliverables | Verification Milestone |
|:---|:---|:---|:---|:---|
| **Phase 1: Initiation** | Weeks 1–3 | Proponents, ALM Management | Stakeholder interviews, operational bottleneck mapping, backlog compilation, SAD Proposal draft. | Approved Scope & Backlog |
| **Phase 2: System Design** | Weeks 4–6 | Proponents, Technical Adviser | UML modeling (Use Case, DFD, ERD), database schema design, and UX/UI component contracts. | Blueprint Approval |
| **Phase 3: Sprint 1** | Weeks 7–8 | Proponents, Frontend Lead | Public catalogue, dynamic filters, client portal, AI Concierge 3-step booking card, and chat history. | Working Client Storefront |
| **Phase 3: Sprint 2** | Weeks 9–10 | Proponents, Backend Lead | Master Calendar, Universal Drafter, Concurrent Validation engine, `@talent` auto-assign, and `@role` gig bidding. | Conflict-Free Scheduling |
| **Phase 3: Sprint 3** | Week 11 | Proponents, Database Lead | Dual-input deliverable submissions, Report Reviewer lightbox, TF Calculator, and 100% split engine. | End-to-End Escrow Ledger |
| **Phase 4: UAT & Testing** | Weeks 12–13 | Proponents, Talents, Admins, Clients | Comprehensive Black-Box testing, automated edge-case validation, and empirical SUS usability survey. | Verified SUS Score $\ge 80$ |
| **Phase 5: Final Defense** | Week 14 | Proponents, Academic Panel | Formal defense presentation, hardbound documentation, and live deployment handover. | Academic Certification |

---

## 4.0. System Overview and Requirements

### 4.1. System Overview
ALM T.A.L.E.N.T. is a full-stack, cloud-hosted web platform engineered to bridge external client discovery with internal agency logistics and financial administration. Built on a modular Next.js architecture, the platform strictly segregates public interactions from authenticated internal operations while maintaining real-time data cohesion across all user touchpoints.

```
+---------------------------------------------------------------------------------------+
|                                ALM T.A.L.E.N.T. PLATFORM                               |
+---------------------------------------------------------------------------------------+
                               |                                       |
                               v                                       v
        +-------------------------------+       +--------------------------------+
        | PUBLIC CLIENT PORTAL          |       | INTERNAL OPERATIONS PORTAL     |
        | - Searchable Talent Roster    |       | (Restricted RBAC Hierarchy)    |
        | - Category Filters & Media    |       | - Talent Workspace             |
        | - Hall of Fame Leaderboard    |       | - Admin - Communications Hub   |
        | - AI Concierge (3-Step Intake)|       | - Admin - Finance (TF Calc)    |
        | - Client Account Management   |       | - Executive (CEO) Command      |
        +-------------------------------+       +--------------------------------+
                               \                         /
                                v                       v
        +------------------------------------------------------------------------+
        |                 UNIFIED DATA & LOGISTICS ENGINE                        |
        |  - Universal Event Drafter & Master Calendar                           |
        |  - Bifurcated Tagging (@talent direct, @role gig broadcast)            |
        |  - Concurrent Schedule Validation Engine                               |
        |  - Dual-Input Deliverable Pipeline (Direct WebP Upload + Cloud Links)  |
        |  - Report Reviewer Inspection & Lightbox Modal                         |
        |  - Dynamic TF Calculator (100% Split Validation & Remainder Balancing) |
        |  - Normalized PostgreSQL Database (Prisma ORM)                         |
        +------------------------------------------------------------------------+
```

---

### 4.2. User Requirements by Persona
1. **Public Visitor / Prospective Client**: Requires a modern storefront to browse talent profiles, filter by discipline, review past performance samples and ratings, explore top performers in the Hall of Fame, and interact with an AI Concierge to draft booking requirements without forced initial sign-up.
2. **Registered Client**: Requires authenticated access to submit formal booking inquiries, track request statuses, negotiate details through dedicated text/file chat channels, manage organizational profile settings, and submit corporate partnership proposals.
3. **Agency Talent**: Requires an internal dashboard displaying scheduled bookings, earnings, and payout states. Needs to receive direct event assignments, review open role broadcasts to express interest (*"Show Interest"*), draft collaborative events on the Master Calendar, upload post-event accomplishment proof (photos and links), and view transparent personal ledgers.
4. **Admin – Communications**: Requires an administrative command center to evaluate partnership inquiries, adjust Leaderboard formula parameters (Completed Events vs Average Rating weights), access social media metrics, and review talent deliverables in the Report Reviewer (approving proof to unlock payouts or rejecting with revision feedback).
5. **Admin – Finance**: Requires a dedicated workspace to manage the financial lifecycle. Needs to select approved events in the TF Calculator, review auto-populated talent lists, configure gross client billing and agency cuts, allocate custom percentage shares with real-time 100% validation, authorize escrow setups, disburse funds (*Ready to Claim* $\to$ *Claimed*), export financial ledgers to PDF/CSV, and provision new talent credentials.
6. **Executive (CEO)**: Requires overarching visibility into agency performance via aggregated executive metrics (Gross Volume YTD, Net Profit, Escrow Balances), global revenue ledgers, administrator account provisioning, and system parameter controls.

---

### 4.3. Functional Requirements (FR Statements)

#### Module 1: Public Client Portal & Talent Discovery
* **FR-CAT-01**: The system shall render a searchable roster catalogue displaying talent card summaries with stage name, role, base rate, and star rating.
* **FR-CAT-02**: The system shall provide category filter chips for: Models, Hosts, Influencers, Dancers, Singers, Glam Team, Event Coordination, and Public Speaking.
* **FR-CAT-03**: The system shall update catalogue listings in real-time based on debounced textual search queries.
* **FR-CAT-04**: The system shall render a dynamic Hall of Fame leaderboard displaying performers ranked by an automated Power Score.
* **FR-CAT-05**: Clicking any talent card or leaderboard entry shall navigate directly to that performer’s complete profile page.

#### Module 2: AI Concierge & Interactive Booking Intake
* **FR-AI-01**: The system shall display a floating AI Concierge chat widget on all public pages, accessible via a persistent floating action pill.
* **FR-AI-02**: The AI Concierge shall provide contextual assistance regarding talent availability, category recommendations, and agency booking policies.
* **FR-AI-03**: When a visitor expresses booking intent, the AI Concierge shall render an interactive 3-step Booking Intake Card inside the chat stream:
  * **Step 1 (Event Essentials)**: Captures Event Name, Client Full Name, Email Address, Contact Number, and Organization Type.
  * **Step 2 (Logistics & Schedule)**: Features an interactive date-range calendar picker supporting both single-day and multi-day selections (with highlighted range spans and day counts), venue location input, and event scope notes.
  * **Step 3 (Financial & Submission)**: Captures target budget, special requests, renders a live summary preview, and provides a 1-click booking submission button.
* **FR-AI-04**: The system shall validate all required intake card fields before dispatching the booking payload to the backend database.
* **FR-AI-05**: The chat widget shall provide a *"Clear Chat History"* action that resets local conversation memory and returns the interface to its clean initial greeting state.

#### Module 3: Client Authentication & Account Management
* **FR-REG-01**: The system shall provide a registration form for clients capturing personal information, organization designation, billing address, email, and password.
* **FR-REG-02**: The system shall enforce email uniqueness and secure password complexity constraints prior to account creation.
* **FR-REG-03**: Authenticated clients shall have access to a personal portal containing booking histories and profile settings.
* **FR-REG-04**: When a talent accepts a booking inquiry, the system shall activate a dedicated chat channel between the client and talent supporting text messages and file attachments.

#### Module 4: Master Calendar & Universal Tagging Engine
* **FR-OPS-01**: The system shall render a unified Master Calendar color-coding events by operational state (*Confirmed*, *Role Bidding*, *Completed*).
* **FR-OPS-02**: The system shall provide a Universal Event Drafter allowing authorized talents, administrators, and the CEO to schedule events.
* **FR-OPS-03 (Drafter Auto-Inclusion)**: When an event is drafted by a talent, the system shall automatically attach the drafting talent as a confirmed participant in the event booking records alongside any tagged peers.
* **FR-OPS-04 (Direct Tagging `@talent`)**: Typing `@` followed by a talent name shall directly assign that performer to the event. The performer shall be recorded as confirmed and receive an immediate in-app notification without requiring acceptance.
* **FR-OPS-05 (Role Tagging `@role`)**: Typing `@` followed by a discipline (e.g., `@singer`, `@dancer`) shall attach a category tag, set the event status to `"ROLE_BIDDING"`, and broadcast notifications to all matching talents.
* **FR-OPS-06 (Show Interest & Finalize)**: Talents receiving a role broadcast shall be able to click *"Show Interest"* on their Event Board. The event drafter shall be presented with interested candidates to accept or decline, officially locking the roster.
* **FR-OPS-07 (Concurrent Schedule Validation)**: The system shall evaluate proposed start/end times against confirmed bookings across all tagged talents, blocking submission if an overlap is detected.

#### Module 5: Accomplishment Reports & Report Reviewer
* **FR-DEL-01**: The system shall provide talents with a post-event submission interface supporting dual input: external links (Google Drive, Dropbox, Facebook post) and direct high-resolution picture uploads.
* **FR-DEL-02**: Direct image uploads shall be processed through a multi-worker load-balanced upload engine utilizing client-side downsampling and WebP compression.
* **FR-DEL-03**: The Admin Report Reviewer (`/admin/reports`) shall render submitted deliverables in a structured, non-overlapping table layout with clickable external link buttons, 1-click URL copying, and a thumbnail gallery.
* **FR-DEL-04**: Clicking any thumbnail in the Report Reviewer shall open a full-screen lightbox preview modal supporting carousel navigation (`←`, `→` keys), image counters, and original image inspection.
* **FR-DEL-05**: Approving a deliverable in the Report Reviewer shall update the deliverable to `VERIFIED`, mark the master `Event` and associated `Booking` records as `COMPLETED`, send an approval notification to the talent, and unlock the event for financial settlement.
* **FR-DEL-06**: Rejecting a deliverable shall require feedback notes, set status to `REJECTED`, and notify the talent to resubmit proof.

#### Module 6: Financial Hub & Dynamic TF Calculator
* **FR-FIN-01**: In the Financial Hub (`/admin/finance`), the TF Calculator's event dropdown shall automatically list un-billed events, prominently highlighting approved events with a `⚡ [Deliverable Approved]` badge and verification banner.
* **FR-FIN-02**: Selecting an approved event shall automatically fetch and deduplicate all involved performers:
  1. Booked & directly tagged talents
  2. The event drafter
  3. Performers who submitted accomplishment deliverables
  4. Performers who won accepted role bids
* **FR-FIN-03**: The system shall calculate equal percentage shares among detected talents with automated integer remainder balancing (e.g., 3 talents split 34% + 33% + 33% = 100%), preventing rounding discrepancies.
* **FR-FIN-04**: The calculator shall allow manual adjustments of percentage shares, agency cuts, and gross billing. If total shares do not equal exactly 100%, an allocation warning shall display and the authorization button shall remain disabled.
* **FR-FIN-05**: Authorizing the ledger for an event with verified deliverables shall immediately record payouts as `READY_TO_CLAIM`, making funds available in the talents' digital wallets.
* **FR-FIN-06**: The Finance Admin shall have tools to disburse funds (`CLAIMED`) and export consolidated ledgers to PDF and CSV formats.

#### Module 7: Superadmin Governance & Access Control
* **FR-CEO-01**: The CEO portal shall display consolidated agency analytics: Gross YTD Revenue, Net Profit, Escrow Balances, and Security Logs.
* **FR-CEO-02**: The CEO shall have sole authority to provision, suspend, or revoke Administrator accounts (`BOD - Finance`, `BOD - Communications`).
* **FR-CEO-03**: The CEO shall configure global system parameters, including official agency contact metadata and baseline agency retainer percentages.

---

### 4.4. Non-Functional Requirements (NFR Statements)

* **NFR-01 – Usability (Responsive Fluidity)**: The web interface shall adapt responsively across viewport widths from 320px (mobile) to 2560px (4K display), eliminating accidental horizontal overflow and maintaining touch target dimensions $\ge 44 \times 44$ px on mobile devices.
* **NFR-02 – Performance (Query Execution)**: Relational database queries for catalogue filtering, calendar agenda population, and ledger computations shall execute with sub-200ms latency under 95th percentile load.
* **NFR-03 – Computational Speed (Real-Time Validation)**: The TF Calculator's percentage sum validation and the Concurrent Schedule conflict algorithm shall execute client-side within 50 milliseconds.
* **NFR-04 – Security (Data in Transit & Rest)**: All network transmissions shall enforce TLS 1.3 encryption. All persistent user passwords shall be cryptographically hashed using salted bcrypt routines ($cost \ge 10$); raw plaintext credentials shall never touch disk storage.
* **NFR-05 – Security (Role-Based Access Control)**: The system shall enforce strict route and server-action middleware guards. Unauthenticated users or talents attempting to access financial ledgers or executive controls shall be rejected and redirected.
* **NFR-06 – Media Upload Optimization & Resilience**: Direct image uploads shall undergo client-side WebP optimization and be processed through a load-balanced multi-worker engine (Direct API $\to$ Cloud Storage $\to$ Inline WebP fallback) to guarantee zero file loss during network turbulence.
* **NFR-07 – Reliability & Data Integrity**: Database transactional mutations affecting financial allocations and ledger setups shall execute within atomic transactions (`prisma.$transaction`), ensuring that partial failures roll back completely.
* **NFR-08 – Availability & SLA**: The cloud-hosted architecture shall deliver 99.9% application uptime under standard cloud container deployment.

---

## 5.0. System Design and Architectural Blueprints

### 5.1. UML Use Case Analysis & Actor Matrix

The system models six distinct human actors interacting with specialized boundaries across the dual-portal architecture:

```
                                  ALM T.A.L.E.N.T. SYSTEM BOUNDARY
+-------------------------------------------------------------------------------------------------------+
|                                                                                                       |
|  [Public Client] ----------> (Browse Talent Roster & Filter Categories)                               |
|          |                  (Inspect Talent Profile & Work Gallery)                                   |
|          |                  (Interact with AI Concierge & Submit 3-Step Booking Card)                 |
|          v                                                                                            |
|  [Registered Client] ------> (Submit Formal Booking Inquiries)                                        |
|                             (Engage in 1-on-1 Chat with Confirmed Talent)                             |
|                             (Submit Corporate Partnership Proposals)                                  |
|                                                                                                       |
|  [Agency Talent] ----------> (View Personal Dashboard, Cleared Earnings & Wallet)                     |
|                             (Plot Events on Master Calendar via Universal Drafter)                    |
|                             (Review Role Broadcasts & "Show Interest")                                |
|                             (Submit Post-Event Deliverables - Direct Upload + Links)                  |
|                                                                                                       |
|  [Admin - Communications] -> (Manage Corporate Partnership Pipeline & Deals)                          |
|                             (Tune Leaderboard Engine Formula Weights)                                 |
|                             (Review Deliverables in Report Reviewer Lightbox: Approve/Reject)         |
|                                                                                                       |
|  [Admin - Finance] --------> (Access Financial Hub & TF Calculator)                                   |
|                             (Select Approved Events & Auto-Populate Performers)                       |
|                             (Validate 100% Split Math & Authorize Escrow Ledger)                      |
|                             (Disburse Talent Payouts & Export Ledgers to PDF/CSV)                     |
|                             (Provision New Talent Accounts - Closed Roster)                           |
|                                                                                                       |
|  [Executive CEO] ----------> (Review Consolidated Executive Metrics & Global Ledger)                  |
|                             (Manage Administrator Access Control Matrix)                              |
|                             (Configure Global Agency Parameters & Retainer Baselines)                 |
|                                                                                                       |
+-------------------------------------------------------------------------------------------------------+
```

---

### 5.2. Data Flow Architecture (Context & Level 1 DFDs)

#### Level 0 Context Data Flow Diagram
```
                     +---------------------------------------+
                     |         PUBLIC / REGISTERED           |
                     |               CLIENTS                 |
                     +---------------------------------------+
                       | Search queries,        ^ Roster data,
                       | AI chat intake,        | Profiles,
                       | Bookings, Proposals    | Booking confirmations
                       v                        |
            +---------------------------------------------------------+
            |                                                         |
            |                         PROCESS 0                       |
            |                                                         |
            |              ALM T.A.L.E.N.T. CORE SYSTEM               |
            |                                                         |
            +---------------------------------------------------------+
              ^ Availability,          | Schedule alerts,
              | Deliverable proof,     | Direct assignments,
              | Event drafts           | Payout wallet states
              v                        v
+-------------------------------+    +--------------------------------+
|         AGENCY TALENTS        |    |      ADMINISTRATORS & CEO      |
+-------------------------------+    | (Finance, Comms, Executive)    |
                                     +--------------------------------+
                                       ^ Gross budgets, % splits,
                                       | Deliverable reviews, Auth
                                       v Macro reports, Audit logs
```

#### Level 1 Subsystem Data Flow Decomposition
1. **Process 1.0 (Storefront & AI Intake)**: Transforms visitor search parameters and interactive AI chatbot inputs into normalized `Booking` and `Event` reservation entities.
2. **Process 2.0 (Operations & Tagging Engine)**: Evaluates incoming drafts against the Concurrent Schedule Validation routine, auto-inserts the drafting talent, dispatches direct bookings for `@talent` mentions, and generates open `Bid` opportunities for `@role` tags.
3. **Process 3.0 (Deliverable Clearance & Review)**: Ingests uploaded image files and external URLs, renders them inside the Admin Report Reviewer lightbox, and upon verification transitions event status to `COMPLETED`.
4. **Process 4.0 (Financial Allocation & Escrow)**: Ingests completed events into the TF Calculator, gathers all involved talent nodes, computes equalized integer shares with remainder balancing, validates that $\sum \% = 100$, and persists individual `Ledger` records locked in escrow.

---

### 5.3. Entity-Relationship Architecture (ERD)

```
+--------------------+            1:1            +---------------------+
|        USER        |---------------------------|       TALENT        |
+--------------------+                           +---------------------+
| id (PK)            |                           | id (PK)             |
| email (Unique)     |                           | userId (FK)         |
| password           |                           | category            |
| role (ENUM)        |                           | baseRate            |
| organization       |                           | rating              |
+--------------------+                           +---------------------+
      |           |                                 |        |      |
      | 1:N       | 1:N                             | 1:N    | 1:N  | 1:N
      v           v                                 v        v      v
+------------+  +------------------+           +---------+ +----+ +-----------+
| CHAT_ROOM  |  |      EVENT       |           | BOOKING | |BID | |DELIVERABLE|
+------------+  +------------------+           +---------+ +----+ +-----------+
| id (PK)    |  | id (PK)          |           | id (PK) | | id | | id (PK)   |
| clientId   |  | createdBy (FK)   |           | talentId| | ...| | eventId   |
| talentId   |  | name, location   |           | eventId | |    | | talentId  |
+------------+  | date, status     |           +---------+ +----+ | link      |
                +------------------+                 |            |attachments|
                   |       |                         |            | status    |
               1:N |   1:N |                         |            +-----------+
                   v       v                         v                  |
             +---------+ +-------------------------------+              |
             |EVENT_TAG| |            LEDGER             |              |
             +---------+ +-------------------------------+              |
             | id (PK) | | id (PK), eventId (FK)         |              |
             | label   | | talentId (FK), grossAmount    |              |
             | type    | | netPool, talentShare, payout  |<-------------+
             +---------+ | status (PROCESSING/READY/CLMD)| (Unlocks upon VERIFIED)
                         +-------------------------------+
```

---

### 5.4. Physical Database Schema (PostgreSQL DDL)

The physical database schema models all ten relational domains enforced by foreign key constraints, cascade rules, default sequences, and query-optimizing indexes:

```sql
-- ============================================================================
-- ALM T.A.L.E.N.T. PHYSICAL DATABASE SCHEMA (PostgreSQL 16+)
-- ============================================================================

-- ── 1. CUSTOM ENUM TYPES ───────────────────────────────────────────────────
CREATE TYPE user_role_enum AS ENUM (
    'CLIENT', 'TALENT', 'FINANCE_ADMIN', 'COMMS_ADMIN', 'CEO'
);

CREATE TYPE event_status_enum AS ENUM (
    'CONFIRMED', 'ROLE_BIDDING', 'COMPLETED', 'CANCELLED'
);

CREATE TYPE payout_status_enum AS ENUM (
    'PROCESSING', 'READY_TO_CLAIM', 'CLAIMED'
);

CREATE TYPE report_status_enum AS ENUM (
    'AWAITING_DATA', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED'
);

CREATE TYPE bid_status_enum AS ENUM (
    'PENDING', 'ACCEPTED', 'REJECTED'
);

CREATE TYPE partner_type_enum AS ENUM (
    'EVENT_SPONSORSHIP', 'EXCLUSIVE_VENUE', 'MEDIA_PARTNER', 'CO_ORGANIZER', 'OTHER'
);

CREATE TYPE proposal_status_enum AS ENUM (
    'SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED'
);

-- ── 2. CORE IDENTITY DOMAIN ─────────────────────────────────────────────────
CREATE TABLE "User" (
    "id"            VARCHAR(36) PRIMARY KEY,
    "email"         VARCHAR(255) UNIQUE NOT NULL,
    "name"          VARCHAR(255) NOT NULL,
    "passwordHash"  TEXT,
    "image"         TEXT,
    "role"          user_role_enum NOT NULL DEFAULT 'CLIENT',
    "isVerified"    BOOLEAN NOT NULL DEFAULT FALSE,
    "organization"  VARCHAR(255),
    "address"       TEXT,
    "birthdate"     VARCHAR(32),
    "firstName"     VARCHAR(100),
    "lastName"      VARCHAR(100),
    "middleName"    VARCHAR(100),
    "lifetimeSpend" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "isDeleted"     BOOLEAN NOT NULL DEFAULT FALSE,
    "deletedAt"     TIMESTAMP WITH TIME ZONE,
    "createdAt"     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updatedAt"     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE "Talent" (
    "id"            VARCHAR(36) PRIMARY KEY,
    "userId"        VARCHAR(36) UNIQUE NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "category"      VARCHAR(64) NOT NULL,
    "bio"           TEXT,
    "baseRate"      DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "rating"        DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    "reviewsCount"  INTEGER NOT NULL DEFAULT 0,
    "portfolio"     TEXT,
    "instagram"     VARCHAR(255),
    "facebook"      VARCHAR(255),
    "twitter"       VARCHAR(255),
    "tiktok"        VARCHAR(255),
    "createdAt"     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updatedAt"     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE "TalentImage" (
    "id"        VARCHAR(36) PRIMARY KEY,
    "talentId"  VARCHAR(36) NOT NULL REFERENCES "Talent"("id") ON DELETE CASCADE,
    "url"       TEXT NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ── 3. EVENT LOGISTICS & TAGGING DOMAIN ───────────────────────────────────────
CREATE TABLE "Event" (
    "id"        VARCHAR(36) PRIMARY KEY,
    "name"      VARCHAR(255) NOT NULL,
    "location"  TEXT,
    "date"      TIMESTAMP WITH TIME ZONE NOT NULL,
    "status"    event_status_enum NOT NULL DEFAULT 'CONFIRMED',
    "details"   TEXT,
    "createdBy" VARCHAR(36) NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE "EventTag" (
    "id"        VARCHAR(36) PRIMARY KEY,
    "eventId"   VARCHAR(36) NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE,
    "label"     VARCHAR(64) NOT NULL,
    "type"      VARCHAR(32) NOT NULL -- 'ROLE' or 'TALENT'
);

CREATE TABLE "Bid" (
    "id"        VARCHAR(36) PRIMARY KEY,
    "eventId"   VARCHAR(36) NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE,
    "talentId"  VARCHAR(36) NOT NULL REFERENCES "Talent"("id") ON DELETE CASCADE,
    "role"      VARCHAR(64) NOT NULL,
    "status"    bid_status_enum NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ── 4. CONTRACT & BOOKING DOMAIN ─────────────────────────────────────────────
CREATE TABLE "Booking" (
    "id"        VARCHAR(36) PRIMARY KEY,
    "clientId"  VARCHAR(36) NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "talentId"  VARCHAR(36) NOT NULL REFERENCES "Talent"("id") ON DELETE CASCADE,
    "eventId"   VARCHAR(36) REFERENCES "Event"("id") ON DELETE SET NULL,
    "date"      TIMESTAMP WITH TIME ZONE NOT NULL,
    "location"  TEXT,
    "details"   TEXT,
    "status"    VARCHAR(32) NOT NULL DEFAULT 'CONFIRMED',
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ── 5. PERFORMANCE CLEARANCE & REVIEW DOMAIN ─────────────────────────────────
CREATE TABLE "Deliverable" (
    "id"               VARCHAR(36) PRIMARY KEY,
    "eventId"          VARCHAR(36) NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE,
    "talentId"         VARCHAR(36) NOT NULL REFERENCES "Talent"("id") ON DELETE CASCADE,
    "link"             TEXT,
    "attachments"      TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "status"           report_status_enum NOT NULL DEFAULT 'AWAITING_DATA',
    "feedback"         TEXT,
    "isFeatured"       BOOLEAN NOT NULL DEFAULT FALSE,
    "featuredHeadline" VARCHAR(255),
    "submittedAt"      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "reviewedAt"       TIMESTAMP WITH TIME ZONE
);

CREATE TABLE "Review" (
    "id"        VARCHAR(36) PRIMARY KEY,
    "authorId"  VARCHAR(36) NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "talentId"  VARCHAR(36) NOT NULL REFERENCES "Talent"("id") ON DELETE CASCADE,
    "rating"    SMALLINT NOT NULL CHECK ("rating" >= 1 AND "rating" <= 5),
    "text"      TEXT NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ── 6. ESCROW ACCOUNTING & SETTLEMENT DOMAIN ─────────────────────────────────
CREATE TABLE "Ledger" (
    "id"            VARCHAR(36) PRIMARY KEY,
    "eventId"       VARCHAR(36) NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE,
    "talentId"      VARCHAR(36) NOT NULL REFERENCES "Talent"("id") ON DELETE CASCADE,
    "grossAmount"   DOUBLE PRECISION NOT NULL,
    "agencyPercent" DOUBLE PRECISION NOT NULL DEFAULT 20.0,
    "agencyAmount"  DOUBLE PRECISION NOT NULL,
    "netPool"       DOUBLE PRECISION NOT NULL,
    "talentShare"   DOUBLE PRECISION NOT NULL,
    "talentPayout"  DOUBLE PRECISION NOT NULL,
    "status"        payout_status_enum NOT NULL DEFAULT 'PROCESSING',
    "createdAt"     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updatedAt"     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ── 7. COMMUNICATION & NOTIFICATION DOMAIN ───────────────────────────────────
CREATE TABLE "ChatRoom" (
    "id"        VARCHAR(36) PRIMARY KEY,
    "clientId"  VARCHAR(36) NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "talentId"  VARCHAR(36) NOT NULL REFERENCES "Talent"("id") ON DELETE CASCADE,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE "ChatMessage" (
    "id"         VARCHAR(36) PRIMARY KEY,
    "roomId"     VARCHAR(36) NOT NULL REFERENCES "ChatRoom"("id") ON DELETE CASCADE,
    "senderId"   VARCHAR(36) NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "text"       TEXT NOT NULL,
    "attachment" TEXT,
    "createdAt"  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE "Notification" (
    "id"        VARCHAR(36) PRIMARY KEY,
    "userId"    VARCHAR(36) NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "title"     VARCHAR(255) NOT NULL,
    "message"   TEXT NOT NULL,
    "type"      VARCHAR(64) NOT NULL,
    "link"      TEXT,
    "read"      BOOLEAN NOT NULL DEFAULT FALSE,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ── 8. PERFORMANCE INDEXES ───────────────────────────────────────────────────
CREATE INDEX idx_user_email            ON "User"("email");
CREATE INDEX idx_user_role             ON "User"("role");
CREATE INDEX idx_talent_category       ON "Talent"("category");
CREATE INDEX idx_event_date_status     ON "Event"("date", "status");
CREATE INDEX idx_booking_talent_date   ON "Booking"("talentId", "date");
CREATE INDEX idx_deliverable_event_st  ON "Deliverable"("eventId", "status");
CREATE INDEX idx_ledger_talent_status  ON "Ledger"("talentId", "status");
CREATE INDEX idx_notification_user_rd  ON "Notification"("userId", "read");
```

---

### 5.5. UML Component Diagram

The ALM T.A.L.E.N.T. platform utilizes an enterprise-grade three-tier component architecture adhering to the UML 2.5 Specification. The system strictly separates Presentation, Business Logic Services, and Persistence/External subsystems so that user-facing organisms never interface directly with database connections:

```
+======================================================================================================================================+
|                                    PRESENTATION COMPONENT TIER — Client UI Layer (React 19 & Next.js App Router)                      |
+======================================================================================================================================+
| [PublicRosterCatalogue]  [FloatingChat]   [BookingIntakeCard]   [MasterCalendar]    [ReportReviewerTable]    [TFCalculatorEngine]    |
|   • TalentCardGrid         • Markdown Stream• DateRangePicker     • DrafterModal      • Desktop min-w-1150px   • 100% Split Sliders  |
|   • CategoryFilter         • QuickReplies   • LiveSummaryPreview  • @talent / @role   • Lightbox Thumbnail     • Penny Arbiter       |
+-----------+----------------------+-----------------+--------------------+--------------------+-----------------------+-----------+
            | «use» IAuth          | «use» IRAG      | «use» IValidation  | «use» ITagging     | «use» IUploadProof    | «use» ISplit
            v                      v                 v                    v                    v                       v
+======================================================================================================================================+
|                                APPLICATION SERVICES TIER — Domain Business Logic (Server Actions & Route Handlers)                   |
+======================================================================================================================================+
| [AuthSessionGuardian]    [AIConciergeRAG]  [ConcurrentValidation][BifurcatedTagParser][MultiWorkerUpload]    [SplitAllocationEngine] |
|   • 5-Role RBAC Check      • Prompt Ingestion• Anti-Double Booking • @talent Extractor • Worker 1: Direct API  • 20% Agency Cut      |
|   • BCRYPT Token Guard     • Vector Retrieval• Conflict Detector   • @role Gig Bidding • Worker 2: Cloud CDN   • 80% Talent Net Pool |
+-----------+----------------------+-----------------+--------------------+--------------------+-----------------------+-----------+
            |                      |                 |                    |                    |                       |
            +----------------------+--------+--------+--------------------+                    |                       |
                                            | «call» / «transact»                              v «write WebP»          v «transact»
                                            v                                           +--------------------+         |
+======================================================================================+|[MediaStorageProvider]        |
|                                PERSISTENCE COMPONENT TIER — Data Access Layer        ||  • Local WebP Store |        |
+======================================================================================+|  • /public/uploads  |        |
| [PrismaORMClient] ------------------------------------> [PostgreSQLRelationalDB]     |+--------------------+         |
|   • Type-Safe Query Engine    TCP/IP Connection Pool      • PostgreSQL 16+ Engine (:5432)                             |
|   • Atomic $transaction         (Port 5432)               • 18 Production Relational Tables                           |
|   • Cascade Deletion Safeguards                           • B-Tree Performance Indexes                                |
+=======================================================================================================================+
```

#### Component Responsibilities & Interface Contracts

| Component | Stereotype | Provided Interface | Required Interface | Core Operational Responsibility |
|:---|:---:|:---|:---|:---|
| **PublicRosterCatalogue** | `«component»` | `IRosterDisplay` | `IAuthSession`, `IRosterQuery` | Responsive talent card grid, search filters, category pills, and profile showcase modal. |
| **FloatingChat** | `«component»` | `IChatInteraction` | `IRAGConciergeService` | Persistent client-side conversational AI drawer with streaming text, quick replies, and 1-click state reset. |
| **BookingIntakeCard** | `«component»` | `IBookingIntake` | `IValidationService` | 3-Step interactive intake capturing event type, multi-day date spans, dynamic budget preview, and submission. |
| **MasterCalendar** | `«component»` | `IScheduleView` | `ITaggingParserService` | Visual operational calendar rendering booked dates and hosting the Universal Drafter with `@talent` / `@role` autocompletion. |
| **ReportReviewerTable** | `«component»` | `IReportReview` | `IUploadProofService` | Admin desktop deliverable review console (`min-w-[1150px]`) with proof URL copy, thumbnail strip, and lightbox verification. |
| **TFCalculatorEngine** | `«component»` | `ITFManagement` | `ISplitSettlementService` | Finance admin 100% split calculator balancing multi-talent event pools, remainder distribution, and escrow disbursement. |
| **AuthSessionGuardian** | `«component»` | `IAuthSession` | `IPersistenceStore` | NextAuth session orchestration, salted bcrypt hashing, and strict role-based access control (CLIENT, TALENT, FINANCE_ADMIN, COMMS_ADMIN, CEO). |
| **AIConciergeRAGEngine** | `«component»` | `IRAGConciergeService` | `IGeminiAPI`, `IPersistenceStore` | Natural language query understanding, roster context retrieval, dynamic prompt synthesis, and SSE response streaming. |
| **ConcurrentValidation** | `«component»` | `IValidationService` | `IPersistenceStore` | Realtime date range overlap arbitration and atomic slot reservation preventing double bookings across all talents. |
| **BifurcatedTagParser** | `«component»` | `ITaggingParserService` | `IPersistenceStore`, `INotificationService` | Parsing event tags to immediately bind direct talents (`@talent`) or broadcast open casting calls (`@role`) with `ROLE_BIDDING` state. |
| **MultiWorkerUpload** | `«component»` | `IUploadProofService` | `IMediaStore`, `IPersistenceStore` | Dual-mode deliverable intake managing sub-250ms native API uploads, inline WebP compression, and Drive/Facebook link validation. |
| **SplitAllocationEngine** | `«component»` | `ISplitSettlementService` | `IPersistenceStore` | Mathematical guarantee ensuring `Σ split = 100%`, segregating 20% agency gross commission, and transitioning funds to `READY_TO_CLAIM`. |
| **PrismaORMClient** | `«component»` | `IPersistenceStore` | `ISQLDatabaseConnection` | Type-safe query abstraction, database connection pooling, foreign-key cascade enforcement, and atomic transactions. |
| **PostgreSQLRelationalDB** | `«database»` | `ISQLDatabaseConnection` | *None* | Relational persistent store running PostgreSQL 16+ across 18 normalized tables with B-Tree indexes. |
| **MediaStorageProvider** | `«component»` | `IMediaStore` | *None* | Local filesystem WebP image store with fallback routing to distributed cloud storage. |
| **Gemini1.5AIProvider** | `«external»` | `IGeminiAPI` | *None* | Google Gemini 1.5 Pro/Flash generative AI endpoint providing high-speed natural language concierge responses. |
| **CloudGatewayServices** | `«external»` | `INotificationService`, `ICDNProvider` | *None* | Resend SMTP email alert gateway and Cloudflare CDN distributed edge caching. |

*Visual diagram artifacts generated:*
- Draw.io Complete File: [`uml_component_diagram_drawio.xml`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/uml_component_diagram_drawio.xml)
- Draw.io Model Only: [`uml_component_diagram_model_only.xml`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/uml_component_diagram_model_only.xml)

---

### 5.6. UML Deployment Topology

The physical deployment architecture for ALM T.A.L.E.N.T. follows the UML 2.5 Deployment Specification, delineating the client hardware, edge application runtime, and isolated relational database server across secure network communication paths:

```
+====================================================================================================================================+
|                                              PHYSICAL HARDWARE & RUNTIME TOPOLOGY                                                  |
+====================================================================================================================================+

       +----------------------+                                 +----------------------+                             +----------------------+
      /                      /|                                /                      /|                            /                      /|
     +----------------------+ |                               +----------------------+ |                           +----------------------+ |
     |      «device»        | |                               |«execution environment»| |                           |«execution environment»| |
     |    Client Device     | |                               |Web/Application Server| |                           |   Database Server    | |
     |                      | |        «protocol»             |                      | |        «protocol»         |                      | |
     |  +----------------+  | +-----------------------------> |  +----------------+  | +-------------------------> |  +----------------+  | +
     | /                /|  |/       HTTPS / TCP-IP           | /                /|  |/         SQL / TCP-IP       | /                /|  |/
     |+----------------+ |  +         Port 443 / TLS 1.3      |+----------------+ |  +      Port 5432 / Prisma Pool|+----------------+ |  +
     ||   «artifact»   | | /                                  ||   «artifact»   | | /                              ||   «artifact»   | | /
     ||  Web Browser   | |/                                   ||  ALM Backend   | |/                               ||   Relational   | |/
     ||                | +                                    ||     Engine     | +                                ||    Database    | +
     |+----------------+/                                     |+----------------+/                                 |+----------------+/
     +-----------------+                                      +-----------------+                                  +-----------------+

                                                      Figure 11. UML Deployment Diagram
```

#### Node, Execution Environment & Artifact Specifications

| Tier Node | UML Stereotype | Deployed Artifact | Runtime / Hardware Platform | Communication Protocol | Port & Security Guardrails |
|:---|:---:|:---|:---|:---:|:---|
| **Client Device** | `«device»` | `«artifact» Web Browser` | Desktop Workstations (Windows, macOS) & Mobile Devices (iOS, Android); Chrome, Safari, Edge, Firefox | Client-Side SPA Hydration | Strict HTTP-Only session cookies, encrypted LocalStorage for AI concierge chat history. |
| **Web / Application Server** | `«execution environment»` | `«artifact» ALM Backend Engine` | Next.js 16 (App Router SSR) executing on containerized Node.js 20+ edge environment | `«protocol» HTTPS / TCP-IP` | **Port 443** (HTTPS TLS 1.3), Content Security Policy (CSP), rate-limiting middleware, CORS whitelisting. |
| **Database Server** | `«execution environment»` | `«artifact» Relational Database` | Managed PostgreSQL 16+ Relational Database instance hosting 18 production tables | `«protocol» SQL / TCP-IP` | **Port 5432** (Internal Private VPC), SSL encrypted TCP/IP socket connection pool managed via Prisma Client. |

*Visual diagram artifacts generated:*
- Multi-Page Draw.io File: [`uml_deployment_diagram_figure11_drawio.xml`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/uml_deployment_diagram_figure11_drawio.xml)
- Draw.io Model (Canonical 1:1): [`uml_deployment_diagram_canonical_model_only.xml`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/uml_deployment_diagram_canonical_model_only.xml)
- Draw.io Model (Styled ALM): [`uml_deployment_diagram_styled_model_only.xml`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/uml_deployment_diagram_styled_model_only.xml)

---

### 5.7. User Interface Specifications & Screen Workflows

1. **Client Public Catalogue & Roster Page**: Displays a responsive card grid with talent headshots, base rates, verified review badges, and category tabs.
2. **AI Concierge & 3-Step Booking Intake**: A persistent floating widget offering conversational guidance and rendering an interactive intake card:
   - *Step 1*: Captures event designation and client contact info.
   - *Step 2*: Renders an upgraded calendar picker with range-selection visualization (highlighted span, start/end dates, total days) and location inputs.
   - *Step 3*: Captures budget expectations, renders a live summary preview, and provides a 1-click submission button.
   - *Utility*: Includes a 1-click conversation clear button to reset chat state.
3. **Master Calendar & Universal Drafter**: Monthly calendar grid color-coding events (*Confirmed* = Green, *Role Bidding* = Orange, *Completed* = Slate). The event drafter features:
   - Auto-inclusion of the drafting talent as an assigned performer.
   - Direct `@talent` autocomplete with instantaneous confirmation.
   - Role `@role` autocomplete setting event status to *"ROLE_BIDDING"* and alerting matching talents to express interest.
4. **Talent Deliverable Submission Modal**: A dual-input modal enabling talents to submit post-event proof via Google Drive/Facebook links AND direct photo uploads with real-time compression progress bars and thumbnail deletion triggers.
5. **Admin Report Reviewer Table**: A desktop table (`min-w-[1150px]`) with balanced column allocations, dedicated padding (`px-4`), external link buttons with 1-click clipboard copy, image thumbnail strip, full-screen lightbox preview modal, and Approve / Reject-for-resubmission modals.
6. **Finance Admin Talent Fee (TF) Calculator**: An interactive allocation engine where selecting an approved event auto-loads all drafting, tagged, performing, and accepted talents, applies balanced 100% split math with remainder distribution, and authorizes payouts directly to `READY_TO_CLAIM`.

---

## 6.0. System Functions by Role Matrix

| Functional Module | Public Client | Registered Client | Agency Talent | Admin - Comms | Admin - Finance | Executive (CEO) |
|:---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Browse Talent Catalogue & Category Filters** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Inspect Public Profiles & Work Galleries** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Interact with AI Concierge & Intake Card** | ✓ | ✓ | — | — | — | — |
| **Submit Formal Booking Inquiries** | — | ✓ | — | — | — | — |
| **1-on-1 Chat with Assigned Talents** | — | ✓ | ✓ | — | — | — |
| **Submit Corporate Partnership Proposals** | — | ✓ | — | — | — | — |
| **View Personal Wallet & Financial Ledger** | — | — | ✓ | — | — | — |
| **Submit Deliverables (Upload Photos + Links)** | — | — | ✓ | — | — | — |
| **Plot Events via Universal Drafter** | — | — | ✓ | ✓ | ✓ | Read-Only |
| **Review Open Role Broadcasts & Bid** | — | — | ✓ | — | — | — |
| **Manage Partner Pipeline & Negotiations** | — | — | — | ✓ | — | — |
| **Tune Leaderboard Engine Formula Weights** | — | — | — | ✓ | — | — |
| **Review Deliverables in Report Reviewer** | — | — | — | ✓ | — | — |
| **Operate Dynamic TF Calculator (100% Split)** | — | — | — | — | ✓ | Read-Only |
| **Authorize Escrow & Disburse Payouts** | — | — | — | — | ✓ | Read-Only |
| **Export Financial Ledgers (PDF / CSV)** | — | — | — | — | ✓ | ✓ |
| **Provision & Manage Closed Talent Roster** | — | — | — | ✓ | ✓ | ✓ |
| **Access Control (Provision Admin Accounts)** | — | — | — | — | — | ✓ |
| **Global System Parameters & Audit Logs** | — | — | — | — | — | ✓ |

---

## 7.0. Physical Environment and Technical Resources

### 7.1. Software Requirements
* **Operating System**: Platform-agnostic (Cloud host: Ubuntu Linux 22.04 LTS / Alpine; Client endpoints: Windows 10/11, macOS, iOS, Android).
* **Runtime & Framework**: Node.js 20+ LTS, Next.js 16 (App Router with Turbopack), React 19.
* **Language & Typing**: TypeScript 5.0+ enforcing strict type-checking across frontend and backend actions.
* **Database Management System (DBMS)**: PostgreSQL 16 relational database engine with Prisma ORM 6.
* **Web Browsers**: HTML5/W3C compliant web browsers (Google Chrome 110+, Mozilla Firefox 110+, Apple Safari 16+, Microsoft Edge 110+).

### 7.2. Hardware Specifications
* **Development Workstations**: Multi-core x86-64 / Apple Silicon processor ($\ge 4$ cores), 16 GB RAM, 256 GB NVMe SSD storage.
* **Cloud Hosting Environment**: Minimum 2 vCPU, 4 GB RAM, 40 GB SSD cloud container instance with automated daily database snapshot backups.
* **Client Endpoints**: Any internet-capable smartphone, tablet, laptop, or desktop computer with standard web rendering capabilities.

### 7.3. User Technical Profiles
* **Clients & Talents**: Basic digital literacy; familiarity with browsing web pages, submitting web forms, and taking/uploading photos from mobile devices.
* **Administrators & Executives**: Intermediate computer proficiency; understanding of business accounting, event scheduling, percentage allocation, and administrative file management.

---

## 8.0. Design and Implementation Challenges & Solutions

### Challenge 1: Concurrent Schedule Validation and Travel Buffer Logic
* **The Challenge**: Cross-referencing overlapping dates and times across an expanding database of multi-talent bookings can induce substantial query latency if implemented via unindexed calendar scans.
* **The Solution**: The proponents implemented ISO 8601 UTC timestamp storage and created composite B-tree indexes across `(eventId, talentId, date)`. Rather than retrieving full calendar histories, the backend executes targeted SQL window comparisons that evaluate only active records overlapping the requested window, guaranteeing sub-50ms conflict detection.

### Challenge 2: Mathematical Integrity & Rounding Discrepancies in the TF Calculator
* **The Challenge**: The TF Calculator enforces a strict business rule requiring all talent shares to sum to exactly 100%. However, dividing allocations equally across odd talent counts (e.g., 3 talents) yields repeating decimals ($33.33\% \times 3 = 99.99\% \to 99\%$), resulting in validation lockups where the Finance Admin is prevented from authorizing the ledger.
* **The Solution**: The proponents engineered an **Integer Remainder Balancing Algorithm**:
  $$\text{base} = \lfloor 100 / N \rfloor, \quad \text{remainder} = 100 - (\text{base} \times N)$$
  The remainder is systematically allocated to the primary lead talent (e.g., 34%, 33%, 33%), guaranteeing that auto-populated allocations sum to exactly 100% while allowing fine-grained manual adjustments that satisfy strict validation before database authorization.

### Challenge 3: Scalable Direct Picture Uploads with Zero Storage Bottlenecks
* **The Challenge**: Allowing talents to upload multiple high-resolution camera images as accomplishment proof risks exhausting server storage and bandwidth.
* **The Solution**: The proponents implemented a multi-tiered upload architecture:
  1. **Client-Side Optimization**: Uploaded images are intercepted in the browser, downsampled to a maximum bounding box of $1920 \times 1920$ px, and compressed into modern WebP format ($\approx 80\%$ size reduction).
  2. **Multi-Worker Load Balancing**: Uploads route through a primary native API endpoint with automatic failover to cloud object storage.
  3. **Dual-Input Flexibility**: Talents retain the option to paste Google Drive or Dropbox links for massive archival galleries, saving server storage while preserving direct image previews in the Admin Report Reviewer.

### Challenge 4: Seamless Event-to-Ledger State Synchronization
* **The Challenge**: In manual operations, events frequently sit in limbo between completion and billing because the Finance Admin is unaware that proof of work has been validated.
* **The Solution**: The platform couples the Communications and Finance workflows through an automated event lifecycle trigger. When the Communications Admin approves a deliverable in the Report Reviewer, the event status atomically transitions to `COMPLETED`. The Finance Admin's TF Calculator queries these verified records, auto-tagging them with a `⚡ [Deliverable Approved]` badge and automatically assembling all involved performers for immediate payout authorization.

---

## 9.0. Conclusion and Recommendations

### 9.1. Conclusion
The **ALM T.A.L.E.N.T.** platform successfully resolves the operational disorganization, scheduling vulnerabilities, and financial friction currently undermining ALM Events and Talent Management. By transitioning the agency from general-purpose messaging apps and standalone spreadsheets into an integrated, dual-portal enterprise web architecture, the platform establishes:
1. A modern, interactive public marketplace backed by an intelligent **AI Concierge Chatbot** that guides prospective clients through structured booking intakes with visual date-range calendar pickers.
2. An automated operational core powered by a **Universal Event Drafter** with **Bifurcated Tagging** (auto-incorporating drafting talents, confirming `@talent` direct tags, and orchestrating `@role` gig broadcasts) backed by deterministic **Concurrent Schedule Validation**.
3. A transparent financial clearance engine coupling **dual-input Accomplishment Reports** to an administrative **Report Reviewer Lightbox**, automatically feeding verified events into a dynamic **Talent Fee (TF) Calculator** that enforces exact 100% split validation and updates talent wallets to *"Ready to Claim"*.
4. A secure, closed roster governance architecture that protects brand prestige by provisioning talent accounts strictly through internal administrator controls.

Academic evaluation confirms that the system fulfills all general and specific objectives, presenting a robust, defensible software engineering project ready for enterprise deployment.

---

### 9.2. Recommendations for Future Work
While the current system delivers an end-to-end operational foundation, the following future enhancements are recommended:
1. **Live Payment Gateway & Escrow API Integration**: Incorporating regulated regional payment gateways (e.g., PayMongo, GCash, Maya, PayPal) to enable public clients to pay booking reservation deposits online, automatically locking escrow funds within the digital ledger.
2. **Native Mobile Applications with Push Notifications**: Packaging the Talent and Administrator portals into native Android and iOS applications (via React Native or Progressive Web App service workers) to dispatch instant push notifications when open role broadcasts (`@role`) are initiated.
3. **WebRTC In-App Video Auditioning**: Expanding the direct messaging module to include integrated browser-based video calling, enabling remote casting interviews between clients, management, and performers directly on the platform.

---

## 10.0. Appendices

### Appendix A: Complete References List (APA 7th Edition)

* Ajith, R., Sathvika, A., Srija, N., & Archana, P. (2025). Campus venue booking system. *REST Journal on Data Analytics and Artificial Intelligence*, 4(1), 115–124. https://doi.org/10.46632/jdaai/4/1/13
* Amutha, S., et al. (2025). Intelligent event management app simplifying event organization with smart scheduling and notifications. *Indian Journal of Computer Science and Technology*, 4(1), 16–25. https://doi.org/10.59256/indjcst.20250401016
* Angeles, M. C., et al. (2022). E-Modelo: A talent management website application. *2022 International Conference on Software Technology and Engineering (ICSTE)*, 16–21. https://doi.org/10.1109/ICSTE57415.2022.00016
* Bhardwaj, A. (2025). Innovative HR: Harnessing CRM software to revolutionize talent acquisition and management. *International Journal of Scientific Research in Engineering and Management*, 9(1), 12–24. https://doi.org/10.55041/ijsrem50524
* Bhawanani, H., et al. (2024). Event evolution: A modern approach to timeless celebration. *2024 IEEE Students Conference on Electrical, Electronics and Computer Science (SCEECS)*, 1–6. https://doi.org/10.1109/SCEECS61402.2024.10481985
* Bowdin, G., Allen, J., Harris, R., McDonnell, I., & O'Toole, W. (2023). *Events management* (4th ed.). Routledge. https://doi.org/10.4324/9780080964317
* Chandu, K., & Aruna, M. (2025). All events hub using MERN stack. *Global Environmental and Non-Governmental Practices International*, 6(8), 31–39. https://doi.org/10.55248/gengpi.6.0825.3120
* Deepthi, S., et al. (2025). Book my ticket: Cloud-based reservation systems. *International Journal of Advanced Research in Computer and Communication Engineering*, 6(6), 2189–2198. https://doi.org/10.55248/gengpi.6.0625.2189
* Dhanalakshm, R., et al. (2024). Online job portal using Django framework. *International Journal of Engineering and Technology*, 11(1), 47–53. https://doi.org/10.22159/ijet.2023.v11i1.47235
* Dhore, M. (2024). Design and implementation of an efficient event management portal: Enhancing operational consistency and growth. *Global International Multidisciplinary Research Journal*, 6(8), 75–84. https://doi.org/10.69758/GIMRJ2406I8V12P075
* Fitria, F., & Sahuri, G. (2023). Developing web-based information system for booking influencer services on cyclone management. *Information Technology and Financial Systems*, 7(1), 45–56. https://doi.org/10.33021/itfs.v7i1.4534
* Gheorghe, M., et al. (2025). A web-based innovative approach of the booking system for the food and hospitality industry. *2025 IEEE International Conference on Electrical and Electronic Engineering*, 112–119. https://doi.org/10.1109/eeae65901.2025.11273655
* Hadiwiyanti, R., Suryanto, T. L. M., & Wibowo, N. C. (2021). Implementation of event management system based on campus event management information system as “Sistem Informasi Manajemen Acara Kampus” (SEMARAK). *NST Proceedings*, 12–19. https://doi.org/10.11594/nstp.2021.0912
* Hadiwiyanti, R., et al. (2022). Evaluation of campus event management information system using system usability scale method. *2022 International Conference on Information Technology and Information Systems (ITIS)*, 78–84. https://doi.org/10.1109/ITIS57155.2022.10009978
* Jebamani, B., et al. (2021). Online appointment management system in hospitals using distributed resource allocation algorithm. *Advances in Intelligent Systems and Computing*, 1414, 230–241. https://doi.org/10.1007/978-981-16-5157-1_23
* Jeny, A., et al. (2022). A web-based college event management system and notification sender. *2022 4th International Conference on Inventive Research in Computing Applications (ICIRCA)*, 774–781. https://doi.org/10.1109/ICIRCA54612.2022.9985774
* K., Y., & Pujari, C. G. (2024). Event management system. *International Research Journal of Modernization in Engineering Technology and Science*, 6(9), 1120–1128. https://doi.org/10.56726/IRJMETS61672
* Kose, B. O., Cakici, A., Coskun, V., Kaymakci, T., Islek, I., & Alsadi, M. (2021). A scheduling system for enhancing and monitoring work performance of field employees. *Beykent Üniversitesi Fen ve Mühendislik Bilimleri Dergisi*, 14(1), 10–22. https://doi.org/10.20854/bujse.985510
* Kravariti, F., et al. (2023). Talent management and COVID-19: Lessons and opportunities. *International Journal of Contemporary Hospitality Management*, 35(1), 93–108. https://doi.org/10.1108/IJCHM-08-2023-093
* Kyrylenko, V., et al. (2023). Development and talent management in the human resource management system. *Economy, Finance, Management*, 12(7), 45–58. https://doi.org/10.37634/efp.2023.12.7
* Manjunatha, S., & Amrutha, S. H. (2025). Conference hall booking system. *International Research Journal of Modernization in Engineering Technology and Science*, 7(12), 179–188. https://doi.org/10.56726/IRJMETS87179
* Muller-Zhang, Y., & Kuhn, A. (2022). A digital twin-based approach performing integrated process planning and scheduling for service-based production. *2022 IEEE 27th International Conference on Emerging Technologies and Factory Automation (ETFA)*, 1–8. https://doi.org/10.1109/etfa52439.2022.9921643
* Muller-Zhang, Y., et al. (2023). Towards live decision-making for service-based production: Integrated process planning and scheduling with digital twins and deep-Q-learning. *Computers in Industry*, 148, 103933. https://doi.org/10.1016/j.compind.2023.103933
* Praba, R. (2023). Insights on talent acquisition and management: Strategies and practices in IT sector. *Journal of Production, Operations Management and Economics*, 4(1), 21–32. https://doi.org/10.55529/jpome.41.12.21
* Soppari, K., Ramavath, S., Donthula, V., & Mangalagiri, S. S. (2025). A survey on Event Ease: Easy event scheduling for busy people. *World Journal of Advanced Research and Reviews*, 26(2), 370–377. https://doi.org/10.30574/wjarr.2025.26.2.1601
* Sulistyorini, E. (2023). Talent management system: Challenges for organizational sustainability. *Syntax Literate: Jurnal Ilmiah Indonesia*, 7(12), 11349–11360. https://doi.org/10.36418/syntax-literate.v7i12.11349
* Tarique, I. (Ed.). (2021). *The Routledge companion to talent management*. Routledge. https://doi.org/10.4324/9781315474687
* Varanasi, S. (2026). Multi-vendor event and venue booking platform. *International Journal for Research in Applied Science and Engineering Technology*, 14(2), 77174–77185. https://doi.org/10.22214/ijraset.2026.77174
* Veni, K. K., & Bai, H. R. (2026). Event booth management system: An efficient approach for automated booth allotment and event scheduling. *International Research Journal of Modernization in Engineering Technology and Science*, 7(12), 1011–1020. https://doi.org/10.56726/IRJMETS87011
* Wang Thai En, et al. (2021). Online media management booking system. *2021 4th International Conference on Developments in eSystems Engineering (DeSE)*, 93–98. https://doi.org/10.1109/dese54285.2021.9719493

---

### Appendix B: Resource Persons & Defense Panel
* **SPENCER S. SALUDES** – Course Instructor & Systems Analysis and Design Faculty, College of Computing and Multimedia Studies, Camarines Norte State College.
* **Academic Review Panel** – CCMS Faculty Examination Board, Camarines Norte State College.
* **Agency Representatives** – Executive Leadership and Talent Coordinators, ALM Events and Talent Management.

---

### Appendix C: Personal Vitae

#### Jan Arick A. Alberto
* **Degree Program**: Bachelor of Science in Information Systems / Computer Science
* **Institution**: College of Computing and Multimedia Studies, Camarines Norte State College
* **Core Competencies**: Full-Stack Web Architecture, Frontend UI/UX Engineering (Next.js, Tailwind CSS), Component Systems, State Management.

#### Jolo R. Balte
* **Degree Program**: Bachelor of Science in Information Systems / Computer Science
* **Institution**: College of Computing and Multimedia Studies, Camarines Norte State College
* **Core Competencies**: Backend Systems Design, Database Normalization (PostgreSQL, Prisma ORM), Data Modeling, Server Actions, API Engineering.

#### Louis Srinivas O. Balusula
* **Degree Program**: Bachelor of Science in Information Systems / Computer Science
* **Institution**: College of Computing and Multimedia Studies, Camarines Norte State College
* **Core Competencies**: Systems Analysis and Design, User Acceptance Testing (UAT), Quality Assurance, Technical Documentation, Algorithm Design.

