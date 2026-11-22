// src/app/client/loading.tsx
import { ClientDashboardSkeleton } from "@/components/atoms/SkeletonPrimitives";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";

export default function ClientLoading() {
  return (
    <>
      <Navbar />
      <ClientDashboardSkeleton />
      <Footer />
    </>
  );
}
