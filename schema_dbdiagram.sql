-- ============================================================================
-- ALM T.A.L.E.N.T. — Physical Database Schema (PostgreSQL DDL)
-- Compatible with dbdiagram.io: Click 'Import' -> 'Import from PostgreSQL'
-- ============================================================================

CREATE TABLE "User" (
  "id" varchar(36) PRIMARY KEY,
  "name" varchar(255) NOT NULL,
  "email" varchar(255) UNIQUE NOT NULL,
  "passwordHash" text,
  "image" text,
  "role" varchar(32) NOT NULL DEFAULT 'CLIENT',
  "isVerified" boolean NOT NULL DEFAULT false,
  "organization" varchar(255),
  "address" text,
  "birthdate" varchar(32),
  "firstName" varchar(100),
  "lastName" varchar(100),
  "middleName" varchar(100),
  "lifetimeSpend" float NOT NULL DEFAULT 0.0,
  "isDeleted" boolean NOT NULL DEFAULT false,
  "deletedAt" timestamp,
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Talent" (
  "id" varchar(36) PRIMARY KEY,
  "userId" varchar(36) UNIQUE NOT NULL,
  "category" varchar(64) NOT NULL,
  "bio" text,
  "baseRate" float NOT NULL DEFAULT 0.0,
  "rating" float NOT NULL DEFAULT 5.0,
  "reviewsCount" int NOT NULL DEFAULT 0,
  "portfolio" text,
  "instagram" varchar(255),
  "facebook" varchar(255),
  "twitter" varchar(255),
  "tiktok" varchar(255),
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "TalentImage" (
  "id" varchar(36) PRIMARY KEY,
  "talentId" varchar(36) NOT NULL,
  "url" text NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Event" (
  "id" varchar(36) PRIMARY KEY,
  "name" varchar(255) NOT NULL,
  "location" text,
  "date" timestamp NOT NULL,
  "status" varchar(32) NOT NULL DEFAULT 'CONFIRMED',
  "details" text,
  "createdBy" varchar(36) NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "EventTag" (
  "id" varchar(36) PRIMARY KEY,
  "eventId" varchar(36) NOT NULL,
  "label" varchar(64) NOT NULL,
  "type" varchar(32) NOT NULL
);

CREATE TABLE "Bid" (
  "id" varchar(36) PRIMARY KEY,
  "eventId" varchar(36) NOT NULL,
  "talentId" varchar(36) NOT NULL,
  "role" varchar(64) NOT NULL,
  "status" varchar(32) NOT NULL DEFAULT 'PENDING',
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Booking" (
  "id" varchar(36) PRIMARY KEY,
  "clientId" varchar(36) NOT NULL,
  "talentId" varchar(36) NOT NULL,
  "eventId" varchar(36),
  "date" timestamp NOT NULL,
  "location" text,
  "details" text,
  "status" varchar(32) NOT NULL DEFAULT 'CONFIRMED',
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Deliverable" (
  "id" varchar(36) PRIMARY KEY,
  "eventId" varchar(36) NOT NULL,
  "talentId" varchar(36) NOT NULL,
  "link" text,
  "attachments" text,
  "status" varchar(32) NOT NULL DEFAULT 'AWAITING_DATA',
  "feedback" text,
  "isFeatured" boolean NOT NULL DEFAULT false,
  "featuredHeadline" varchar(255),
  "submittedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "reviewedAt" timestamp
);

CREATE TABLE "Review" (
  "id" varchar(36) PRIMARY KEY,
  "authorId" varchar(36) NOT NULL,
  "talentId" varchar(36) NOT NULL,
  "rating" int NOT NULL,
  "text" text NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Ledger" (
  "id" varchar(36) PRIMARY KEY,
  "eventId" varchar(36) NOT NULL,
  "talentId" varchar(36) NOT NULL,
  "grossAmount" float NOT NULL,
  "agencyPercent" float NOT NULL DEFAULT 20.0,
  "agencyAmount" float NOT NULL,
  "netPool" float NOT NULL,
  "talentShare" float NOT NULL,
  "talentPayout" float NOT NULL,
  "status" varchar(32) NOT NULL DEFAULT 'PROCESSING',
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "ChatRoom" (
  "id" varchar(36) PRIMARY KEY,
  "clientId" varchar(36) NOT NULL,
  "talentId" varchar(36) NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "ChatMessage" (
  "id" varchar(36) PRIMARY KEY,
  "roomId" varchar(36) NOT NULL,
  "senderId" varchar(36) NOT NULL,
  "text" text NOT NULL,
  "attachment" text,
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Partnership" (
  "id" varchar(36) PRIMARY KEY,
  "clientId" varchar(36) NOT NULL,
  "organisation" varchar(255) NOT NULL,
  "contactPerson" varchar(255) NOT NULL,
  "email" varchar(255) NOT NULL,
  "type" varchar(32) NOT NULL DEFAULT 'OTHER',
  "details" text NOT NULL,
  "status" varchar(32) NOT NULL DEFAULT 'SUBMITTED',
  "submittedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "PartnerRoom" (
  "id" varchar(36) PRIMARY KEY,
  "partnershipId" varchar(36) UNIQUE NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "PartnerMessage" (
  "id" varchar(36) PRIMARY KEY,
  "roomId" varchar(36) NOT NULL,
  "senderId" varchar(36) NOT NULL,
  "text" text,
  "fileUrl" text,
  "fileName" varchar(255),
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "LeaderboardEntry" (
  "id" varchar(36) PRIMARY KEY,
  "talentId" varchar(36) UNIQUE NOT NULL,
  "score" float NOT NULL DEFAULT 0.0,
  "rank" int
);

CREATE TABLE "Notification" (
  "id" varchar(36) PRIMARY KEY,
  "userId" varchar(36) NOT NULL,
  "title" varchar(255) NOT NULL,
  "message" text NOT NULL,
  "type" varchar(64) NOT NULL,
  "link" text,
  "read" boolean NOT NULL DEFAULT false,
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "VerificationCode" (
  "id" varchar(36) PRIMARY KEY,
  "email" varchar(255) NOT NULL,
  "code" varchar(32) NOT NULL,
  "expiresAt" timestamp NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- FOREIGN KEY CONSTRAINTS (EXPLICIT RELATIONS)
-- ============================================================================

-- 1:1 Identity Profile
ALTER TABLE "Talent" ADD FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE;

-- Talent Media
ALTER TABLE "TalentImage" ADD FOREIGN KEY ("talentId") REFERENCES "Talent" ("id") ON DELETE CASCADE;

-- Event Architecture
ALTER TABLE "Event" ADD FOREIGN KEY ("createdBy") REFERENCES "User" ("id") ON DELETE CASCADE;
ALTER TABLE "EventTag" ADD FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE CASCADE;
ALTER TABLE "Bid" ADD FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE CASCADE;
ALTER TABLE "Bid" ADD FOREIGN KEY ("talentId") REFERENCES "Talent" ("id") ON DELETE CASCADE;

-- Booking Domain
ALTER TABLE "Booking" ADD FOREIGN KEY ("clientId") REFERENCES "User" ("id") ON DELETE CASCADE;
ALTER TABLE "Booking" ADD FOREIGN KEY ("talentId") REFERENCES "Talent" ("id") ON DELETE CASCADE;
ALTER TABLE "Booking" ADD FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE SET NULL;

-- Deliverables & Reviews
ALTER TABLE "Deliverable" ADD FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE CASCADE;
ALTER TABLE "Deliverable" ADD FOREIGN KEY ("talentId") REFERENCES "Talent" ("id") ON DELETE CASCADE;
ALTER TABLE "Review" ADD FOREIGN KEY ("authorId") REFERENCES "User" ("id") ON DELETE CASCADE;
ALTER TABLE "Review" ADD FOREIGN KEY ("talentId") REFERENCES "Talent" ("id") ON DELETE CASCADE;

-- Financial Ledger
ALTER TABLE "Ledger" ADD FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE CASCADE;
ALTER TABLE "Ledger" ADD FOREIGN KEY ("talentId") REFERENCES "Talent" ("id") ON DELETE CASCADE;

-- Comms & Messaging
ALTER TABLE "ChatRoom" ADD FOREIGN KEY ("clientId") REFERENCES "User" ("id") ON DELETE CASCADE;
ALTER TABLE "ChatRoom" ADD FOREIGN KEY ("talentId") REFERENCES "Talent" ("id") ON DELETE CASCADE;
ALTER TABLE "ChatMessage" ADD FOREIGN KEY ("roomId") REFERENCES "ChatRoom" ("id") ON DELETE CASCADE;
ALTER TABLE "ChatMessage" ADD FOREIGN KEY ("senderId") REFERENCES "User" ("id") ON DELETE CASCADE;

-- B2B Partnerships
ALTER TABLE "Partnership" ADD FOREIGN KEY ("clientId") REFERENCES "User" ("id") ON DELETE CASCADE;
ALTER TABLE "PartnerRoom" ADD FOREIGN KEY ("partnershipId") REFERENCES "Partnership" ("id") ON DELETE CASCADE;
ALTER TABLE "PartnerMessage" ADD FOREIGN KEY ("roomId") REFERENCES "PartnerRoom" ("id") ON DELETE CASCADE;
ALTER TABLE "PartnerMessage" ADD FOREIGN KEY ("senderId") REFERENCES "User" ("id") ON DELETE RESTRICT;

-- Gamification & Notifications
ALTER TABLE "LeaderboardEntry" ADD FOREIGN KEY ("talentId") REFERENCES "Talent" ("id") ON DELETE CASCADE;
ALTER TABLE "Notification" ADD FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE;

