"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  Users,
  ShieldCheck,
  ChevronRight,
  Calendar,
  MapPin,
  CheckCircle2,
  Lock,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  Clock,
  ExternalLink,
  Star,
  RotateCcw,
  User,
  Loader2,
  Archive,
  ArchiveRestore,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import { getClientChatRooms, sendClientMessage, getOrCreateClientChatRoom, archiveChatRoomAsClient } from "@/actions/client-messages";
import { executeChatBooking } from "@/actions/chat-booking";
import { uploadSingleImage } from "@/lib/upload-engine";
import FormattedMessage from "@/components/atoms/FormattedMessage";
import { BookingIntakeCard, BookingIntakeTalent, BookingIntakeInitialData } from "./BookingIntakeCard";
import { OneClickBookingCard, OneClickBookingData } from "@/components/molecules/OneClickBookingCard";
import { ConversationSlotMemory, INITIAL_SLOT_MEMORY } from "@/lib/ai/slot-engine";
import { TalentProfileModal } from "./TalentProfileModal";
import { BookingStepProgress } from "@/components/molecules/BookingStepProgress";
import { AiMessageSkeletonLoader, RoomsListSkeletonLoader } from "@/components/molecules/ChatSkeletonLoaders";
import { formatRateRange } from "@/lib/rate-utils";
import { MOAChatCard } from "@/components/molecules/MOAChatCard";
import { MOADocumentModal } from "@/components/organisms/MOADocumentModal";
import { isMOAMessage, parseMOAMessage, MOAPayload } from "@/lib/moa-utils";

// --- Utility: Generate a unique ID for each message ---
function generateMessageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

export type NavPill = {
  label: string;
  url: string;
};

// --- Message Discriminated Union Types (with stable `id`) ---
export type TextMessage = {
  id: string;
  role: "user" | "bot";
  type: "text";
  text: string;
  linkUrl?: string;
  linkText?: string;
  navPills?: NavPill[];
  quickReplies?: string[];
};

export type TalentResultItem = {
  id: string;
  profileId?: string;
  name: string;
  category: string;
  baseRate: number;
  minRate?: number;
  maxRate?: number;
  rateRange?: string;
  isNegotiable?: boolean;
  rating: number;
  imageUrl?: string;
};

export type TalentResultsMessage = {
  id: string;
  role: "bot";
  type: "talent_results";
  text: string;
  talents: TalentResultItem[];
  navPills?: NavPill[];
  quickReplies?: string[];
};

export type BookingDraft = {
  talentId: string;
  talentName: string;
  category: string;
  baseRate: number;
  minRate?: number;
  maxRate?: number;
  rateRange?: string;
  isNegotiable?: boolean;
  imageUrl?: string;
  eventDate: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  eventLocation: string;
  eventName: string;
  description: string;
  surchargeNote?: string | null;
};

export type BookingDraftMessage = {
  id: string;
  role: "bot";
  type: "booking_draft";
  text: string;
  draft: BookingDraft;
  isConfirmed?: boolean;
  navPills?: NavPill[];
  quickReplies?: string[];
};

export type BookingSuccessMessage = {
  id: string;
  role: "bot";
  type: "booking_success";
  text: string;
  booking: {
    bookingId: string;
    chatRoomId?: string | null;
    talentName: string;
    talentProfileId: string;
    eventDate: string;
    eventLocation: string;
  };
};

export type BookingStatusItem = {
  id: string;
  talentName: string;
  eventName: string;
  date: string;
  location: string;
  status: string;
};

export type BookingIntakeMessage = {
  id: string;
  role: "bot";
  type: "booking_intake";
  text?: string;
  talent: BookingIntakeTalent;
  initialData?: BookingIntakeInitialData;
};

export type BookingStatusMessage = {
  id: string;
  role: "bot";
  type: "booking_status";
  text: string;
  bookings: BookingStatusItem[];
  quickReplies?: string[];
};

export type OneClickBookingMessage = {
  id: string;
  role: "bot";
  type: "one_click_booking";
  text: string;
  oneClickData: OneClickBookingData;
  slotMemory?: ConversationSlotMemory;
  navPills?: NavPill[];
  quickReplies?: string[];
};

export type Message =
  | TextMessage
  | TalentResultsMessage
  | BookingIntakeMessage
  | BookingDraftMessage
  | BookingSuccessMessage
  | BookingStatusMessage
  | OneClickBookingMessage;

// --- Backward-compatible: ensure every message from localStorage has an id ---
function ensureMessageIds(msgs: Message[]): Message[] {
  return msgs.map((m) => (m.id ? m : { ...m, id: generateMessageId() }));
}

const RECOMMENDED_QUESTIONS = [
  "🔥 /grillme Matchmaker",
  "Recommend a talent for my birthday party",
  "I need a singer for an event",
  "Where is the Roster page?",
  "Top talents in Hall of Fame",
  "Corporate Gala Emcee",
];

const DEFAULT_MESSAGE: TextMessage = {
  id: "default-greeting",
  role: "bot",
  type: "text",
  text: "Hi! Tell me about your event and date, or tap **/grillme** to launch our smart event matchmaking interview.",
  navPills: [
    { label: "Explore Talent Roster ↗", url: "/roster" },
    { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
    { label: "3-Stage Booking Process ↗", url: "/#how-it-works" },
  ],
  quickReplies: [
    "🔥 /grillme Matchmaker",
    "Recommend a talent for my birthday party",
    "I need a singer for an event",
    "Explore Talent Roster",
  ],
};

// --- Spring-physics animation for new message bubbles ---
const messageBubbleVariants: Variants = {
  initial: { opacity: 0, y: 14, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 400, damping: 30 },
  },
};

