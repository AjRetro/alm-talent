// src/app/client/dashboard/loading.tsx
import { ClientDashboardSkeleton } from "@/components/atoms/SkeletonPrimitives";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";

export default function ClientDashboardLoading() {
  return (
    <>
      <Navbar />
      <ClientDashboardSkeleton />
      <Footer />
    </>
  );
}
