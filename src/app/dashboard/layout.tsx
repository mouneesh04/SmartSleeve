import { DashboardHeader } from '@/components/dashboard-header';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="relative flex min-h-screen">
        <DashboardSidebar />
        <main className="flex-1 md:p-8 p-4">
          <DashboardHeader />
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
