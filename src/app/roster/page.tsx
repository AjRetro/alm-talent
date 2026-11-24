// src/app/roster/page.tsx
import type { Metadata } from "next";
import { getRoster, getRosterEvents, getRosterVitals } from "@/actions/roster";
import RosterClient, {
  type RosterTalent,
  type RosterEvent,
  type RosterVital,
} from "./RosterClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Talent Roster | ALM Talent & Event Management",
  description:
    "Explore the verified ALM agency roster. Transparent rates, real-time availability, and dual-signed contracts for high-fashion, commercial, and enterprise events.",
};

interface RosterPageProps {
  searchParams?: Promise<{
    category?: string;
    q?: string;
  }>;
}

export default async function RosterPage(props: RosterPageProps) {
  const searchParams = props.searchParams ? await props.searchParams : {};
  const category = searchParams.category;
  const query = searchParams.q;

  const [rosterRes, eventsRes, vitalsRes] = await Promise.all([
    getRoster(),
    getRosterEvents(),
    getRosterVitals(),
  ]);

  const talents = (rosterRes && rosterRes.success && rosterRes.data ? rosterRes.data : []) as RosterTalent[];
  const events = (eventsRes || []) as RosterEvent[];
  const vitals = (vitalsRes || []) as RosterVital[];

  return (
    <RosterClient
      initialTalents={talents}
      initialEvents={events}
      initialVitals={vitals}
      initialCategory={category}
      initialQuery={query}
    />
  );
}
