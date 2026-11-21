// src/app/roster/[id]/layout.tsx
import type { Metadata } from "next";
import prisma from "@/lib/prisma";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { id },
          { talentProfile: { id } },
          { name: { equals: id, mode: "insensitive" } },
        ],
        role: "TALENT",
      },
      include: {
        talentProfile: {
          include: {
            images: true,
          },
        },
      },
    });

    if (!user || !user.talentProfile) {
      return {
        title: "Talent Not Found",
        description: "The requested talent portfolio could not be located on the ALM Agency roster.",
      };
    }

    const name = user.name;
    const category = user.talentProfile.category || "Exclusive Talent";
    const bioText = user.talentProfile.bio
      ? user.talentProfile.bio.replace(/\s+/g, " ").trim()
      : `Discover ${name}, ${category} represented exclusively by ALM Agency. Secure private bookings and corporate appearances.`;
    const description = bioText.length > 160 ? `${bioText.slice(0, 157)}...` : bioText;
    const profileImage = user.image || user.talentProfile.images?.[0]?.url || "/ALM_logo.png";

    return {
      title: `${name} — ${category}`,
      description,
      openGraph: {
        title: `${name} — ${category} | ALM Agency`,
        description,
        url: `https://alm-talent.com/roster/${id}`,
        siteName: "ALM Agency Roster",
        type: "profile",
        images: [
          {
            url: profileImage,
            width: 800,
            height: 1000,
            alt: `${name} portfolio preview`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `${name} — ${category} | ALM Agency`,
        description,
        images: [profileImage],
      },
    };
  } catch (error) {
    return {
      title: "Talent Profile",
      description: "Exclusive talent representation and event booking on ALM Agency.",
    };
  }
}

export default function TalentProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

