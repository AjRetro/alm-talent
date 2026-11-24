// src/app/partners/page.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MessageSquare,
  BadgeCheck,
  XCircle,
  Send,
  Paperclip,
  FileText,
  Image as ImageIcon,
  X,
  Loader2,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";

import {
  SectionTransitionStage,
  ScrollProgressBar,
} from "@/components/atoms/SectionTransitionStage";
import { SmoothScroll } from "@/components/atoms/SmoothScroll";
import { LandingAurora } from "@/components/atoms/LandingAurora";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";
import FormattedMessage from "@/components/atoms/FormattedMessage";

import {
  submitInquiry,
  getPartnerPortal,
  getPartnerMessages,
  sendPartnerMessage,
} from "@/actions/communications";
import { uploadSingleImage } from "@/lib/upload-engine";
import { toast } from "sonner";
import { LUXURY_EASE } from "@/lib/motion-config";

// --- TYPES & INTERFACES ---
interface PartnerSender {
  id: string;
  name: string | null;
  image: string | null;
  role: string;
}

interface PartnerMessageItem {
  id: string;
  roomId: string;
  senderId: string;
  text: string | null;
  fileUrl: string | null;
  fileName: string | null;
  createdAt: Date | string;
  sender?: PartnerSender;
}

interface PartnerRoomData {
  id: string;
  partnershipId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  messages: PartnerMessageItem[];
}

interface PartnershipData {
  id: string;
  clientId: string;
  organisation: string;
  contactPerson: string;
  email: string;
  type: "EVENT_SPONSORSHIP" | "EXCLUSIVE_VENUE" | "MEDIA_PARTNER" | "CO_ORGANIZER" | "OTHER";
  details: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "ACCEPTED" | "REJECTED";
  submittedAt: Date | string;
  room?: PartnerRoomData | null;
}

// --- CONSTANTS ---
const TRUST_METRICS = [
  { value: "100%", label: "Verified Credentials" },
  { value: "< 24hr", label: "Booking Response Window" },
  { value: "R.A. 8792", label: "Digital MOA Standard" },
  { value: "24 / 7", label: "Concierge & Legal Access" },
];

const COLLABORATION_CAPABILITIES = [
  {
    numeral: "01",
    tag: "PRIORITY ACCESS",
    title: "Brand & Commercial Campaigns",
    description:
      "Align your enterprise with premier runway models, commercial ambassadors, and digital luminaries for high-conversion national and regional activations.",
    deliverables: [
      "Brand Ambassador Endorsements",
      "High-Fashion Editorial Campaigns",
      "Multi-Platform Digital Syndication",
      "Exclusivity Lockout Windows",
    ],
  },
  {
    numeral: "02",
    tag: "STAGE & AUDIENCE",
    title: "Live Productions & Festivals",
    description:
      "Secure veteran keynote hosts, chart-topping vocalists, and complete glam ensembles for large-scale corporate summits, arena concerts, and gala runways.",
    deliverables: [
      "Keynote Emcee & Gala Hosting",
      "Live Vocalists & Ensemble Acts",
      "Full Runway Show Direction",
      "VIP Protocol & Rider Management",
    ],
  },
  {
    numeral: "03",
    tag: "INSTITUTIONAL SYNDICATION",
    title: "Venues & Media Alliances",
    description:
      "Long-term strategic syndication partnerships with luxury hotel properties, convention centers, fashion weeks, and national broadcasting networks.",
    deliverables: [
      "Venue Residency & Preferred Sourcing",
      "Broadcast & Red Carpet Coverage",
      "Press Junkets & Editorial Placement",
      "Multi-Year Retainer Frameworks",
    ],
  },
];

const ROADMAP_STEPS = [
  {
    step: "01",
    kicker: "PROPOSAL AUDIT",
    title: "Initial Executive Review",
    sla: "< 24hr Turnaround",
    description:
      "Our partnership directorship assesses scope, event timelines, production riders, and corporate requirements against verified roster availability.",
  },
  {
    step: "02",
    kicker: "DIRECT PORTAL CHANNEL",
    title: "Dedicated Communications Hub",
    sla: "Private 1-on-1 Hub",
    description:
      "A confidential communications channel is opened for your organization to refine riders, review rate schedules, and share attachments directly.",
  },
  {
    step: "03",
    kicker: "DUAL-SIGNED EXECUTION",
    title: "R.A. 8792 Electronic MOA",
    sla: "Legally Binding Protection",
    description:
      "Clear, standardized electronic performance contracts with locked financial guarantees, logistics call sheets, and 24/7 on-site protocol oversight.",
  },
];

