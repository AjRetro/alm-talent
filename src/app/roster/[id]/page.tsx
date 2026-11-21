// src/app/roster/[id]/page.tsx
import { notFound } from "next/navigation";
import { getTalentById } from "@/actions/roster";
import TalentProfileClient from "./TalentProfileClient";

export default async function TalentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await getTalentById(id);

  if (!res.success || !res.data) {
    notFound();
  }

  return <TalentProfileClient initialTalent={res.data} />;
}
