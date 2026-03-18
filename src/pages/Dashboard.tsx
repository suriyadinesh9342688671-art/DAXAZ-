import { useParams, Navigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { ChatArea } from "@/components/ChatArea";
import { getServiceBySlug } from "@/lib/services";
import type { Database } from "@/integrations/supabase/types";

type ServiceCategory = Database["public"]["Enums"]["service_category"];

export default function Dashboard() {
  const { service } = useParams<{ service: string }>();
  const serviceInfo = service ? getServiceBySlug(service) : undefined;

  if (!serviceInfo) return <Navigate to="/dashboard/web-development" replace />;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center gap-3 border-b px-4 bg-background/80 backdrop-blur-sm shrink-0">
            <SidebarTrigger />
            <div className="flex items-center gap-2">
              <serviceInfo.icon className="h-5 w-5 text-primary" />
              <h1 className="font-semibold text-lg">{serviceInfo.title}</h1>
            </div>
          </header>
          <ChatArea service={service as ServiceCategory} />
        </div>
      </div>
    </SidebarProvider>
  );
}
