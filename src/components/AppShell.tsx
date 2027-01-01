import { Outlet } from "react-router-dom";
import Header from "./Header";
import TabBar from "./TabBar";

export default function AppShell() {
  return (
    <div className="min-h-svh pb-20 md:pb-8">
      <Header />
      <Outlet />
      <TabBar className="fixed inset-x-0 bottom-0 z-20 grid h-[calc(3.75rem+env(safe-area-inset-bottom))] grid-cols-3 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden" />
    </div>
  );
}
