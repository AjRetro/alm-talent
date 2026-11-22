// src/app/client/settings/loading.tsx
import { ClientDashboardSkeleton } from "@/components/atoms/SkeletonPrimitives";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";

export default function ClientSettingsLoading() {
  return (
    <>
      <Navbar />
      <ClientDashboardSkeleton />
      <Footer />
    </>
  );
}
