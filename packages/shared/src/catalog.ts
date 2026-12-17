/**
 * Starting catalogue (copied from the prototype). It is loaded into the `categories` and
 * `services` tables by the seed migration; the apps read the live list from the database,
 * so the admin can change prices without a new app release.
 *
 * `icon` is a lucide icon name (lucide-react / lucide-react-native).
 */
export type CatalogService = {
  id: string
  name: string
  description: string
  price: number
  duration: string
  icon: string
}
export type CatalogCategory = {
  id: string
  name: string
  short: string
  description: string
  icon: string
  services: CatalogService[]
}

const s = (id: string, name: string, description: string, price: number, duration: string, icon: string): CatalogService => ({
  id, name, description, price, duration, icon,
})

export const CATALOG: CatalogCategory[] = [
  {
    id: "electrical", name: "Electrical Services", short: "Electrical", description: "Electricians, wiring and power repairs", icon: "zap",
    services: [
      s("electrician", "Electrician Visit", "Inspection and electrical fault finding", 149, "30 min", "zap"),
      s("fan-install", "Fan Installation & Repair", "Ceiling, wall and exhaust fan service", 199, "30–45 min", "fan"),
      s("light-install", "Light Installation", "LED, tube light and decorative fitting", 99, "20–40 min", "lightbulb"),
      s("switch-repair", "Switch & Socket Repair", "Loose, burnt or damaged points", 79, "20 min", "plug"),
      s("wiring", "House Wiring", "New wiring and electrical repair work", 249, "Site visit", "wrench"),
      s("mcb", "MCB & Fuse Repair", "Tripping MCB and fuse replacement", 199, "40 min", "shield-check"),
      s("inverter", "Inverter & Battery", "Installation and connection service", 349, "60 min", "battery-charging"),
    ],
  },
  {
    id: "plumbing", name: "Plumbing Services", short: "Plumber", description: "Leaks, fittings and water systems", icon: "droplets",
    services: [
      s("plumber", "Plumber Visit", "Inspection for plumbing and leakage work", 149, "30 min", "droplets"),
      s("tap-repair", "Tap & Mixer Repair", "Leaking tap and mixer replacement", 149, "30 min", "wrench"),
      s("leak-repair", "Water Leakage Repair", "Pipe and concealed leakage diagnosis", 249, "45 min", "droplets"),
      s("basin-sink", "Basin & Sink Fitting", "New fitting, blockage and drain work", 399, "60 min", "bath"),
      s("toilet-repair", "Toilet Repair", "Flush, seat and drainage repair", 299, "45 min", "bath"),
      s("tank-clean", "Water Tank Cleaning", "Hygienic overhead tank cleaning", 599, "90 min", "sparkles"),
      s("water-pump", "Motor & Water Pump", "Pump fitting and flow troubleshooting", 449, "60 min", "settings"),
    ],
  },
  {
    id: "solar", name: "Solar & Power", short: "Solar", description: "Rooftop solar installation and care", icon: "sun",
    services: [
      s("solar-survey", "Free Solar Survey", "Rooftop feasibility and savings estimate", 0, "45 min", "sun"),
      s("solar-install", "Rooftop Solar Installation", "Complete home solar setup", 55000, "3–7 days", "sun"),
      s("solar-clean", "Solar Panel Cleaning", "Safe panel washing and output check", 499, "60 min", "sparkles"),
      s("solar-inverter", "Solar Inverter Repair", "Inverter fault and connection repair", 699, "60 min", "battery-charging"),
      s("solar-battery", "Solar Battery Service", "Battery testing and replacement support", 499, "45 min", "battery-charging"),
      s("solar-inspection", "System Inspection", "Wiring, structure and output inspection", 399, "60 min", "shield-check"),
      s("solar-amc", "Solar Annual Care", "Yearly preventive maintenance plan", 1499, "Annual", "sun"),
    ],
  },
  {
    id: "home-care", name: "Cleaning & Home Care", short: "Home Care", description: "Dusting, mopping and deep cleaning", icon: "sparkles",
    services: [
      s("dust-mop", "Dusting & Mopping", "Everyday floor and surface cleaning", 399, "60 min", "brush"),
      s("bath-clean", "Bathroom Cleaning", "Deep cleaning and stain removal", 499, "60–90 min", "bath"),
      s("kitchen-clean", "Kitchen Cleaning", "Degreasing and deep surface cleaning", 799, "2 hr", "cooking-pot"),
      s("home-clean", "Full Home Cleaning", "Complete room-by-room deep cleaning", 1999, "4–6 hr", "home"),
      s("sofa", "Sofa Cleaning", "Machine cleaning for fabric sofas", 599, "60 min", "sofa"),
      s("carpet", "Carpet & Mattress", "Deep vacuum and stain treatment", 399, "45 min", "bed-double"),
      s("pest", "Pest Control", "Cockroach and general pest treatment", 899, "90 min", "bug"),
    ],
  },
  {
    id: "appliance", name: "Appliance & Skilled Work", short: "Appliance", description: "Home appliances and trusted workers", icon: "wrench",
    services: [
      s("ac-service", "AC Service & Repair", "Installation, cleaning and cooling repair", 599, "60–90 min", "air-vent"),
      s("fridge", "Refrigerator Repair", "Cooling and electrical fault diagnosis", 399, "45 min", "refrigerator"),
      s("washing", "Washing Machine Repair", "Top and front load machine repair", 399, "45 min", "washing-machine"),
      s("geyser", "Geyser Service", "Installation, repair and descaling", 349, "60 min", "bath"),
      s("ro", "RO Water Purifier", "Service, filter and installation work", 399, "45 min", "droplets"),
      s("carpenter", "Carpenter Work", "Furniture, door and fixture repairs", 249, "45 min", "hammer"),
      s("painting", "Painter & Wall Work", "Painting and minor wall repair", 499, "Site visit", "paintbrush"),
    ],
  },
]

export const POPULAR_IDS = ["electrician", "plumber", "solar-clean", "dust-mop", "ac-service"]