const PARTNER_TYPE_OPTIONS: Array<{
  value: "EVENT_SPONSORSHIP" | "EXCLUSIVE_VENUE" | "MEDIA_PARTNER" | "CO_ORGANIZER" | "OTHER";
  label: string;
}> = [
  { value: "EVENT_SPONSORSHIP", label: "Event Sponsorship" },
  { value: "EXCLUSIVE_VENUE", label: "Exclusive Venue Partner" },
  { value: "MEDIA_PARTNER", label: "Media & Broadcasting Partner" },
  { value: "CO_ORGANIZER", label: "Co-Organizer & Production House" },
  { value: "OTHER", label: "Other Enterprise Collaboration" },
];

const STATUS_CONFIG: Record<
  "SUBMITTED" | "UNDER_REVIEW" | "ACCEPTED" | "REJECTED",
  {
    label: string;
    color: string;
    bg: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  SUBMITTED: {
    label: "Under Review",
    color: "text-[#71717A]",
    bg: "bg-[#F4F4F5] border-[#E4E4E7]",
    icon: Clock,
  },
  UNDER_REVIEW: {
    label: "Channel Open",
    color: "text-[#18181B]",
    bg: "bg-[#F4F4F5] border-[#18181B]/20",
    icon: MessageSquare,
  },
  ACCEPTED: {
    label: "Accepted & Active",
    color: "text-[#18181B]",
    bg: "bg-[#F4F4F5] border-[#18181B]/30",
    icon: BadgeCheck,
  },
  REJECTED: {
    label: "Declined",
    color: "text-red-600",
    bg: "bg-red-50 border-red-200",
    icon: XCircle,
  },
};

