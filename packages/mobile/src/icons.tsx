import {
  AirVent, Bath, BatteryCharging, BedDouble, Brush, Bug, CookingPot, Droplets, Fan, Hammer, House, Lightbulb,
  Paintbrush, Plug, Refrigerator, Settings, ShieldCheck, Sofa, Sparkles, Sun, WashingMachine, Wrench, Zap,
  type LucideIcon,
} from "lucide-react-native"

/** Icon names stored in the database (categories.icon / services.icon) → lucide components. */
const ICONS: Record<string, LucideIcon> = {
  "air-vent": AirVent, bath: Bath, "battery-charging": BatteryCharging, "bed-double": BedDouble, brush: Brush, bug: Bug,
  "cooking-pot": CookingPot, droplets: Droplets, fan: Fan, hammer: Hammer, home: House, lightbulb: Lightbulb,
  paintbrush: Paintbrush, plug: Plug, refrigerator: Refrigerator, settings: Settings, "shield-check": ShieldCheck,
  sofa: Sofa, sparkles: Sparkles, sun: Sun, "washing-machine": WashingMachine, wrench: Wrench, zap: Zap,
}

export function ServiceIcon({ name, size = 22, color }: { name: string | null | undefined; size?: number; color: string }) {
  const Icon = (name && ICONS[name]) || Wrench
  return <Icon size={size} color={color} />
}
