// src/app/roster/[id]/loading.tsx
import { TalentProfileSkeleton } from "@/components/atoms/SkeletonPrimitives";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";

export default function TalentProfileLoading() {
  return (
    <>
      <Navbar />
      <TalentProfileSkeleton />
      <Footer />
    </>
  );
}