function FileAttachmentPreview({
  fileUrl,
  fileName,
  isMe,
}: {
  fileUrl: string;
  fileName?: string;
  isMe: boolean;
}) {
  const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(fileUrl);
  const isPdf = /\.pdf$/i.test(fileUrl);
  const displayName = fileName || fileUrl.split("/").pop() || "Attachment";

  if (isImage) {
    return (
      <a
        href={fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block mt-2 rounded-xl overflow-hidden border border-[#E4E4E7] hover:opacity-90 transition-opacity"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fileUrl}
          alt={displayName}
          className="max-w-[240px] max-h-[180px] object-cover"
        />
      </a>
    );
  }

  return (
    <a
      href={fileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex items-center gap-2.5 mt-2 px-3 py-2 rounded-xl border transition-colors ${
        isMe
          ? "bg-white/10 border-white/20 text-white hover:bg-white/20"
          : "bg-[#F4F4F5] border-[#E4E4E7] text-[#18181B] hover:bg-[#E4E4E7]"
      }`}
    >
      <div
        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
          isPdf ? "bg-red-100 text-red-600" : "bg-[#E4E4E7] text-[#18181B]"
        }`}
      >
        <FileText className="w-3.5 h-3.5" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold truncate max-w-[160px]">
          {displayName}
        </p>
        <p className="text-[9px] uppercase font-mono tracking-widest opacity-60">
          {isPdf ? "PDF Document" : "Attachment"}
        </p>
      </div>
    </a>
  );
}

export default function PartnershipPage() {
  const { data: session } = useSession();

  // Portal Data State
  const [partnership, setPartnership] = useState<PartnershipData | null>(null);
  const [messages, setMessages] = useState<PartnerMessageItem[]>([]);
  const [showProposalDetails, setShowProposalDetails] = useState(false);
  const [activePortalTab, setActivePortalTab] = useState<"portal" | "form">("portal");

  // Messaging State
  const [messageText, setMessageText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [pendingFile, setPendingFile] = useState<{ url: string; name: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const partnerFileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [formStatus, setFormStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [email, setEmail] = useState("");
  const [partnerType, setPartnerType] = useState<
    "EVENT_SPONSORSHIP" | "EXCLUSIVE_VENUE" | "MEDIA_PARTNER" | "CO_ORGANIZER" | "OTHER"
  >("OTHER");
  const [details, setDetails] = useState("");

  const loadPortalData = useCallback(async (userId: string) => {
    try {
      const res = await getPartnerPortal(userId);
      if (res.success && res.data) {
        setPartnership(res.data as unknown as PartnershipData);
        const roomMessages = (res.data.room?.messages || []) as PartnerMessageItem[];
        setMessages(roomMessages);
      }
    } catch (e) {
      console.error("Failed to load partner portal data", e);
    }
  }, []);

  // Initial load: Asynchronous resolution without synchronous setState inside effect body
  useEffect(() => {
    let active = true;
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (userId) {
      getPartnerPortal(userId)
        .then((res) => {
          if (active && res.success && res.data) {
            setPartnership(res.data as unknown as PartnershipData);
            setMessages((res.data.room?.messages || []) as PartnerMessageItem[]);
          }
        })
        .catch((e) => {
          console.error("Failed to load partner portal data", e);
        });
    }
    return () => {
      active = false;
    };
  }, [session]);

  // Message polling every 3s when channel is active
  const activeRoomId = partnership?.room?.id;
  useEffect(() => {
    if (!activeRoomId) return;

    const interval = setInterval(async () => {
      if (typeof document !== "undefined" && document.hidden) return;
      try {
        const res = await getPartnerMessages(activeRoomId);
        if (res.success && res.data) {
          setMessages(res.data as PartnerMessageItem[]);
        }
      } catch (err) {
        console.error("Error polling messages", err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeRoomId]);

  // Auto-scroll messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handlePartnerFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const res = await uploadSingleImage(file, { endpoint: "partnerChatUploader" });
      if (res.success && res.url) {
        setPendingFile({ url: res.url, name: file.name });
      } else {
        toast.error(res.error || "Upload failed");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      toast.error(msg);
    } finally {
      setIsUploading(false);
      if (partnerFileInputRef.current) partnerFileInputRef.current.value = "";
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasText = messageText.trim();
    const hasFile = Boolean(pendingFile);
    if (!hasText && !hasFile) return;
    if (!partnership?.room?.id) return;

    setIsSending(true);
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) {
      setIsSending(false);
      return;
    }

    try {
      const res = await sendPartnerMessage(
        partnership.room.id,
        userId,
        hasText ? messageText : undefined,
        hasFile ? pendingFile!.url : undefined,
        hasFile ? pendingFile!.name : undefined
      );

      if (res.success) {
        setMessageText("");
        setPendingFile(null);
        const updated = await getPartnerMessages(partnership.room.id);
        if (updated.success && updated.data) {
          setMessages(updated.data as PartnerMessageItem[]);
        }
      } else {
        toast.error(res.error || "Failed to send message.");
      }
    } catch (err: unknown) {
      console.error(err);
      toast.error("Failed to send message.");
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) {
      setErrorMsg("Please sign in to submit a partnership inquiry.");
      toast.error("Authentication required to submit.");
      return;
    }

    const effectiveContact = contactPerson.trim() || session?.user?.name || "";
    const effectiveEmail = email.trim() || session?.user?.email || "";

    if (!effectiveContact || !effectiveEmail || !organisation.trim() || !details.trim()) {
      setErrorMsg("Please complete all required fields.");
      return;
    }

    setFormStatus("submitting");
    setErrorMsg("");

    try {
      const res = await submitInquiry({
        clientId: userId,
        organisation,
        contactPerson: effectiveContact,
        email: effectiveEmail,
        type: partnerType,
        details,
      });

      if (res.success) {
        setFormStatus("success");
        toast.success("Partnership inquiry successfully submitted!");
        await loadPortalData(userId);
      } else {
        setFormStatus("error");
        setErrorMsg(res.error || "Something went wrong.");
        toast.error(res.error || "Submission failed.");
      }
    } catch (err: unknown) {
      setFormStatus("error");
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  const statusCfg = partnership ? STATUS_CONFIG[partnership.status] : null;
  const hasChannel = partnership?.status === "UNDER_REVIEW" || partnership?.status === "ACCEPTED";

  return (
    <SmoothScroll>
      <div className="relative min-h-screen bg-[#FAFAFA] text-[#18181B] overflow-x-clip selection:bg-[#18181B] selection:text-[#FFFFFF]">
        <ScrollProgressBar />
        <Navbar />

        {/* ========================================================
            SECTION 1: EDITORIAL MASTHEAD (Light Room — variant="hero")
            ======================================================== */}
        <SectionTransitionStage variant="hero" id="partners-masthead" className="relative z-10 pt-28 sm:pt-36 pb-16 sm:pb-24">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <LandingAurora />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
            {/* Unboxed Editorial Kicker */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: LUXURY_EASE }}
              className="flex items-center gap-3 mb-6"
            >
              <span className="h-px w-8 bg-[#18181B]" />
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#52525B]">
                ENTERPRISE ECOSYSTEM {"//"} B2B COLLABORATIONS
              </span>
            </motion.div>

            {/* Display Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: LUXURY_EASE, delay: 0.08 }}
              className="text-4xl sm:text-6xl lg:text-7xl font-heading font-black tracking-tight text-[#18181B] leading-[0.98] uppercase max-w-4xl"
            >
              Corporate & Brand{" "}
              <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
                Partnerships.
              </span>
            </motion.h1>

            {/* Executive Subcopy */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: LUXURY_EASE, delay: 0.16 }}
              className="mt-6 text-sm sm:text-base lg:text-lg text-[#52525B] max-w-2xl leading-relaxed"
            >
              Unifying global luxury brands, high-profile event producers, and institutional media networks with verified Filipino luminaries, models, and headline talent. Dual-signed digital MOA framework, guaranteed SLAs, and dedicated concierge execution.
            </motion.p>

            {/* Dual CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: LUXURY_EASE, delay: 0.24 }}
              className="mt-8 sm:mt-10 flex flex-wrap items-center gap-4"
            >
              <a
                href="#inquiry-form"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#18181B] text-[#FFFFFF] hover:bg-[#27272A] text-xs font-mono uppercase tracking-[0.2em] font-bold transition-all shadow-md hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Submit Proposal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              <Link
                href="/roster"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#FFFFFF] text-[#18181B] border border-[#E4E4E7] hover:bg-[#F4F4F5] text-xs font-mono uppercase tracking-[0.2em] font-bold transition-all shadow-sm hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Explore Roster</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#71717A]" />
              </Link>
            </motion.div>

            {/* 4-Column Institutional Trust Metrics Strip */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: LUXURY_EASE, delay: 0.32 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mt-14 sm:mt-20 pt-8 sm:pt-10 border-t border-[#E4E4E7]"
            >
              {TRUST_METRICS.map((metric, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="text-2xl sm:text-4xl font-heading font-black text-[#18181B] tracking-tight">
                    {metric.value}
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.18em] text-[#71717A]">
                    {metric.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </SectionTransitionStage>

        {/* ========================================================
            SECTION 2: COLLABORATION CAPABILITIES (Light Room — variant="spatial-walk")
            ======================================================== */}
        <SectionTransitionStage variant="spatial-walk" id="capabilities" className="relative z-10 py-16 sm:py-24 bg-[#FAFAFA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#18181B]" />
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#52525B]">
                COLLABORATION CAPABILITIES {"//"} ARCHITECTURE
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-heading font-black tracking-tight text-[#18181B] uppercase max-w-3xl">
              Institutional Scale.{" "}
              <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
                Bespoke Execution.
              </span>
            </h2>

            {/* 3-Column Asymmetric Capability Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mt-12 sm:mt-16">
              {COLLABORATION_CAPABILITIES.map((cap, i) => (
                <div
                  key={i}
                  className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-3xl p-8 sm:p-10 relative overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:shadow-xl flex flex-col justify-between group"
                >
                  {/* Subtle Oversized Watermark Numeral */}
                  <span className="absolute -right-3 -bottom-5 text-7xl sm:text-8xl font-heading font-black text-[#18181B]/[0.035] pointer-events-none select-none group-hover:text-[#18181B]/[0.06] transition-colors">
                    {cap.numeral}
                  </span>

                  <div>
                    {/* Hairline Top Rule & Micro-Kicker */}
                    <div className="flex items-center justify-between pb-6 mb-6 border-b border-[#E4E4E7]">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#71717A]">
                        {cap.tag}
                      </span>
                      <span className="text-xs font-mono font-bold text-[#18181B]">
                        {cap.numeral}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-heading font-bold text-[#18181B] tracking-tight uppercase leading-snug mb-3">
                      {cap.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed mb-6">
                      {cap.description}
                    </p>
                  </div>

                  {/* Concrete Deliverable Bullets */}
                  <ul className="space-y-2.5 pt-4 border-t border-[#F4F4F5]">
                    {cap.deliverables.map((deliv, dIdx) => (
                      <li key={dIdx} className="flex items-center gap-2 text-[11px] font-medium text-[#18181B]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#18181B] shrink-0" />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* MONOCHROME TICKER MARQUEE */}
            <div className="w-full bg-[#FAFAFA] py-4 border-y border-[#E4E4E7] overflow-hidden flex whitespace-nowrap relative mt-16 sm:mt-24">
              <div className="flex animate-marquee text-[10px] sm:text-xs font-heading font-bold uppercase tracking-[0.2em] text-[#52525B]">
                <span className="mx-6 sm:mx-10">Corporate Sponsors</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
                <span className="mx-6 sm:mx-10">Media Broadcasters</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
                <span className="mx-6 sm:mx-10">Luxury Venues</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
                <span className="mx-6 sm:mx-10">Brand Activations</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
                <span className="mx-6 sm:mx-10">Fashion Weeks</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
                <span className="mx-6 sm:mx-10">Arena Summits</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
              </div>
              <div
                className="flex animate-marquee text-[10px] sm:text-xs font-heading font-bold uppercase tracking-[0.2em] text-[#52525B]"
                aria-hidden="true"
              >
                <span className="mx-6 sm:mx-10">Corporate Sponsors</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
                <span className="mx-6 sm:mx-10">Media Broadcasters</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
                <span className="mx-6 sm:mx-10">Luxury Venues</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
                <span className="mx-6 sm:mx-10">Brand Activations</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
                <span className="mx-6 sm:mx-10">Fashion Weeks</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
                <span className="mx-6 sm:mx-10">Arena Summits</span>
                <span className="mx-2 text-[#A1A1AA]">✦</span>
              </div>
            </div>
          </div>
        </SectionTransitionStage>

        {/* ========================================================
            SECTION 3: COLLABORATION ROADMAP (Obsidian Theater Room — variant="dark-curtain")
            ======================================================== */}
        <SectionTransitionStage variant="dark-curtain" id="roadmap" className="relative z-10 py-20 sm:py-28 bg-[#18181B] text-[#FFFFFF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-white/40" />
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#A1A1AA]">
                ENGAGEMENT PROTOCOL {"//"} ROADMAP
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-heading font-black tracking-tight text-[#FFFFFF] uppercase max-w-3xl">
              Three Steps to{" "}
              <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-white via-[#D4D4D8] to-[#A1A1AA]">
                Dual-Signed Execution.
              </span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mt-12 sm:mt-16">
              {ROADMAP_STEPS.map((step, idx) => (
                <div
                  key={idx}
                  className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 sm:p-10 hover:border-white/25 transition-all duration-500 group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between pb-6 mb-6 border-b border-white/10">
                      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#A1A1AA]">
                        {step.kicker}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[9px] font-mono font-bold text-white uppercase">
                        {step.sla}
                      </span>
                    </div>

                    <p className="text-4xl sm:text-5xl font-heading font-black text-white/20 mb-3 group-hover:text-white/40 transition-colors">
                      {step.step}
                    </p>

                    <h3 className="text-lg sm:text-xl font-heading font-bold text-white tracking-tight uppercase mb-3">
                      {step.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionTransitionStage>

        {/* ========================================================
            SECTION 4: HIGH-TRUST INQUIRY & PORTAL HUB (Light Room — variant="spatial-walk")
            ======================================================== */}
        <SectionTransitionStage variant="spatial-walk" id="inquiry-form" className="relative z-10 py-20 sm:py-28 bg-[#FAFAFA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header / Mode Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-16">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="h-px w-8 bg-[#18181B]" />
                  <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#52525B]">
                    OFFICIAL DOSSIER {"//"} DIRECT CHANNEL
                  </span>
                </div>
                <h2 className="text-3xl sm:text-5xl font-heading font-black tracking-tight text-[#18181B] uppercase">
                  {partnership ? "Executive Partner Portal" : "Partnership Inquiry"}
                </h2>
              </div>

              {/* Segmented Switcher when user has an active inquiry */}
              {partnership && (
                <div className="inline-flex items-center bg-[#FFFFFF] border border-[#E4E4E7] rounded-full p-1 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setActivePortalTab("portal")}
                    className={`px-4 py-2 rounded-full text-[10px] font-mono uppercase tracking-widest font-bold transition-all ${
                      activePortalTab === "portal"
                        ? "bg-[#18181B] text-white shadow-sm"
                        : "text-[#52525B] hover:text-[#18181B]"
                    }`}
                  >
                    Active Channel
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePortalTab("form")}
                    className={`px-4 py-2 rounded-full text-[10px] font-mono uppercase tracking-widest font-bold transition-all ${
                      activePortalTab === "form"
                        ? "bg-[#18181B] text-white shadow-sm"
                        : "text-[#52525B] hover:text-[#18181B]"
                    }`}
                  >
                    Submit New Proposal
                  </button>
                </div>
              )}
            </div>

            {/* --- VIEW 1: ACTIVE PARTNER PORTAL & CHAT --- */}
            {partnership && activePortalTab === "portal" ? (
              <div className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-3xl overflow-hidden shadow-lg">
                {/* Portal Top Bar */}
                <div className="p-6 sm:p-8 border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-4 bg-[#FAFAFA]">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-lg sm:text-xl font-heading font-bold text-[#18181B] uppercase">
                        {partnership.organisation}
                      </h3>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#71717A] px-2.5 py-0.5 rounded-full bg-[#E4E4E7]">
                        {partnership.type.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="text-xs text-[#52525B] mt-1">
                      Submitted on {new Date(partnership.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {statusCfg && (
                      <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[10px] font-mono uppercase tracking-wider font-bold ${statusCfg.bg} ${statusCfg.color}`}>
                        <statusCfg.icon className="w-3.5 h-3.5" />
                        <span>{statusCfg.label}</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowProposalDetails(!showProposalDetails)}
                      className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#52525B] hover:text-[#18181B] flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E4E4E7] transition-colors"
                    >
                      <span>{showProposalDetails ? "Hide Brief" : "View Brief"}</span>
                      {showProposalDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Collapsible Proposal Brief */}
                <AnimatePresence>
                  {showProposalDetails && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden border-b border-[#E4E4E7] bg-[#FAFAFA]/50"
                    >
                      <div className="p-6 sm:p-8 space-y-4 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <span className="text-[10px] font-mono uppercase tracking-widest text-[#71717A] block mb-0.5">Contact Director:</span>
                            <span className="text-sm font-semibold text-[#18181B]">{partnership.contactPerson}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-mono uppercase tracking-widest text-[#71717A] block mb-0.5">Corporate Email:</span>
                            <span className="text-sm font-semibold text-[#18181B]">{partnership.email}</span>
                          </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#E4E4E7]">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-[#71717A] block mb-1">Project Scope & Scope Overview:</span>
                          <p className="text-sm text-[#52525B] leading-relaxed">{partnership.details}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Main Content: Chat or Under-Review State */}
                {!hasChannel ? (
                  <div className="p-8 sm:p-16 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center mb-4">
                      <Clock className="w-8 h-8 text-[#18181B]" />
                    </div>
                    <h4 className="text-xl sm:text-2xl font-heading font-black text-[#18181B] uppercase tracking-tight">
                      Dossier In Executive Review
                    </h4>
                    <p className="text-xs sm:text-sm text-[#52525B] max-w-md leading-relaxed mt-2">
                      Your partnership proposal has been received. Our agency directors review submissions within 24 hours. Your private communications terminal will automatically unlock once the review is authorized.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col h-[560px]">
                    {/* Live Messages Feed with data-lenis-prevent */}
                    <div
                      data-lenis-prevent
                      className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-4 bg-[#FAFAFA]"
                    >
                      {messages.length === 0 && (
                        <div className="flex items-center justify-center h-full min-h-[160px]">
                          <p className="text-xs text-[#71717A] font-mono uppercase tracking-wider text-center">
                            Channel is officially open. Send a message to coordinate with the ALM team.
                          </p>
                        </div>
                      )}

                      {messages.map((msg) => {
                        const userId = (session?.user as { id?: string } | undefined)?.id;
                        const isMe = msg.senderId === userId;
                        return (
                          <div
                            key={msg.id}
                            className={`flex items-end gap-2.5 ${isMe ? "justify-end" : "justify-start"}`}
                          >
                            {!isMe && (
                              <div className="w-8 h-8 rounded-full bg-[#18181B] text-white flex items-center justify-center text-[10px] font-heading font-black shrink-0">
                                ALM
                              </div>
                            )}

                            <div
                              className={`max-w-[75%] rounded-2xl p-4 text-xs font-medium leading-relaxed shadow-sm ${
                                isMe
                                  ? "bg-[#18181B] text-white rounded-br-none"
                                  : "bg-[#FFFFFF] text-[#18181B] rounded-bl-none border border-[#E4E4E7]"
                              }`}
                            >
                              {msg.text && <FormattedMessage content={msg.text} isMe={isMe} />}
                              {msg.fileUrl && (
                                <FileAttachmentPreview
                                  fileUrl={msg.fileUrl}
                                  fileName={msg.fileName || undefined}
                                  isMe={isMe}
                                />
                              )}
                              <p
                                className={`text-[9px] mt-2 font-mono ${
                                  isMe ? "text-white/60" : "text-[#71717A]"
                                }`}
                              >
                                {new Date(msg.createdAt).toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={bottomRef} />
                    </div>

                    {/* Pending File Attachment Pill */}
                    <AnimatePresence>
                      {pendingFile && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          className="px-6 py-2.5 bg-[#FFFFFF] border-t border-[#E4E4E7] flex items-center gap-3 shrink-0"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#F4F4F5] flex items-center justify-center shrink-0">
                            {/\.(jpg|jpeg|png|gif|webp)$/i.test(pendingFile.url) ? (
                              <ImageIcon className="w-4 h-4 text-[#18181B]" />
                            ) : (
                              <FileText className="w-4 h-4 text-[#18181B]" />
                            )}
                          </div>
                          <p className="text-xs font-bold text-[#18181B] flex-1 truncate">
                            {pendingFile.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => setPendingFile(null)}
                            className="w-6 h-6 rounded-full bg-[#F4F4F5] flex items-center justify-center hover:bg-[#E4E4E7] transition-colors"
                          >
                            <X className="w-3.5 h-3.5 text-[#18181B]" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Chat Input Bar */}
                    <form
                      onSubmit={handleSendMessage}
                      className="p-4 sm:p-6 border-t border-[#E4E4E7] bg-[#FFFFFF] flex items-center gap-3 shrink-0"
                    >
                      <input
                        type="file"
                        ref={partnerFileInputRef}
                        onChange={handlePartnerFileUpload}
                        accept="image/*,application/pdf"
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => partnerFileInputRef.current?.click()}
                        disabled={isUploading}
                        title="Attach File"
                        className="w-11 h-11 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center hover:bg-[#E4E4E7] transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        {isUploading ? (
                          <Loader2 className="w-4 h-4 text-[#18181B] animate-spin" />
                        ) : (
                          <Paperclip className="w-4 h-4 text-[#52525B]" />
                        )}
                      </button>

                      <input
                        type="text"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder={pendingFile ? "Add a file caption..." : "Type an executive message..."}
                        className="flex-1 bg-[#FAFAFA] border border-[#E4E4E7] rounded-2xl px-5 py-3 text-sm text-[#18181B] placeholder-[#71717A] focus:outline-none focus:border-[#18181B] transition-colors"
                      />

                      <button
                        type="submit"
                        disabled={isSending || isUploading || (!messageText.trim() && !pendingFile)}
                        className="w-11 h-11 bg-[#18181B] text-white rounded-2xl flex items-center justify-center hover:bg-[#27272A] hover:scale-105 active:scale-95 transition-all shadow-md disabled:opacity-40 disabled:hover:scale-100 shrink-0 cursor-pointer"
                      >
                        {isSending ? (
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            ) : (
              /* --- VIEW 2: HIGH-TRUST 2-COLUMN INQUIRY FORM --- */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-start">
                {/* LEFT COLUMN: ENGAGEMENT BRIEF & SLA ASSURANCES (5 cols) */}
                <div className="lg:col-span-5 space-y-8">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] uppercase tracking-tight leading-tight">
                      Executive Inquiry &{" "}
                      <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
                        Co-Production.
                      </span>
                    </h3>
                    <p className="mt-4 text-xs sm:text-sm text-[#52525B] leading-relaxed">
                      Direct channel to ALM&apos;s Senior Talent Directors and Legal Counsel. Complete the initial dossier to initiate your formal review.
                    </p>
                  </div>

                  {/* Trust Pillar List */}
                  <div className="space-y-4">
                    <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#FFFFFF] border border-[#E4E4E7]">
                      <div className="w-8 h-8 rounded-xl bg-[#F4F4F5] flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4 text-[#18181B]" />
                      </div>
                      <div>
                        <p className="text-xs font-heading font-bold text-[#18181B] uppercase tracking-tight">
                          24-Hour Review Window
                        </p>
                        <p className="text-[11px] text-[#52525B] mt-0.5 leading-relaxed">
                          Submissions receive personal review from agency directorship with confirmed availability indicators.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#FFFFFF] border border-[#E4E4E7]">
                      <div className="w-8 h-8 rounded-xl bg-[#F4F4F5] flex items-center justify-center shrink-0">
                        <FileCheck2 className="w-4 h-4 text-[#18181B]" />
                      </div>
                      <div>
                        <p className="text-xs font-heading font-bold text-[#18181B] uppercase tracking-tight">
                          R.A. 8792 Digital MOA Framework
                        </p>
                        <p className="text-[11px] text-[#52525B] mt-0.5 leading-relaxed">
                          Standardized dual-signed electronic agreements with transparent fee brackets and rider provisions.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#FFFFFF] border border-[#E4E4E7]">
                      <div className="w-8 h-8 rounded-xl bg-[#F4F4F5] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4 text-[#18181B]" />
                      </div>
                      <div>
                        <p className="text-xs font-heading font-bold text-[#18181B] uppercase tracking-tight">
                          Strict Confidentiality & NDA
                        </p>
                        <p className="text-[11px] text-[#52525B] mt-0.5 leading-relaxed">
                          Proprietary campaign briefs and rider specifics remain restricted to designated agency executives.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Institutional Support Card */}
                  <div className="p-6 rounded-3xl bg-[#18181B] text-white space-y-2">
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#A1A1AA]">
                      CONCIERGE DESK {"//"} DIRECT ESCALATION
                    </p>
                    <p className="text-xs text-[#E4E4E7] leading-relaxed">
                      Need urgent summit booking or bespoke talent exclusivity lockouts?
                    </p>
                    <p className="text-xs font-mono font-bold text-white pt-2">
                      partners@almtalent.com
                    </p>
                  </div>
                </div>

                {/* RIGHT COLUMN: ARCHITECTURAL FORM CARD (7 cols) */}
                <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E4E4E7] rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xl">
                  {formStatus === "success" ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center">
                      <div className="w-16 h-16 rounded-full bg-[#18181B] text-white flex items-center justify-center mb-6">
                        <CheckCircle2 className="w-8 h-8 text-white" />
                      </div>
                      <h4 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] uppercase tracking-tight">
                        Dossier Successfully Logged
                      </h4>
                      <p className="text-xs sm:text-sm text-[#52525B] max-w-sm mt-3 leading-relaxed">
                        Your partnership proposal has been submitted directly to the ALM directorship. Our team will review your specifications within 24 hours.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFormStatus("idle");
                          setActivePortalTab("portal");
                        }}
                        className="mt-8 px-8 py-3.5 rounded-full bg-[#18181B] text-white text-xs font-mono uppercase tracking-widest font-bold hover:bg-[#27272A] transition-all hover:scale-[1.02]"
                      >
                        Open Active Channel
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      {errorMsg && (
                        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs font-medium text-red-600">
                          {errorMsg}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#71717A] block mb-2">
                            Contact Director
                          </label>
                          <input
                            type="text"
                            required
                            value={contactPerson || session?.user?.name || ""}
                            onChange={(e) => setContactPerson(e.target.value)}
                            placeholder="Full Legal Name"
                            className="w-full bg-[#FAFAFA] border border-[#E4E4E7] rounded-2xl px-4 py-3 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:outline-none focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B] transition-all"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#71717A] block mb-2">
                            Organization / Brand
                          </label>
                          <input
                            type="text"
                            required
                            value={organisation}
                            onChange={(e) => setOrganisation(e.target.value)}
                            placeholder="Company or Agency Name"
                            className="w-full bg-[#FAFAFA] border border-[#E4E4E7] rounded-2xl px-4 py-3 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:outline-none focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B] transition-all"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#71717A] block mb-2">
                            Corporate Email
                          </label>
                          <input
                            type="email"
                            required
                            value={email || session?.user?.email || ""}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@company.com"
                            className="w-full bg-[#FAFAFA] border border-[#E4E4E7] rounded-2xl px-4 py-3 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:outline-none focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B] transition-all"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#71717A] block mb-2">
                            Partnership Framework
                          </label>
                          <div className="relative">
                            <select
                              required
                              value={partnerType}
                              onChange={(e) =>
                                setPartnerType(
                                  e.target.value as "EVENT_SPONSORSHIP" | "EXCLUSIVE_VENUE" | "MEDIA_PARTNER" | "CO_ORGANIZER" | "OTHER"
                                )
                              }
                              className="w-full bg-[#FAFAFA] border border-[#E4E4E7] rounded-2xl px-4 py-3 text-sm text-[#18181B] appearance-none focus:outline-none focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B] transition-all cursor-pointer"
                            >
                              {PARTNER_TYPE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-[#71717A] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#71717A] block mb-2">
                          Project Scope & Rider Requirements
                        </label>
                        <textarea
                          required
                          rows={4}
                          value={details}
                          onChange={(e) => setDetails(e.target.value)}
                          placeholder="Detail event dates, requested talent roles, scale of production, or activation specifications..."
                          className="w-full bg-[#FAFAFA] border border-[#E4E4E7] rounded-2xl p-4 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:outline-none focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B] transition-all resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={formStatus === "submitting"}
                        className="w-full bg-[#18181B] hover:bg-[#27272A] text-white py-4 rounded-full font-mono uppercase tracking-[0.2em] text-xs font-bold transition-all shadow-md hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {formStatus === "submitting" ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-white" />
                            <span>Submitting Dossier...</span>
                          </>
                        ) : (
                          <>
                            <span>Submit Formal Proposal</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>

                      <p className="text-[10px] font-mono uppercase tracking-wider text-[#71717A] text-center">
                        R.A. 8792 Electronic Commerce Act Compliant {"//"} Confidential
                      </p>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </SectionTransitionStage>

        <Footer />
      </div>
    </SmoothScroll>
  );
}
