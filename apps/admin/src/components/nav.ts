import {
  BarChart3, Bell, CalendarCheck, LayoutDashboard, Map, Megaphone, MessageSquareWarning, Settings, Tag, UserCheck, Users, Wallet, Wrench,
  type LucideIcon,
} from "lucide-react"

export type NavItem = { href: string; label: string; icon: LucideIcon; day?: number }

/** Same sections as the prototype admin. `day` = plan day the page is built. */
export const SECTIONS: [string, NavItem[]][] = [
  [
    "Daily work",
    [
      { href: "/", label: "Overview", icon: LayoutDashboard },
      { href: "/map", label: "Live map", icon: Map, day: 4 },
      { href: "/bookings", label: "Bookings", icon: CalendarCheck, day: 3 },
      { href: "/payments", label: "Payments", icon: Wallet, day: 4 },
    ],
  ],
  [
    "People",
    [
      { href: "/applications", label: "Partner applications", icon: UserCheck, day: 3 },
      { href: "/professionals", label: "Professionals", icon: Wrench, day: 4 },
      { href: "/customers", label: "Customers", icon: Users, day: 3 },
      { href: "/feedback", label: "Reviews & complaints", icon: MessageSquareWarning, day: 4 },
    ],
  ],
  [
    "Business",
    [
      { href: "/services", label: "Services & pricing", icon: Tag, day: 4 },
      { href: "/offers", label: "Offers & coupons", icon: Megaphone, day: 4 },
      { href: "/notifications", label: "Notifications", icon: Bell, day: 4 },
      { href: "/reports", label: "Reports", icon: BarChart3, day: 4 },
      { href: "/settings", label: "Settings", icon: Settings, day: 4 },
    ],
  ],
]

export const NAV = SECTIONS.flatMap(([, items]) => items)
