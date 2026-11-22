// src/app/partners/loading.tsx
import { PartnerPageSkeleton } from "@/components/atoms/SkeletonPrimitives";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";

export default function PartnerLoading() {
  return (
    <>
      <Navbar />
      <PartnerPageSkeleton />
      <Footer />
    </>
  );
}
