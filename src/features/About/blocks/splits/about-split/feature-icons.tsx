import {
  Award,
  BadgeCheck,
  Droplets,
  Flower2,
  Gem,
  HandHeart,
  Heart,
  Leaf,
  Paintbrush,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Sun,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { AboutFeatureIcon } from "@/config/types/pages/About/about-sections.types";

/**
 * The icons a merchant can pick for an about-page feature. Line icons, so
 * they take the store's primary colour. Keys are stored in the config and
 * must match admin's picker (online-store/customiser/.../feature-icons).
 */
export const ABOUT_FEATURE_ICONS: Record<AboutFeatureIcon, LucideIcon> = {
  leaf: Leaf,
  sparkles: Sparkles,
  handHeart: HandHeart,
  brush: Paintbrush,
  droplets: Droplets,
  shield: ShieldCheck,
  gem: Gem,
  sun: Sun,
  flower: Flower2,
  heart: Heart,
  star: Star,
  award: Award,
  users: Users,
  truck: Truck,
  badge: BadgeCheck,
  smile: Smile,
};
