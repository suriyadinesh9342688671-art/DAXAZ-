import { Globe, Smartphone, Megaphone, PenTool, Palette } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type ServiceCategory = Database["public"]["Enums"]["service_category"];

export interface ServiceInfo {
  id: ServiceCategory;
  title: string;
  description: string;
  icon: typeof Globe;
}

export const services: ServiceInfo[] = [
  {
    id: "web-development",
    title: "Web Development",
    description: "Custom websites and web applications built with cutting-edge technologies for optimal performance.",
    icon: Globe,
  },
  {
    id: "app-development",
    title: "App Development",
    description: "Native and cross-platform mobile applications designed for seamless user experiences.",
    icon: Smartphone,
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    description: "Strategic marketing campaigns that drive engagement, traffic, and conversions.",
    icon: Megaphone,
  },
  {
    id: "content-creation",
    title: "Content Creation",
    description: "Compelling content that tells your story and connects with your audience.",
    icon: PenTool,
  },
  {
    id: "graphic-designing",
    title: "Graphic Designing",
    description: "Visual designs that captivate, communicate, and elevate your brand identity.",
    icon: Palette,
  },
];

export function getServiceBySlug(slug: string): ServiceInfo | undefined {
  return services.find((s) => s.id === slug);
}
