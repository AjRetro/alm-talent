// src/app/roster/loading.tsx
import { RosterPageSkeleton } from "@/components/atoms/SkeletonPrimitives";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";

export default function RosterLoading() {
  return (
    <>
      <Navbar />
      <RosterPageSkeleton />
      <Footer />
    </>
  );
}
