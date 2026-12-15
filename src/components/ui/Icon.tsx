import { Activity, AlertCircle, Baby, BookOpenCheck, Building2, Check, ChevronLeft, ChevronRight, ChevronUp, Copy, GraduationCap, HandHeart, HeartPulse, Mail, MapPin, Menu, MessageCircle, Phone, UserCheck, Users, X, ArrowRight, ArrowUpRight, type LucideProps } from "lucide-react";

const MAP = {
  "heart-pulse": HeartPulse, activity: Activity, baby: Baby, "graduation-cap": GraduationCap, "hand-heart": HandHeart,
  "user-check": UserCheck, "book-open-check": BookOpenCheck, users: Users, "building-2": Building2, check: Check,
  phone: Phone, message: MessageCircle, mail: Mail, pin: MapPin, menu: Menu, x: X, up: ChevronUp, left: ChevronLeft,
  right: ChevronRight, alert: AlertCircle, copy: Copy, arrow: ArrowRight, "arrow-up-right": ArrowUpRight,
} as const;
export type IconName = keyof typeof MAP;

export function Icon({ name, size = 24, ...rest }: { name: IconName; size?: number } & LucideProps) {
  const C = MAP[name];
  return <C size={size} strokeWidth={1.75} aria-hidden="true" focusable="false" {...rest} />;
}