export default function FloatingChat() {
  const router = useRouter();
  const pathname = usePathname();
  const isTalentProfilePage = pathname?.startsWith("/roster/") && pathname !== "/roster";
  const isClientPortal = pathname?.startsWith("/client");
  const needsBottomOffset = isTalentProfilePage || isClientPortal;
  const { data: session, status } = useSession();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"concierge" | "talents">("concierge");

  const [messages, setMessages] = useState<Message[]>([DEFAULT_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState<string | null>(null);
  const [showAuthGateForDraft, setShowAuthGateForDraft] = useState<BookingDraft | null>(null);
  const [inspectingTalentId, setInspectingTalentId] = useState<string | null>(null);
  const [slotMemory, setSlotMemory] = useState<ConversationSlotMemory>(INITIAL_SLOT_MEMORY);
  const [activeDraft, setActiveDraft] = useState<{
    selectedTalentId: string | null;
    eventType: string | null;
    date: string | null;
    displayDate: string | null;
    callTime: string | null;
    venue: string | null;
  }>({ selectedTalentId: null, eventType: null, date: null, displayDate: null, callTime: null, venue: null });
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [inputShake, setInputShake] = useState(false);

  // Phase 1.3: Smart auto-scroll state
  const [isNearBottom, setIsNearBottom] = useState(true);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);


  // Track which message IDs have already been animated (skip on mount/load)
  const animatedIdsRef = useRef<Set<string>>(new Set());

  // Talent Chat State
  const [clientRooms, setClientRooms] = useState<any[]>([]);
  const [showArchivedClientRooms, setShowArchivedClientRooms] = useState(false);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [talentMessageText, setTalentMessageText] = useState("");
  const [isSendingTalent, setIsSendingTalent] = useState(false);
  const [isUploadingTalentFile, setIsUploadingTalentFile] = useState(false);
  const talentMessagesEndRef = useRef<HTMLDivElement>(null);
  const talentFileInputRef = useRef<HTMLInputElement>(null);

  // Client MOA Document Modal State
  const [isMOADocOpen, setIsMOADocOpen] = useState(false);
  const [activeMOADoc, setActiveMOADoc] = useState<MOAPayload | null>(null);
  const [activeMOAMessageId, setActiveMOAMessageId] = useState<string | null>(null);

  const loadRooms = useCallback(async (background = false) => {
    if (status !== "authenticated") return;
    const userId = (session?.user as any)?.id;
    if (!userId) return;
    if (!background) setIsLoadingRooms(true);
    try {
      const res = await getClientChatRooms(userId);
      if (res.success && res.data) {
        setClientRooms(res.data);
        return res.data;
      }
      return [];
    } finally {
      if (!background) setIsLoadingRooms(false);
    }
  }, [session, status]);

  useEffect(() => {
    if (isOpen) {
      loadRooms();
    }
  }, [isOpen, status]);

  useEffect(() => {
    if (selectedRoomId && talentMessagesEndRef.current) {
      talentMessagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [clientRooms, selectedRoomId]);

  // Phase 1.3: Scroll position observer — only auto-scroll when near bottom
  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 120;
    setIsNearBottom(nearBottom);
    if (nearBottom) setHasNewMessage(false);
  }, []);

  // Phase 1.3: Smart auto-scroll — only when near bottom, else show pill
  useEffect(() => {
    if (activeTab !== "concierge" || !isOpen) return;
    if (isNearBottom && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    } else if (messages.length > 1) {
      // User is scrolled up reading history — show "New message" pill
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === "bot") {
        setHasNewMessage(true);
      }
    }
  }, [messages, isLoading]);

  // When chat first opens, always scroll to bottom
  useEffect(() => {
    if (isOpen && activeTab === "concierge" && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "auto" });
      setIsNearBottom(true);
      setHasNewMessage(false);
    }
  }, [isOpen, activeTab]);

  // Phase 1.3: Jump to bottom helper
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    setHasNewMessage(false);
  }, []);

  // Session & LocalStorage Sync (with backward-compatible ID migration)
  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem("alm_chat_history");
      if (savedMessages) {
        const parsed = JSON.parse(savedMessages);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const withIds = ensureMessageIds(parsed as Message[]);
          // Mark all loaded messages as "already animated" so they don't spring in
          withIds.forEach((m) => animatedIdsRef.current.add(m.id));
          setMessages(withIds);
        }
      }
    } catch {
      // Ignore parse errors
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "alm_chat_history" && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          const withIds = ensureMessageIds(parsed as Message[]);
          withIds.forEach((m) => animatedIdsRef.current.add(m.id));
          setMessages(withIds);
        } catch { }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Mark default greeting as already animated
  useEffect(() => {
    animatedIdsRef.current.add("default-greeting");
  }, []);

  const resetChatMemory = useCallback(() => {
    const freshDefault: TextMessage = { ...DEFAULT_MESSAGE, id: generateMessageId() };
    setMessages([freshDefault]);
    animatedIdsRef.current.clear();
    animatedIdsRef.current.add(freshDefault.id);
    setSlotMemory(INITIAL_SLOT_MEMORY);
    setActiveDraft({ selectedTalentId: null, eventType: null, date: null, displayDate: null, callTime: null, venue: null });
    try {
      localStorage.removeItem("alm_chat_history");
      localStorage.removeItem("alm_slot_memory");
      localStorage.removeItem("alm_booking_draft");
      sessionStorage.removeItem("alm_chat_temp");
    } catch {}
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  // Phase 1.6: Booking draft persistence — do NOT wipe chat when unauthenticated
  // Only clear non-draft messages and reset tab; preserve booking drafts & intakes
  useEffect(() => {
    if (status === "unauthenticated") {
      setActiveTab("concierge");
      // Preserve messages — user's booking drafts survive auth transitions
      // The old behavior wiped everything, losing in-progress bookings
    }
  }, [status]);

  const saveMessages = useCallback((newMessages: Message[]) => {
    setMessages(newMessages);
    try {
      localStorage.setItem("alm_chat_history", JSON.stringify(newMessages));
    } catch { }
  }, []);

  const handleOpenBookingIntake = useCallback((talent: BookingIntakeTalent, prefill?: BookingIntakeInitialData) => {
    const intakeMsg: BookingIntakeMessage = {
      id: generateMessageId(),
      role: "bot",
      type: "booking_intake",
      text: `I have prepared the reservation intake for **${talent.name}**${prefill?.eventName ? ` for your **${prefill.eventName}**` : ""}. Review or customize your event details below:`,
      talent: {
        id: talent.id,
        name: talent.name,
        category: talent.category,
        baseRate: talent.baseRate,
        minRate: talent.minRate,
        maxRate: talent.maxRate,
        rateRange: talent.rateRange,
        imageUrl: talent.imageUrl,
        rating: talent.rating,
      },
      initialData: {
        eventName: prefill?.eventName || "",
        eventDate: prefill?.eventDate || "",
        startDate: prefill?.startDate || "",
        endDate: prefill?.endDate || "",
        startTime: prefill?.startTime || "18:00",
        endTime: prefill?.endTime || "22:00",
        eventLocation: prefill?.eventLocation || "BGC / Taguig",
        description: prefill?.description || "",
      },
    };
    setMessages((prev) => {
      const next = [...prev, intakeMsg];
      try { localStorage.setItem("alm_chat_history", JSON.stringify(next)); } catch { }
      return next;
    });
  }, []);

  const handleIntakeSubmit = useCallback((
    draft: {
      talentId: string;
      talentName: string;
      category: string;
      baseRate: number;
      minRate?: number;
      maxRate?: number;
      rateRange?: string;
      imageUrl?: string;
      eventName: string;
      eventDate: string;
      startDate?: string;
      endDate?: string;
      startTime?: string;
      endTime?: string;
      eventLocation: string;
      description: string;
    },
    replaceIndex?: number
  ) => {
    const draftMsg: BookingDraftMessage = {
      id: generateMessageId(),
      role: "bot",
      type: "booking_draft",
      text: `I have prepared the official booking summary for **${draft.talentName}**! Please review the event details below and confirm to submit your request:`,
      draft: {
        talentId: draft.talentId,
        talentName: draft.talentName,
        category: draft.category,
        baseRate: draft.baseRate,
        minRate: draft.minRate,
        maxRate: draft.maxRate,
        rateRange: draft.rateRange,
        imageUrl: draft.imageUrl,
        eventName: draft.eventName,
        eventDate: draft.eventDate,
        startDate: draft.startDate,
        endDate: draft.endDate,
        startTime: draft.startTime,
        endTime: draft.endTime,
        eventLocation: draft.eventLocation,
        description: draft.description,
      },
      quickReplies: ["Confirm Booking Request", "Add Special Requests", "Change Event Details"],
    };

    setMessages((prev) => {
      let next: Message[];
      if (typeof replaceIndex === "number" && replaceIndex >= 0) {
        next = [...prev];
        next[replaceIndex] = draftMsg;
      } else {
        next = [...prev, draftMsg];
      }
      try { localStorage.setItem("alm_chat_history", JSON.stringify(next)); } catch { }
      return next;
    });
  }, []);

  const handleSendMessage = async (textToSubmit: string = input) => {
    const text = textToSubmit.trim();
    if (!text) {
      setInputShake(true);
      setTimeout(() => setInputShake(false), 350);
      return;
    }
    if (isLoading) return;

    // Conversational / slash command to clear chat with confirmation
    if (/^\/?(clear(\s*chat|\s*history)?|reset(\s*chat|\s*history)?)$/i.test(text)) {
      setShowClearConfirm(true);
      setInput("");
      return;
    }

    // Intercept Navigation Chips to actually navigate instead of sending dead chat messages
    if (
      text === "Explore Other Talents ↗" ||
      text === "Explore Talent Roster ↗" ||
      text === "View Full Roster ↗" ||
      text === "Browse Full Roster ↗" ||
      text === "Browse Full Roster" ||
      text === "View Full Roster"
    ) {
      setIsOpen(false);
      router.push("/roster");
      return;
    }

    if (text === "Top 10 Hall of Fame ↗" || text === "View Hall of Fame ↗") {
      setIsOpen(false);
      router.push("/#hall-of-fame");
      return;
    }

    if (text === "View Booking Storyboard ↗" || text === "3-Stage Booking Process ↗") {
      setIsOpen(false);
      router.push("/#how-it-works");
      return;
    }

    // Collect all known talents from current conversation context
    const knownTalents: { id: string; name: string; talentObj?: any }[] = [];
    messages.forEach((m) => {
      if (m.type === "talent_results" && m.talents) {
        m.talents.forEach((t) => {
          if (!knownTalents.some((k) => k.id === t.id)) {
            knownTalents.push({ id: t.id, name: t.name, talentObj: t });
          }
        });
      }
      if (m.type === "booking_intake" && m.talent) {
        if (!knownTalents.some((k) => k.id === m.talent.id)) {
          knownTalents.push({ id: m.talent.id, name: m.talent.name, talentObj: m.talent });
        }
      }
      if (m.type === "one_click_booking" && m.oneClickData) {
        if (!knownTalents.some((k) => k.id === m.oneClickData!.talentId)) {
          knownTalents.push({
            id: m.oneClickData.talentId,
            name: m.oneClickData.talentName,
            talentObj: {
              id: m.oneClickData.talentId,
              name: m.oneClickData.talentName,
              category: m.oneClickData.category || m.oneClickData.talentRole,
              baseRate: m.oneClickData.baseRate,
              imageUrl: m.oneClickData.imageUrl,
              rating: m.oneClickData.rating,
            },
          });
        }
      }
      if (m.type === "booking_draft" && m.draft) {
        if (!knownTalents.some((k) => k.id === m.draft.talentId)) {
          knownTalents.push({
            id: m.draft.talentId,
            name: m.draft.talentName,
            talentObj: {
              id: m.draft.talentId,
              name: m.draft.talentName,
              category: m.draft.category,
              baseRate: m.draft.baseRate,
              imageUrl: m.draft.imageUrl,
            },
          });
        }
      }
    });

    if (slotMemory.selectedTalent && !knownTalents.some((k) => k.id === slotMemory.selectedTalent!.id)) {
      knownTalents.push({
        id: slotMemory.selectedTalent.id,
        name: slotMemory.selectedTalent.name,
        talentObj: slotMemory.selectedTalent,
      });
    }

    // Phase 1.2: Optimistic UI — inject user message immediately with unique ID
    const userMessage: TextMessage = { id: generateMessageId(), role: "user", type: "text", text };
    const updatedMessages: Message[] = [...messages, userMessage];

    saveMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      // Build conversation history for multi-turn context
      const history = updatedMessages
        .filter((m) => m.text)
        .slice(-12)
        .map((m) => ({
          role: m.role === "user" ? "user" : "model",
          text: m.text,
        }));

      const userId = (session?.user as any)?.id || null;
      const userName = (session?.user as any)?.name || undefined;

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history,
          userId,
          userName,
          slotMemory,
          activeDraft,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to receive AI response.");
      }

      if (data.slotMemory) {
        setSlotMemory(data.slotMemory);
        try {
          localStorage.setItem("alm_slot_memory", JSON.stringify(data.slotMemory));
        } catch { }
        // Sync activeDraft from slotMemory for future requests
        if (data.slotMemory.selectedTalent?.id) {
          setActiveDraft((prev) => ({
            selectedTalentId: data.slotMemory.selectedTalent?.id || prev.selectedTalentId,
            eventType: data.slotMemory.eventType || prev.eventType,
            date: data.slotMemory.startDate || data.slotMemory.date || prev.date,
            displayDate: prev.displayDate,
            callTime: data.slotMemory.startTime
              ? `${data.slotMemory.startTime} – ${data.slotMemory.endTime || "22:00"}`
              : prev.callTime,
            venue: data.slotMemory.eventLocation || prev.venue,
          }));
        }
      }

      let botMessage: Message;
      const botId = generateMessageId();

      if (data.type === "one_click_booking" && data.oneClickData) {
        if (!data.slotMemory || !data.slotMemory.selectedTalent) {
          setSlotMemory((prev) => {
            const next = {
              ...prev,
              ...(data.slotMemory || {}),
              selectedTalent: {
                id: data.oneClickData.talentId,
                name: data.oneClickData.talentName,
                category: data.oneClickData.category || data.oneClickData.talentRole,
                baseRate: data.oneClickData.baseRate,
                imageUrl: data.oneClickData.imageUrl,
                rating: data.oneClickData.rating,
              },
              date: data.oneClickData.eventDate || data.slotMemory?.date || prev.date,
              startDate: data.oneClickData.startDate || data.slotMemory?.startDate || prev.startDate,
              startTime: data.oneClickData.startTime || data.slotMemory?.startTime || prev.startTime,
              endTime: data.oneClickData.endTime || data.slotMemory?.endTime || prev.endTime,
              eventName: data.oneClickData.eventName || data.slotMemory?.eventName || prev.eventName,
              eventLocation: data.oneClickData.eventLocation || data.slotMemory?.eventLocation || prev.eventLocation,
            };
            try { localStorage.setItem("alm_slot_memory", JSON.stringify(next)); } catch { }
            return next;
          });
        }
        botMessage = {
          id: botId,
          role: "bot",
          type: "one_click_booking",
          text: data.reply || `I picked **${data.oneClickData.talentName}** for your event. You can lock in their slot with one click below:`,
          oneClickData: data.oneClickData,
          slotMemory: data.slotMemory,
          navPills: data.navPills,
          quickReplies: data.quickReplies,
        };
        // Keep activeDraft in sync so follow-up messages preserve talent & date
        setActiveDraft({
          selectedTalentId: data.oneClickData.talentId || null,
          eventType: data.oneClickData.eventName?.split(" with ")[0] || null,
          date: data.oneClickData.eventDate || null,
          displayDate: data.oneClickData.displayDate || null,
          callTime: data.oneClickData.callTime || null,
          venue: data.oneClickData.eventLocation || null,
        });
      } else if (data.type === "talent_results" && data.data?.talents) {
        botMessage = {
          id: botId,
          role: "bot",
          type: "talent_results",
          text: data.reply || "Here are matching talents from our roster:",
          talents: data.data.talents,
          navPills: data.navPills,
          quickReplies: data.quickReplies,
        };
      } else if (data.type === "booking_intake" && data.talent) {
        botMessage = {
          id: botId,
          role: "bot",
          type: "booking_intake",
          text: data.reply || `Please select your event details for **${data.talent.name}**:`,
          talent: data.talent,
          initialData: data.initialData,
        };
      } else if (data.type === "booking_draft" && data.data?.draft) {
        botMessage = {
          id: botId,
          role: "bot",
          type: "booking_draft",
          text: data.reply || "I've prepared your booking summary card:",
          draft: data.data.draft,
          navPills: data.navPills,
          quickReplies: data.quickReplies,
        };
      } else if (data.type === "booking_status" && data.data?.bookings) {
        botMessage = {
          id: botId,
          role: "bot",
          type: "booking_status",
          text: data.reply || "Here are your recent bookings:",
          bookings: data.data.bookings,
          quickReplies: data.quickReplies,
        };
      } else {
        botMessage = {
          id: botId,
          role: "bot",
          type: "text",
          text: data.reply || "How else can I assist you with ALM talents?",
          linkUrl: data.linkUrl,
          linkText: data.linkText,
          navPills: data.navPills,
          quickReplies: data.quickReplies,
        };
      }

      saveMessages([...updatedMessages, botMessage]);
    } catch (error: any) {
      saveMessages([
        ...updatedMessages,
        {
          id: generateMessageId(),
          role: "bot",
          type: "text",
          text: `I apologize, but I encountered an error: ${error.message}. Please try again shortly.`,
          quickReplies: ["Try again", "Browse roster"],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Confirm and Execute Booking from Draft Card
  const handleConfirmBooking = async (draft: BookingDraft, msgId: string) => {
    if (status !== "authenticated" || !(session?.user as any)?.id) {
      setShowAuthGateForDraft(draft);
      return;
    }

    const clientId = (session.user as any).id;
    setBookingInProgress(draft.talentId);

    try {
      const result = await executeChatBooking({
        clientId,
        talentId: draft.talentId,
        eventName: draft.eventName,
        eventDate: draft.eventDate,
        startDate: draft.startDate,
        endDate: draft.endDate,
        startTime: draft.startTime,
        endTime: draft.endTime,
        eventLocation: draft.eventLocation,
        description: draft.description,
      });

      if (!result.success || !result.data) {
        toast.error(result.error || "Could not complete booking request.");
        setMessages((prev) => [
          ...prev,
          {
            id: generateMessageId(),
            role: "bot",
            type: "text",
            text: `⚠️ **Booking Request Notice**\n\n${result.error || "Could not complete booking request."}`,
            quickReplies: ["Pick a different date", "View my current bookings", "Explore other talents"],
          },
        ]);
        return;
      }

      toast.success("Booking request submitted successfully!");

      // Mark the draft as confirmed using message ID
      setMessages((prev) => {
        const updated = prev.map((m) =>
          m.id === msgId && m.type === "booking_draft"
            ? { ...m, isConfirmed: true } as BookingDraftMessage
            : m
        );

        // Append Booking Success Card
        const successMessage: BookingSuccessMessage = {
          id: generateMessageId(),
          role: "bot",
          type: "booking_success",
          text: `Your booking request for ${result.data!.talentName} has been recorded!`,
          booking: {
            bookingId: result.data!.bookingId,
            chatRoomId: result.data!.chatRoomId,
            talentName: result.data!.talentName,
            talentProfileId: result.data!.talentProfileId,
            eventDate: result.data!.eventDate,
            eventLocation: result.data!.eventLocation,
          },
        };

        const next = [...updated, successMessage];
        try { localStorage.setItem("alm_chat_history", JSON.stringify(next)); } catch { }
        return next;
      });

      await loadRooms();
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit booking.");
    } finally {
      setBookingInProgress(null);
    }
  };

  // Open Direct Chat with Booked Talent
  const handleOpenTalentChat = useCallback(async (roomId?: string | null, talentId?: string | null) => {
    setIsOpen(true);
    setActiveTab("talents");

    const userId = (session?.user as any)?.id;

    if (roomId) {
      setSelectedRoomId(roomId);
      await loadRooms(true);
      return;
    }

    if (userId) {
      // 1. Check existing loaded or fresh rooms
      const rooms = await loadRooms(true);
      if (talentId && rooms && rooms.length > 0) {
        const match = rooms.find(
          (r: any) =>
            r.talentId === talentId ||
            r.talent?.id === talentId ||
            r.talent?.userId === talentId
        );
        if (match) {
          setSelectedRoomId(match.id);
          return;
        }
      }

      // 2. If talentId is provided but room not yet in list, ensure/create it
      if (talentId) {
        const res = await getOrCreateClientChatRoom(userId, talentId);
        if (res.success && res.data) {
          setSelectedRoomId(res.data.id);
          await loadRooms(true);
          return;
        }
      }
    }

    // 3. Fallback: refresh room list
    await loadRooms();
  }, [session, loadRooms]);

  // Global listener for "open-talent-chat" custom events
  useEffect(() => {
    const handleOpenChatEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ roomId?: string | null; talentId?: string | null }>;
      const { roomId, talentId } = customEvent.detail || {};
      handleOpenTalentChat(roomId, talentId);
    };

    window.addEventListener("open-talent-chat", handleOpenChatEvent);
    window.addEventListener("open-ai-concierge", () => setIsOpen(true));
    return () => {
      window.removeEventListener("open-talent-chat", handleOpenChatEvent);
      window.removeEventListener("open-ai-concierge", () => setIsOpen(true));
    };
  }, [handleOpenTalentChat]);

  // Check URL search parameters on mount for deep links (e.g., ?tab=messages&talentId=...)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      const talentIdParam = params.get("talentId");
      const roomIdParam = params.get("roomId");

      if (tabParam === "messages" || talentIdParam || roomIdParam) {
        handleOpenTalentChat(roomIdParam, talentIdParam);
      }
    }
  }, [handleOpenTalentChat]);

  const handleSendTalentMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!talentMessageText.trim() || !selectedRoomId || isSendingTalent) return;

    const userId = (session?.user as any)?.id;
    if (!userId) return;

    const textToSend = talentMessageText.trim();
    setTalentMessageText("");
    setIsSendingTalent(true);

    const res = await sendClientMessage(selectedRoomId, userId, textToSend);
    if (res.success) {
      await loadRooms(true);
    }
    setIsSendingTalent(false);
  };

  const handleTalentFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedRoomId) return;
    const userId = (session?.user as any)?.id;
    if (!userId) return;

    setIsUploadingTalentFile(true);
    try {
      const uploadRes = await uploadSingleImage(file, { endpoint: "attachmentUploader" });
      if (uploadRes.success && uploadRes.url) {
        setIsSendingTalent(true);
        const response = await sendClientMessage(selectedRoomId, userId, "Attached File", uploadRes.url);
        if (response.success) {
          await loadRooms(true);
          toast.success("File sent!");
        } else {
          toast.error("Failed to send message.");
        }
        setIsSendingTalent(false);
      } else {
        toast.error(uploadRes.error || "Upload failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setIsUploadingTalentFile(false);
      if (talentFileInputRef.current) talentFileInputRef.current.value = "";
    }
  };

  // Get the latest bot message's quick replies for the bottom bar
  const getLatestQuickReplies = (): string[] => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      if (msg.role === "bot" && "quickReplies" in msg && msg.quickReplies && msg.quickReplies.length > 0) {
        return msg.quickReplies;
      }
    }
    return RECOMMENDED_QUESTIONS;
  };

  // Close clear confirmation modal on Escape key
  useEffect(() => {
    if (!showClearConfirm) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowClearConfirm(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showClearConfirm]);

  // Phase 1.5 & Phase 2: "Clear Chat" action with full state reset (client + backend)
  const handleClearChat = useCallback(() => {
    setShowClearConfirm(false);
    resetChatMemory();
    setInput("");
    setBookingInProgress(null);
    setShowAuthGateForDraft(null);
    setInspectingTalentId(null);

    // Sync clear with backend Redis session cache
    const userId = (session?.user as any)?.id;
    fetch("/api/chat", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    }).catch(() => { });

    toast.success("Chat cleared. Ready for a new event inquiry!");
  }, [resetChatMemory, session]);

  const selectedRoom = clientRooms.find((r) => r.id === selectedRoomId);

  const chatWindowVariants: Variants = {
    hidden: {
      opacity: 0,
      scale: 0.88,
      y: 20,
      filter: "blur(6px)",
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        type: "spring",
        stiffness: 380,
        damping: 28,
        mass: 0.85,
      },
    },
    exit: {
      opacity: 0,
      scale: 0.92,
      y: 14,
      filter: "blur(4px)",
      transition: {
        duration: 0.2,
        ease: [0.32, 0, 0.67, 0],
      },
    },
  };

  return (
    <div
      id="floating-chat-container"
      data-lenis-prevent
      className={`fixed ${needsBottomOffset ? "bottom-20" : "bottom-4"} right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end pointer-events-none transition-all duration-300`}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={chatWindowVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{ transformOrigin: "bottom right" }}
            className="pointer-events-auto mb-3 sm:mb-4 flex flex-col overflow-hidden rounded-[2rem] bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] dark:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] border border-black/10 dark:border-white/10 w-[calc(100vw-2rem)] sm:w-[410px] max-w-[430px] h-[calc(100dvh-5.5rem)] sm:h-[min(640px,calc(100dvh-7.5rem))] max-h-[640px] relative transform-gpu will-change-transform"
          >
            {/* Header */}
            <div className="shrink-0 flex flex-col bg-[#18181B] text-[#FFFFFF] px-4 pt-4 pb-3 sm:px-5 sm:pt-5 border-b border-white/10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#FFFFFF] flex items-center justify-center text-[#18181B] font-black shadow-sm">
                    <Bot size={16} />
                  </div>
                  <div>
                    <h3 className="font-black tracking-tight text-base leading-none">ALM Concierge</h3>
                    <p className="text-[10px] text-[#E4E4E7] font-semibold mt-0.5">
                      AI-Powered Talent Booking
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {/* Reset Action with Confirmation */}
                  <button
                    onClick={() => setShowClearConfirm(true)}
                    className="rounded-full px-2.5 py-1 bg-white/10 hover:bg-white/20 transition-colors text-[#F4F4F5] hover:text-[#FFFFFF] flex items-center gap-1 border border-white/10"
                    aria-label="Clear chat history"
                    title="Clear chat history"
                  >
                    <RotateCcw size={11} />
                    <span className="text-[10px] font-bold">Clear</span>
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="rounded-full p-1.5 bg-white/10 hover:bg-white/20 transition-colors text-[#F4F4F5] hover:text-[#FFFFFF]"
                    aria-label="Close chat"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Tab Navigation */}
              {status === "authenticated" && (
                <div className="flex bg-white/10 dark:bg-white/5 rounded-xl p-1 gap-1">
                  <button
                    onClick={() => setActiveTab("concierge")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "concierge"
                        ? "bg-white dark:bg-white/15 text-midnight dark:text-frost shadow-sm"
                        : "text-white/70 hover:text-white hover:bg-white/5"
                      }`}
                  >
                    <Bot size={13} /> Concierge
                  </button>
                  <button
                    onClick={() => setActiveTab("talents")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "talents"
                        ? "bg-white dark:bg-white/15 text-midnight dark:text-frost shadow-sm"
                        : "text-white/70 hover:text-white hover:bg-white/5"
                      }`}
                  >
                    <Users size={13} /> My Talents
                    {clientRooms.length > 0 && (
                      <span className="w-4 h-4 rounded-full bg-[#18181B] dark:bg-white text-[9px] text-white dark:text-[#18181B] flex items-center justify-center font-bold">
                        {clientRooms.length}
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* --- CONCIERGE TAB --- */}
            {activeTab === "concierge" && (
              <>
                {/* Messages Container with scroll observer */}
                <div
                  ref={scrollContainerRef}
                  onScroll={handleScroll}
                  className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#FAFAFA] dark:bg-[#09090B]/70 overscroll-contain relative"
                  style={{ WebkitOverflowScrolling: "touch" }}
                >
                  {messages.map((msg) => {
                    // Phase 1.2: Determine if this message should animate in
                    const shouldAnimate = !animatedIdsRef.current.has(msg.id);
                    // Mark as animated after first render
                    if (shouldAnimate) animatedIdsRef.current.add(msg.id);

                    return (
                      <motion.div
                        key={msg.id}
                        variants={messageBubbleVariants}
                        initial={shouldAnimate ? "initial" : false}
                        animate="animate"
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        {/* USER BUBBLE */}
                        {msg.role === "user" ? (
                          <div className="max-w-[85%] rounded-2xl px-4 py-3 text-sm bg-[#18181B] dark:bg-[#27272A] text-[#FFFFFF] rounded-br-sm border border-white/10 shadow-md shadow-black/20 font-medium leading-relaxed">
                            {msg.text}
                          </div>
                        ) : (
                          /* BOT MESSAGES */
                          <div className="max-w-[92%] space-y-2">
                            {/* 1. TEXT BUBBLE */}
                            {msg.type === "text" && (
                              <div className="rounded-2xl px-4 py-3 text-sm bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#F4F4F5] border border-black/10 dark:border-white/10 shadow-sm rounded-bl-sm">
                                <FormattedMessage content={msg.text} />
                                {msg.linkUrl && msg.linkText && (
                                  <div className="mt-3 pt-2 border-t border-black/5 dark:border-white/10">
                                    <Link
                                      href={msg.linkUrl}
                                      className="inline-flex items-center gap-2 rounded-xl bg-black/5 dark:bg-white/10 px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-[#18181B] dark:text-[#FFFFFF] hover:bg-black/10 dark:hover:bg-white/15 transition"
                                    >
                                      {msg.linkText} <ChevronRight size={12} />
                                    </Link>
                                  </div>
                                )}
                                {/* Quick Route Navigation Pills */}
                                {msg.navPills && msg.navPills.length > 0 && (
                                  <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/10 flex flex-wrap gap-1.5">
                                    {msg.navPills.map((pill, pIdx) => (
                                      <Link
                                        key={pIdx}
                                        href={pill.url}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#18181B] text-[10px] font-bold tracking-tight hover:opacity-90 transition-all shadow-sm"
                                      >
                                        {pill.label}
                                      </Link>
                                    ))}
                                  </div>
                                )}
                                {/* Inline Quick Reply Chips for text messages */}
                                {msg.quickReplies && msg.quickReplies.length > 0 && (
                                  <div className="mt-3 pt-2 border-t border-black/5 dark:border-white/10 flex flex-wrap gap-1.5">
                                    {msg.quickReplies.map((qr, qrIdx) => (
                                      <button
                                        key={qrIdx}
                                        onClick={() => handleSendMessage(qr)}
                                        disabled={isLoading}
                                        className="rounded-full bg-white dark:bg-white/5 border border-black/10 dark:border-white/15 px-3 py-1.5 text-[10px] font-bold text-[#18181B] dark:text-[#F4F4F5] hover:bg-black/5 dark:hover:bg-white/10 hover:border-black/25 dark:hover:border-white/30 transition-all disabled:opacity-50"
                                      >
                                        {qr}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* 2. TALENT RESULTS MINI-CARDS */}
                            {msg.type === "talent_results" && (
                              <div className="rounded-2xl p-4 bg-white dark:bg-[#18181B] border border-black/10 dark:border-white/15 shadow-sm rounded-bl-sm space-y-3">
                                <div className="text-xs text-[#27272A] dark:text-[#E4E4E7]">
                                  <div className="font-medium leading-relaxed">
                                    <FormattedMessage content={msg.text} />
                                  </div>
                                </div>
                                <div className="space-y-2.5">
                                  {msg.talents.map((t) => (
                                    <div
                                      key={t.id}
                                      className="p-3.5 rounded-2xl bg-[#FAFAFA] dark:bg-[#27272A]/70 border border-black/5 dark:border-white/10 flex flex-col gap-2.5 hover:border-black/15 dark:hover:border-white/20 transition-all"
                                    >
                                      <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                          {t.imageUrl ? (
                                            <div className="w-10 h-10 rounded-full overflow-hidden relative border border-black/10 dark:border-white/20 shrink-0 shadow-sm">
                                              <Image src={t.imageUrl} alt={t.name} fill className="object-cover" />
                                            </div>
                                          ) : (
                                            <div className="w-10 h-10 rounded-full bg-[#18181B] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#18181B] flex items-center justify-center text-xs font-black shrink-0">
                                              {t.name.charAt(0)}
                                            </div>
                                          )}
                                          <div className="min-w-0">
                                            <p className="text-xs font-bold font-heading text-[#18181B] dark:text-[#FFFFFF] truncate">
                                              {t.name}
                                            </p>
                                            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                                              <span className="text-[10px] font-sans font-semibold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider">
                                                {t.category}
                                              </span>
                                              <span className="text-[10px] text-[#A1A1AA]">·</span>
                                              <span className="text-[10px] font-bold text-[#18181B] dark:text-[#FFFFFF]">
                                                {t.rateRange || formatRateRange(t.minRate, t.maxRate, t.baseRate)}
                                              </span>
                                              {t.rating > 0 && (
                                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[9px] font-bold text-[#18181B] dark:text-[#FFFFFF]">
                                                  <Star size={8} className="text-[#EAB308] fill-[#EAB308]" />
                                                  {t.rating.toFixed(1)}
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      </div>

                                      {/* Action Buttons: View Profile + Book */}
                                      <div className="flex items-center gap-2 pt-1 border-t border-black/5 dark:border-white/10">
                                        <Link
                                          href={`/roster/${t.profileId || t.id}`}
                                          className="flex-1 py-1.5 px-2.5 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-[#18181B] dark:text-[#FFFFFF] text-[10px] font-bold tracking-tight transition flex items-center justify-center gap-1"
                                        >
                                          <User size={10} /> View Profile ↗
                                        </Link>
                                        <button
                                          type="button"
                                          onClick={() => handleOpenBookingIntake(t)}
                                          className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#18181B] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#18181B] hover:opacity-90 text-[10px] font-bold tracking-tight transition shadow-sm flex items-center justify-center gap-1"
                                        >
                                          Book {t.name.split(" ")[0]} →
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {/* Navigation pills if present */}
                                {msg.navPills && msg.navPills.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-black/5 dark:border-white/10">
                                    {msg.navPills.map((pill, pIdx) => (
                                      <Link
                                        key={pIdx}
                                        href={pill.url}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#18181B] text-[10px] font-bold tracking-tight hover:opacity-90 transition-all shadow-sm"
                                      >
                                        {pill.label}
                                      </Link>
                                    ))}
                                  </div>
                                )}

                                {/* Quick Reply Chips for talent results */}
                                {msg.quickReplies && msg.quickReplies.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-black/5 dark:border-white/10">
                                    {msg.quickReplies.map((qr, qrIdx) => (
                                      <button
                                        key={qrIdx}
                                        onClick={() => handleSendMessage(qr)}
                                        disabled={isLoading}
                                        className="rounded-full bg-white dark:bg-white/5 border border-black/10 dark:border-white/15 px-3 py-1.5 text-[10px] font-bold text-[#18181B] dark:text-[#F4F4F5] hover:bg-black/5 dark:hover:bg-white/10 hover:border-black/25 dark:hover:border-white/30 transition-all disabled:opacity-50"
                                      >
                                        {qr}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* 2.4 ONE-CLICK INSTANT BOOKING TICKET */}
                            {msg.type === "one_click_booking" && (
                              <div className="w-full space-y-2">
                                {msg.text && (
                                  <div className="rounded-2xl px-4 py-2.5 text-xs bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#F4F4F5] border border-black/10 dark:border-white/10 shadow-sm rounded-bl-sm">
                                    <FormattedMessage content={msg.text} />
                                  </div>
                                )}
                                <OneClickBookingCard
                                  data={msg.oneClickData}
                                  onViewProfile={(talentId) => setInspectingTalentId(msg.oneClickData.talentName || talentId)}
                                  onBookingConfirmed={async () => {
                                    await loadRooms(true);
                                  }}
                                  onChatWithTalent={(roomId, talentId) => {
                                    handleOpenTalentChat(roomId, talentId || msg.oneClickData.talentProfileId || msg.oneClickData.talentId);
                                  }}
                                />
                                {/* Navigation pills if present */}
                                {msg.navPills && msg.navPills.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-black/5 dark:border-white/10">
                                    {msg.navPills.map((pill, pIdx) => (
                                      <Link
                                        key={pIdx}
                                        href={pill.url}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#18181B] text-[10px] font-bold tracking-tight hover:opacity-90 transition-all shadow-sm"
                                      >
                                        {pill.label}
                                      </Link>
                                    ))}
                                  </div>
                                )}
                                {/* Quick Reply Chips for one-click card */}
                                {msg.quickReplies && msg.quickReplies.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-black/5 dark:border-white/10">
                                    {msg.quickReplies
                                      .filter((qr) => !/^confirm\s+&\s+book/i.test(qr.trim()))
                                      .map((qr, qrIdx) => (
                                      <button
                                        key={qrIdx}
                                        onClick={() => handleSendMessage(qr)}
                                        disabled={isLoading}
                                        className="rounded-full bg-white dark:bg-white/5 border border-black/10 dark:border-white/15 px-3 py-1.5 text-[10px] font-bold text-[#18181B] dark:text-[#F4F4F5] hover:bg-black/5 dark:hover:bg-white/10 hover:border-black/25 dark:hover:border-white/30 transition-all disabled:opacity-50"
                                      >
                                        {qr}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* 2.5 BOOKING INTAKE INTERACTIVE MICRO-FORM */}
                            {msg.type === "booking_intake" && (
                              <div className="w-full space-y-2">
                                {msg.text && (
                                  <div className="rounded-2xl px-4 py-2.5 text-xs bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#F4F4F5] border border-black/10 dark:border-white/10 shadow-sm rounded-bl-sm">
                                    <FormattedMessage content={msg.text} />
                                  </div>
                                )}
                                <BookingIntakeCard
                                  talent={msg.talent}
                                  initialData={msg.initialData}
                                  onSubmit={(draft) => handleIntakeSubmit(draft, messages.findIndex((m) => m.id === msg.id))}
                                  onViewProfile={(t) => setInspectingTalentId(t.name)}
                                />
                              </div>
                            )}

                            {/* 3. BOOKING DRAFT INTERACTIVE CARD */}
                            {msg.type === "booking_draft" && (
                              <div className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#18181B] border border-black/10 dark:border-white/15 shadow-md rounded-bl-sm space-y-3.5">
                                {/* Step Progress Indicator (Step 2: Review Draft) */}
                                <BookingStepProgress currentStep={2} />

                                <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-2.5">
                                  <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-md bg-black/5 dark:bg-white/10 text-[#18181B] dark:text-[#FFFFFF] flex items-center justify-center">
                                      <Calendar size={13} />
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FFFFFF]">
                                      Booking Summary Draft
                                    </span>
                                  </div>
                                  <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${msg.isConfirmed
                                      ? "bg-black/10 dark:bg-white/20 text-[#18181B] dark:text-[#FFFFFF]"
                                      : "bg-black/5 dark:bg-white/10 text-[#71717A] dark:text-[#A1A1AA]"
                                    }`}>
                                    {msg.isConfirmed ? "Confirmed" : "Pending Confirmation"}
                                  </span>
                                </div>

                                {/* Talent header with image */}
                                <div className="flex items-center gap-3 pb-2">
                                  {msg.draft.imageUrl && (msg.draft.imageUrl.startsWith("http://") || msg.draft.imageUrl.startsWith("https://") || msg.draft.imageUrl.startsWith("/")) ? (
                                    <div className="w-11 h-11 rounded-full overflow-hidden relative border border-black/10 dark:border-white/20 shrink-0">
                                      <Image src={msg.draft.imageUrl} alt="" fill className="object-cover" />
                                    </div>
                                  ) : (
                                    <div aria-hidden="true" className="w-11 h-11 rounded-full bg-[#18181B] dark:bg-[#FFFFFF] text-white dark:text-[#18181B] flex items-center justify-center text-sm font-black shrink-0">
                                      {msg.draft.talentName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-sm font-black font-heading text-[#18181B] dark:text-[#FFFFFF]">{msg.draft.talentName}</p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider">{msg.draft.category}</span>
                                      <button
                                        type="button"
                                        onClick={() => setInspectingTalentId(msg.draft.talentName)}
                                        className="text-[9px] font-bold uppercase tracking-wider text-[#18181B] dark:text-[#FFFFFF] hover:underline flex items-center gap-0.5"
                                      >
                                        <User size={9} /> View Profile
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                <div className="space-y-2 text-xs">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[#71717A] dark:text-[#A1A1AA] text-[10px] uppercase font-bold">Event</span>
                                    <span className="font-bold text-[#18181B] dark:text-[#FFFFFF]">{msg.draft.eventName}</span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className="text-[#71717A] dark:text-[#A1A1AA] text-[10px] uppercase font-bold">Date</span>
                                    <span className="font-bold text-[#18181B] dark:text-[#FFFFFF] flex items-center gap-1">
                                      <Clock size={11} className="text-[#71717A]" />
                                      {msg.draft.eventDate}
                                    </span>
                                  </div>
                                  {msg.draft.startTime && msg.draft.endTime && (
                                    <div className="flex justify-between items-center">
                                      <span className="text-[#71717A] dark:text-[#A1A1AA] text-[10px] uppercase font-bold">Schedule</span>
                                      <span className="font-bold text-[#18181B] dark:text-[#FFFFFF]">
                                        {msg.draft.startTime} – {msg.draft.endTime}
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex justify-between items-center">
                                    <span className="text-[#71717A] dark:text-[#A1A1AA] text-[10px] uppercase font-bold">Location</span>
                                    <span className="font-bold text-[#18181B] dark:text-[#FFFFFF] flex items-center gap-1 max-w-[180px] truncate">
                                      <MapPin size={11} className="text-[#71717A] shrink-0" />
                                      {msg.draft.eventLocation}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center pt-2 border-t border-black/5 dark:border-white/10">
                                    <div>
                                      <div className="flex items-center gap-1">
                                        <span className="text-[#71717A] dark:text-[#A1A1AA] text-[10px] uppercase font-bold">Negotiable Rate Range</span>
                                        <span className="text-[7.5px] uppercase font-bold px-1 py-0.2 rounded bg-black/5 dark:bg-white/10 text-midnight dark:text-white">Neg.</span>
                                      </div>
                                      <p className="text-[8.5px] text-[#71717A] mt-0.5">Rate is negotiable depending on performance duration and event scope.</p>
                                    </div>
                                    <span className="font-bold text-sm text-[#18181B] dark:text-[#FFFFFF]">
                                      {msg.draft.rateRange || formatRateRange(msg.draft.minRate, msg.draft.maxRate, msg.draft.baseRate)}
                                    </span>
                                  </div>
                                  {msg.draft.surchargeNote && (
                                    <p className="text-[10px] text-[#18181B] dark:text-[#FFFFFF] bg-black/5 dark:bg-white/10 px-2 py-1 rounded-lg font-bold flex items-center gap-1">
                                      <AlertCircle className="w-3 h-3 text-[#71717A] shrink-0" strokeWidth={1.75} />
                                      <span>{msg.draft.surchargeNote}</span>
                                    </p>
                                  )}
                                  {msg.draft.description && (
                                    <div className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] bg-[#FAFAFA] dark:bg-[#27272A]/50 p-2.5 rounded-xl italic">
                                      <FormattedMessage content={msg.draft.description} />
                                    </div>
                                  )}
                                </div>

                                {/* Confirmation Button */}
                                {msg.isConfirmed ? (
                                  <div className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 text-[#18181B] dark:text-[#FFFFFF] text-xs font-bold uppercase tracking-wider">
                                    <CheckCircle2 size={14} /> Confirmed & Requested
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleConfirmBooking(msg.draft, msg.id)}
                                    disabled={bookingInProgress === msg.draft.talentId}
                                    className="w-full py-3 rounded-xl bg-[#18181B] hover:bg-black text-white dark:bg-white dark:text-[#18181B] dark:hover:bg-white/90 font-bold uppercase tracking-widest text-[10px] shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                  >
                                    {bookingInProgress === msg.draft.talentId ? (
                                      <span>Submitting Request...</span>
                                    ) : (
                                      <>
                                        <CheckCircle2 size={13} />
                                        <span>Confirm & Submit Request</span>
                                      </>
                                    )}
                                  </button>
                                )}
                              </div>
                            )}

                            {/* 4. BOOKING SUCCESS CONFIRMATION CARD */}
                            {msg.type === "booking_success" && (
                              <div className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#18181B] border border-black/10 dark:border-white/15 rounded-bl-sm space-y-3.5 shadow-sm">
                                {/* Step Progress Indicator (Step 3: Confirmed & Escrow) */}
                                <BookingStepProgress currentStep={3} />

                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-full bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] flex items-center justify-center shrink-0 shadow-md">
                                    <CheckCircle2 size={18} />
                                  </div>
                                  <div>
                                    <h4 className="text-xs font-bold text-[#18181B] dark:text-[#FFFFFF] uppercase tracking-wider">
                                      Booking Request Placed!
                                    </h4>
                                    <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA]">
                                      Pending talent acknowledgment
                                    </p>
                                  </div>
                                </div>

                                <p className="text-xs text-[#27272A] dark:text-[#E4E4E7] leading-relaxed font-medium">
                                  We have notified <strong className="text-[#18181B] dark:text-[#FFFFFF]">{msg.booking.talentName}</strong> for your event on <strong className="text-[#18181B] dark:text-[#FFFFFF]">{msg.booking.eventDate}</strong>.
                                </p>

                                <div className="bg-[#FAFAFA] dark:bg-[#27272A]/50 rounded-xl p-3 space-y-1.5 border border-black/5 dark:border-white/5">
                                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#18181B] dark:text-[#FFFFFF]">What happens next?</p>
                                  <ul className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] space-y-1 font-medium">
                                    <li className="flex items-start gap-1.5">
                                      <span className="text-[#18181B] dark:text-[#FFFFFF] mt-0.5">1.</span>
                                      The talent reviews and confirms your booking
                                    </li>
                                    <li className="flex items-start gap-1.5">
                                      <span className="text-[#18181B] dark:text-[#FFFFFF] mt-0.5">2.</span>
                                      50% deposit secures the booking
                                    </li>
                                    <li className="flex items-start gap-1.5">
                                      <span className="text-[#18181B] dark:text-[#FFFFFF] mt-0.5">3.</span>
                                      Coordinate event details via direct chat
                                    </li>
                                  </ul>
                                </div>

                                <div className="flex gap-2 pt-1">
                                  <button
                                    onClick={() => handleOpenTalentChat(msg.booking.chatRoomId, msg.booking.talentProfileId)}
                                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] font-bold uppercase tracking-wider text-[9px] hover:opacity-90 transition shadow flex items-center justify-center gap-1.5"
                                  >
                                    <MessageCircle size={12} /> Chat w/ Talent
                                  </button>
                                  <Link
                                    href="/client/dashboard?tab=bookings"
                                    className="py-2.5 px-3 rounded-xl bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 text-[#18181B] dark:text-[#FFFFFF] font-bold uppercase tracking-wider text-[9px] hover:bg-black/10 dark:hover:bg-white/20 transition flex items-center justify-center gap-1"
                                  >
                                    Dashboard <ExternalLink size={10} />
                                  </Link>
                                </div>
                              </div>
                            )}

                            {/* 5. BOOKING STATUS LIST */}
                            {msg.type === "booking_status" && (
                              <div className="rounded-2xl p-4 bg-white dark:bg-[#18181B] border border-black/10 dark:border-white/15 shadow-sm rounded-bl-sm space-y-3">
                                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#18181B] dark:text-[#FFFFFF]">
                                  <Calendar size={13} className="text-[#18181B] dark:text-[#FFFFFF]" />
                                  <span>{msg.text}</span>
                                </div>
                                <div className="space-y-2">
                                  {msg.bookings.map((b) => (
                                    <div
                                      key={b.id}
                                      className="p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#27272A]/60 border border-black/5 dark:border-white/10 flex items-center justify-between gap-2"
                                    >
                                      <div>
                                        <p className="text-xs font-bold font-heading text-[#18181B] dark:text-[#FFFFFF]">{b.eventName}</p>
                                        <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA]">
                                          Talent: {b.talentName} · {new Date(b.date).toLocaleDateString()}
                                        </p>
                                      </div>
                                      <span
                                        className={`text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${b.status === "CONFIRMED"
                                            ? "bg-black/10 dark:bg-white/20 text-[#18181B] dark:text-[#FFFFFF]"
                                            : b.status === "PENDING"
                                              ? "bg-black/5 dark:bg-white/10 text-[#71717A] dark:text-[#A1A1AA]"
                                              : "bg-black/5 text-[#71717A] dark:text-[#A1A1AA]"
                                          }`}
                                      >
                                        {b.status}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                                {/* Quick Reply Chips for booking status */}
                                {msg.quickReplies && msg.quickReplies.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-black/5 dark:border-white/10">
                                    {msg.quickReplies.map((qr, qrIdx) => (
                                      <button
                                        key={qrIdx}
                                        onClick={() => handleSendMessage(qr)}
                                        disabled={isLoading}
                                        className="rounded-full bg-white dark:bg-white/5 border border-black/10 dark:border-white/15 px-3 py-1.5 text-[10px] font-bold text-[#18181B] dark:text-[#F4F4F5] hover:bg-black/5 dark:hover:bg-white/10 hover:border-black/25 dark:hover:border-white/30 transition-all disabled:opacity-50"
                                      >
                                        {qr}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}

                  {/* AI CONCIERGE SKELETON LOADER */}
                  {isLoading && (
                    <div className="flex justify-start">
                      <AiMessageSkeletonLoader />
                    </div>
                  )}

                  {/* INLINE AUTH GATE (When unauthenticated client tries to confirm a booking) */}
                  {showAuthGateForDraft && (
                    <div className="rounded-2xl p-4 bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/20 space-y-3">
                      <div className="flex items-center gap-2 text-[#18181B] dark:text-[#FFFFFF]">
                        <Lock size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Sign In Required</span>
                      </div>
                      <p className="text-xs text-[#27272A] dark:text-[#E4E4E7] leading-snug">
                        Please sign in or create an account to finalize your booking for <strong>{showAuthGateForDraft.talentName}</strong>.
                      </p>
                      <div className="flex gap-2">
                        <Link
                          href="/client/auth"
                          className="flex-1 py-2 px-3 rounded-xl bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] text-[9px] font-bold uppercase tracking-wider text-center"
                        >
                          Log In / Register →
                        </Link>
                        <button
                          onClick={() => setShowAuthGateForDraft(null)}
                          className="py-2 px-3 rounded-xl bg-white dark:bg-white/10 text-[#71717A] dark:text-[#A1A1AA] text-[9px] font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Phase 1.3: "New message ↓" floating pill (only when scrolled up) */}
                <AnimatePresence>
                  {hasNewMessage && !isNearBottom && (
                    <motion.button
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      onClick={scrollToBottom}
                      className="absolute bottom-[7.5rem] left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-midnight/90 dark:bg-frost/90 text-white dark:text-midnight text-[10px] font-bold shadow-lg backdrop-blur-sm border border-white/10 dark:border-black/10 hover:scale-105 transition-transform"
                    >
                      New message <ArrowDown size={12} />
                    </motion.button>
                  )}
                </AnimatePresence>

                {/* Dynamic Quick Prompts Bar */}
                <div className="shrink-0 bg-white dark:bg-[#09090B] border-t border-black/5 dark:border-white/10 px-3 py-2 sm:py-2.5 flex gap-2 overflow-x-auto no-scrollbar" style={{ WebkitOverflowScrolling: "touch" }}>
                  {getLatestQuickReplies().map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(q)}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E4E4E7]/60 dark:border-[#27272A] bg-[#F4F4F5]/80 dark:bg-[#18181B] px-3 py-1.5 text-[9px] font-bold text-[#18181B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] hover:border-[#18181B]/30 transition-all active:scale-[0.97] disabled:opacity-50"
                    >
                      <span>{q}</span>
                    </button>
                  ))}
                </div>

                {/* Input Area — Phase 1.4: text-base on mobile to prevent iOS Safari auto-zoom */}
                <div className="shrink-0 border-t border-black/5 dark:border-white/10 bg-white dark:bg-[#09090B] p-3 sm:p-3.5">
                  <motion.form
                    animate={inputShake ? { x: [-8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
                    transition={{ duration: 0.35, ease: "easeInOut" }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendMessage();
                    }}
                    className="flex items-center gap-2.5"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask concierge or book talent..."
                      className="flex-1 rounded-full border border-black/10 dark:border-white/10 bg-[#FAFAFA] dark:bg-[#18181B]/50 px-4 py-2.5 text-base sm:text-xs font-medium text-[#18181B] dark:text-[#F4F4F5] placeholder:text-[#52525B] dark:placeholder:text-[#A1A1AA]/50 focus:border-[#18181B] dark:focus:border-white focus:outline-none transition-colors"
                      disabled={isLoading}
                    />
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-white border border-[#27272A] hover:bg-[#27272A] hover:scale-105 active:scale-95 transition-all shadow-[0_4px_12px_rgba(24,24,27,0.2)] disabled:opacity-50"
                      aria-label="Send message"
                    >
                      <Send size={15} className="ml-0.5 text-white" strokeWidth={1.75} />
                    </button>
                  </motion.form>
                </div>
              </>
            )}

            {/* --- MY TALENTS TAB --- */}
            {activeTab === "talents" && (
              <div className="flex-1 min-h-0 bg-[#FAFAFA] dark:bg-[#09090B]/70 flex flex-col overflow-hidden">
                {!selectedRoomId ? (
                  <div className="p-4 sm:p-5 flex-1 min-h-0 overflow-y-auto no-scrollbar">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <h4 className="text-[10px] font-black text-carbon dark:text-chrome uppercase tracking-widest">
                          {showArchivedClientRooms ? "Archived Chats" : "Active Connections"}
                        </h4>
                        <p className="text-xs text-carbon dark:text-chrome mt-0.5">
                          {showArchivedClientRooms ? "Chats you have archived." : "Directly message talents you have booked."}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowArchivedClientRooms((prev) => !prev)}
                        className="px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-carbon dark:text-chrome transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        {showArchivedClientRooms ? (
                          <>
                            <ArchiveRestore size={11} />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <Archive size={11} />
                            <span>Archived ({clientRooms.filter((r) => r.archivedByClient).length})</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {isLoadingRooms ? (
                        <RoomsListSkeletonLoader />
                      ) : clientRooms.filter((r) => showArchivedClientRooms ? r.archivedByClient : !r.archivedByClient).length === 0 ? (
                        <div className="p-8 text-center border border-dashed border-black/10 dark:border-white/10 rounded-2xl bg-white/50 dark:bg-white/5">
                          <Users size={24} className="mx-auto text-carbon dark:text-chrome mb-2 opacity-50" />
                          <p className="text-xs font-bold text-midnight dark:text-frost mb-1">
                            {showArchivedClientRooms ? "No Archived Chats" : "No Active Connections"}
                          </p>
                          <p className="text-[10px] text-carbon dark:text-chrome">
                            {showArchivedClientRooms ? "You haven't archived any conversations." : "Book talent through Concierge to start a conversation."}
                          </p>
                        </div>
                      ) : (
                        clientRooms
                          .filter((r) => showArchivedClientRooms ? r.archivedByClient : !r.archivedByClient)
                          .map((room) => (
                          <div
                            key={room.id}
                            onClick={() => setSelectedRoomId(room.id)}
                            className="bg-white dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl p-3.5 flex items-center justify-between hover:border-black/10 dark:hover:border-white/20 transition-all shadow-sm cursor-pointer group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-midnight dark:bg-frost flex items-center justify-center text-white dark:text-midnight font-black text-sm">
                                {(room.talent.user?.name || "T").charAt(0)}
                              </div>
                              <div>
                                <h5 className="text-xs font-black text-midnight dark:text-frost">
                                  {room.talent.user?.name || "Talent"}
                                </h5>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  {room.isAccepted ? (
                                    <>
                                      <ShieldCheck size={11} className="text-[#18181B] dark:text-[#FFFFFF]" />
                                      <span className="text-[9px] font-bold text-[#18181B] dark:text-[#FFFFFF] uppercase tracking-widest">
                                        Confirmed
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <div className="w-2 h-2 rounded-full bg-[#18181B] dark:bg-[#FFFFFF]" />
                                      <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest">
                                        Pending
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                title={room.archivedByClient ? "Unarchive chat" : "Archive chat"}
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  const targetState = !room.archivedByClient;
                                  const res = await archiveChatRoomAsClient(room.id, targetState);
                                  if (res.success) {
                                    setClientRooms((prev) =>
                                      prev.map((r) => (r.id === room.id ? { ...r, archivedByClient: targetState } : r))
                                    );
                                    toast.success(targetState ? "Chat archived" : "Chat unarchived");
                                  } else {
                                    toast.error(res.error || "Failed to update archive");
                                  }
                                }}
                                className="w-7 h-7 rounded-full hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center text-carbon dark:text-chrome transition-colors cursor-pointer"
                              >
                                {room.archivedByClient ? <ArchiveRestore size={12} /> : <Archive size={12} />}
                              </button>
                              <div className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-midnight dark:text-frost group-hover:bg-midnight dark:group-hover:bg-frost group-hover:text-white dark:group-hover:text-midnight transition-colors">
                                <MessageCircle size={14} />
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                    {/* Direct Chat Header */}
                    <div className="shrink-0 px-4 py-3 bg-white dark:bg-[#09090B] border-b border-black/5 dark:border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedRoomId(null)}
                          className="min-h-[36px] px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 flex items-center gap-1.5 text-midnight dark:text-frost text-xs font-semibold active:scale-95 transition-all"
                          aria-label="Back to messages list"
                        >
                          <ArrowLeft size={14} />
                          <span className="text-[11px] font-bold">Back</span>
                        </button>
                        <div>
                          <h4 className="text-xs font-black text-midnight dark:text-frost">
                            {selectedRoom?.talent.user?.name || "Talent"}
                          </h4>
                          <p className="text-[9px] uppercase font-bold text-carbon dark:text-chrome">
                            {selectedRoom?.isAccepted ? "Confirmed Booking" : "Pending Booking"}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!selectedRoom) return;
                          const targetState = !selectedRoom.archivedByClient;
                          const res = await archiveChatRoomAsClient(selectedRoom.id, targetState);
                          if (res.success) {
                            setClientRooms((prev) =>
                              prev.map((r) => (r.id === selectedRoom.id ? { ...r, archivedByClient: targetState } : r))
                            );
                            toast.success(targetState ? "Chat archived" : "Chat unarchived");
                          } else {
                            toast.error(res.error || "Failed to update archive");
                          }
                        }}
                        className="px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-carbon dark:text-chrome transition-colors cursor-pointer flex items-center gap-1"
                      >
                        {selectedRoom?.archivedByClient ? (
                          <>
                            <ArchiveRestore size={11} />
                            <span>Unarchive</span>
                          </>
                        ) : (
                          <>
                            <Archive size={11} />
                            <span>Archive</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Messages List */}
                    <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 bg-[#FAFAFA] dark:bg-[#09090B]/70 overscroll-contain" style={{ WebkitOverflowScrolling: "touch" }}>
                      {selectedRoom?.messages.map((msg: any) => {
                        const isMe = msg.senderId === (session?.user as any)?.id;
                        const isMOA = isMOAMessage(msg.text);

                        if (isMOA) {
                          const moaPayload = parseMOAMessage(msg.text);
                          if (moaPayload) {
                            return (
                              <div key={msg.id} className="w-full flex justify-center py-1.5">
                                <MOAChatCard
                                  moa={moaPayload}
                                  isClientView={true}
                                  onOpenDocument={() => {
                                    setActiveMOADoc(moaPayload);
                                    setActiveMOAMessageId(msg.id);
                                    setIsMOADocOpen(true);
                                  }}
                                />
                              </div>
                            );
                          }
                        }

                        return (
                          <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                            <div
                              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs whitespace-pre-wrap ${isMe
                                  ? "bg-midnight dark:bg-frost text-white dark:text-midnight rounded-br-sm shadow-md font-medium"
                                  : "bg-white dark:bg-white/5 text-midnight dark:text-frost border border-black/5 dark:border-white/10 shadow-sm rounded-bl-sm font-medium"
                                }`}
                            >
                              <p>{msg.text}</p>
                              {msg.attachment && (
                                <a
                                  href={msg.attachment}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-2 text-[9px] uppercase font-bold tracking-widest underline block opacity-80 hover:opacity-100"
                                >
                                  View Attachment
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      <div ref={talentMessagesEndRef} />
                    </div>

                    {/* Direct Chat Input — Phase 1.4: text-base on mobile */}
                    {selectedRoom?.isAccepted ? (
                      <div className="shrink-0 border-t border-black/5 dark:border-white/10 bg-white dark:bg-[#09090B] p-3 flex gap-2 items-center">
                        <input
                          type="file"
                          ref={talentFileInputRef}
                          onChange={handleTalentFileChange}
                          accept="image/*,application/pdf"
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => talentFileInputRef.current?.click()}
                          disabled={isUploadingTalentFile || isSendingTalent}
                          title="Attach File"
                          className="w-9 h-9 min-w-0 px-0 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white transition-colors flex items-center justify-center font-bold text-sm cursor-pointer disabled:opacity-50"
                        >
                          {isUploadingTalentFile ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : "+"}
                        </button>
                        <form onSubmit={handleSendTalentMessage} className="flex-1 flex gap-2">
                          <input
                            type="text"
                            value={talentMessageText}
                            onChange={(e) => setTalentMessageText(e.target.value)}
                            placeholder="Message talent..."
                            className="flex-1 rounded-xl border border-black/10 dark:border-white/10 bg-[#FAFAFA] dark:bg-[#18181B]/50 px-3.5 py-2 text-base sm:text-xs font-medium text-midnight dark:text-frost focus:border-midnight dark:focus:border-frost focus:outline-none transition-colors"
                            disabled={isSendingTalent}
                          />
                          <button
                            type="submit"
                            disabled={!talentMessageText.trim() || isSendingTalent}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white border border-[#18181B]/40 disabled:opacity-50 transition"
                          >
                            <Send size={13} />
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div className="shrink-0 p-3 bg-[#F4F4F5] border-t border-[#E4E4E7] text-center">
                        <p className="text-[10px] font-bold text-[#71717A] uppercase tracking-widest">
                          Waiting for Talent to Accept
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* In-Chat Talent Profile Quick-View Sheet */}
            <TalentProfileModal
              talentIdentifier={inspectingTalentId}
              isOpen={!!inspectingTalentId}
              onClose={() => setInspectingTalentId(null)}
              onBookTalent={(t) => {
                setInspectingTalentId(null);
                handleOpenBookingIntake(t);
              }}
            />

            {/* Client MOA Review & Signing Document Modal */}
            <MOADocumentModal
              isOpen={isMOADocOpen}
              onClose={() => setIsMOADocOpen(false)}
              moa={activeMOADoc}
              messageId={activeMOAMessageId || undefined}
              isClientView={true}
              currentUserId={(session?.user as any)?.id}
              currentUserName={(session?.user as any)?.name || "Client"}
              onSignedSuccess={async (updatedMOA) => {
                setActiveMOADoc(updatedMOA);
                await loadRooms(true);
                toast.success("Memorandum of Agreement signed! Your booking is confirmed.");
              }}
            />

            {/* Clear Chat Confirmation Modal (Yes / No) */}
            <AnimatePresence>
              {showClearConfirm && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="absolute inset-0 z-50 bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
                  onClick={() => setShowClearConfirm(false)}
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 8 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[310px] rounded-3xl bg-white dark:bg-[#18181B] p-5 shadow-2xl border border-black/10 dark:border-white/15 text-center space-y-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="clear-chat-title"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-black/5 dark:bg-white/10 text-[#18181B] dark:text-[#FFFFFF] mx-auto flex items-center justify-center border border-black/5 dark:border-white/10">
                      <RotateCcw size={18} />
                    </div>

                    <div className="space-y-1.5">
                      <h4
                        id="clear-chat-title"
                        className="text-sm font-heading font-black text-[#18181B] dark:text-[#FFFFFF] tracking-tight"
                      >
                        Clear Chat History?
                      </h4>
                      <p className="text-xs font-sans text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
                        Are you sure you want to clear your conversation? This will reset all messages and active booking drafts.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowClearConfirm(false)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15 text-xs font-sans font-bold text-[#18181B] dark:text-[#FFFFFF] transition"
                      >
                        No
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowClearConfirm(false);
                          handleClearChat();
                        }}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#18181B] hover:bg-black dark:bg-white dark:hover:bg-white/95 text-xs font-sans font-bold text-white dark:text-[#18181B] shadow-md transition"
                      >
                        Yes
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-gradient-to-r from-[#18181B] to-[#27272A] text-white hover:brightness-110 shadow-[0_8px_30px_rgba(24,24,27,0.20)] hover:shadow-[0_12px_35px_rgba(24,24,27,0.30)] ring-2 ring-[#18181B]/50 transition-all border-4 border-white dark:border-[#18181B]"
        aria-label="Toggle concierge assistant"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <motion.div
              key="close-icon"
              initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.18, ease: "easeInOut" }}
            >
              <X size={24} className="stroke-[2.5]" />
            </motion.div>
          ) : (
            <motion.div
              key="chat-icon"
              initial={{ rotate: 90, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -90, opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.18, ease: "easeInOut" }}
              className="relative flex items-center justify-center"
            >
              <MessageCircle size={24} className="stroke-[2.5]" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-white border-2 border-[#18181B]"></span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
