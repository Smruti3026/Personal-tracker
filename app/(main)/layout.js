import Sidebar from "@/components/Sidebar";
import BottomNav from "@/components/BottomNav";
import AccentLoader from "@/components/AccentLoader";

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex text-ink">
      <AccentLoader />
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content area */}
      <main className="flex-1 min-w-0 px-3 py-5 sm:px-6 sm:py-8 lg:px-8 pb-28 md:pb-10 overflow-x-hidden">
        <div className="max-w-5xl mx-auto w-full">{children}</div>
      </main>

      {/* Mobile bottom navigation */}
      <BottomNav />
    </div>
  );
}
