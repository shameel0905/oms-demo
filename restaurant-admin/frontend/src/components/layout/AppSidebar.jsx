import { Link, useLocation } from 'react-router-dom'
import {
  Bike,
  LayoutDashboard,
  ShoppingCart,
  Users,
  Package,
  ShoppingBag,
  BarChart3,
  Megaphone,
  Settings,
  ChevronRight,
  UtensilsCrossed,
  Layers,
  Monitor,
  Wallet,
} from 'lucide-react'
import { useAppSelector } from '@/store/hooks'
import { selectCurrentBranch, selectIsAllBranches, selectPendingOrders, selectAuth } from '@/store/selectors'
import { NAV_CHILD_PERMISSIONS, NAV_PERMISSIONS, hasPermission } from '@/lib/permissions'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'

const navItems = [
  { title: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { title: 'POS', icon: Monitor, href: '/pos', target: '_blank' },
  { title: 'Orders', icon: ShoppingCart, href: '/orders' },
  { title: 'Rides', icon: Bike, href: '/rides' },
  { title: 'Customers', icon: Users, href: '/customers' },
  {
    title: 'Expenses',
    icon: Wallet,
    children: [
      { title: 'All Expenses', href: '/expenses' },
      { title: 'Analytics', href: '/expenses?tab=analytics' },
      { title: 'Expense Categories', href: '/expenses/categories' },
    ],
  },
  {
    title: 'Products',
    icon: Package,
    children: [
      { title: 'All Products', href: '/products' },
      { title: 'Categories', href: '/products/categories' },
      { title: 'Addons', href: '/products/addons' },
      { title: 'Make it Meal', href: '/products/meals' },
      { title: 'Brands/Collections', href: '/products/brands' },
      { title: 'Order Reviews', href: '/products/reviews' },
    ],
  },
  { title: 'Abandoned Carts', icon: ShoppingBag, href: '/abandoned-carts' },
  {
    title: 'Reports',
    icon: BarChart3,
    children: [
      { title: 'All reports', href: '/reports?tab=detailed' },
      { title: 'Branch overview', href: '/reports?tab=overview' },
      { title: 'Combined report', href: '/reports?tab=combined' },
      { title: 'P&L statement', href: '/reports?tab=pnl' },
      { title: 'Shift closing', href: '/reports?tab=shift' },
    ],
  },
  {
    title: 'Marketing & Promotions',
    icon: Megaphone,
    children: [
      { title: 'Deals', href: '/marketing/deals' },
      { title: 'Sections', href: '/marketing/sections' },
      { title: 'Coupons', href: '/marketing/coupons' },
      { title: 'Discounts', href: '/marketing/discounts' },
      { title: 'Offers', href: '/marketing/offers' },
      { title: 'Card Offers', href: '/marketing/card-offers' },
      { title: 'Integrations', href: '/marketing/integrations' },
    ],
  },
  {
    title: 'Settings',
    icon: Settings,
    children: [
      { title: 'Integration Settings', href: '/settings/integrations' },
      { title: 'Payment Gateways', href: '/settings/payment' },
      { title: 'Delivery Charges', href: '/settings/shipping' },
      { title: 'Tax Codes', href: '/settings/tax-codes' },
      { title: 'Order Tracking', href: '/settings/tracking' },
      { title: 'Website Theme', href: '/settings/theme' },
      { title: 'Review Invites', href: '/settings/reviews' },
      { title: 'Abandoned Cart Email', href: '/settings/abandoned-cart-email' },
      { title: 'Order Update Email', href: '/settings/order-update-email' },
      { title: 'Users & Roles', href: '/settings/users' },
      { title: 'Roles', href: '/settings/roles' },
      { title: 'Branches', href: '/settings/branches' },
      // { title: 'Appearance', href: '/settings/appearance' },
    ],
  },
]

function PendingBadge({ count }) {
  if (!count) return null
  return (
    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-amber-500 px-1 text-[10px] font-bold text-amber-950">
      {count}
    </span>
  )
}

function NavItem({ item, pendingCount = 0 }) {
  const location = useLocation()
  const fullPath = location.pathname + location.search
  const isOrders = item.title === 'Orders'
  const isActive = item.href
    ? item.href === '/orders'
      ? location.pathname === '/orders' || location.pathname.startsWith('/orders/')
      : location.pathname === item.href
    : item.children?.some((c) => location.pathname === c.href.split('?')[0])

  const isChildActive = (childHref) => {
    if (childHref.includes('?')) {
      return fullPath === childHref
    }
    return (
      location.pathname === childHref &&
      !item.children?.some((c) => c.href.includes('?') && fullPath === c.href)
    )
  }

  if (item.children) {
    return (
      <Collapsible defaultOpen={isActive} className="group/collapsible">
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton tooltip={item.title}>
              <item.icon />
              <span>{item.title}</span>
              <ChevronRight className="ml-auto size-4 shrink-0 transition-transform group-data-[state=open]/collapsible:rotate-90" />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.children.map((child) => (
                <SidebarMenuSubItem key={child.href}>
                  <SidebarMenuSubButton asChild isActive={isChildActive(child.href)}>
                    <Link to={child.href}>{child.title}</Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    )
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
        <Link
          to={item.href}
          target={item.target}
          rel={item.target === '_blank' ? 'noopener noreferrer' : undefined}
          className="flex w-full items-center gap-2"
        >
          <item.icon />
          <span>{item.title}</span>
          {isOrders ? <PendingBadge count={pendingCount} /> : null}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

export function AppSidebar() {
  const pendingCount = useAppSelector(selectPendingOrders).length
  const allMode = useAppSelector(selectIsAllBranches)
  const currentBranch = useAppSelector(selectCurrentBranch)
  const { user } = useAppSelector(selectAuth)
  const permissions = user?.permissions || []

  const visibleNav = navItems
    .map((item) => {
      const parentPerm = NAV_PERMISSIONS[item.title]
      if (item.children) {
        const children = item.children.filter((child) => {
          const perm = NAV_CHILD_PERMISSIONS[child.title] || parentPerm
          return !perm || hasPermission(permissions, perm)
        })
        if (!children.length) return null
        return { ...item, children }
      }
      if (parentPerm && !hasPermission(permissions, parentPerm)) return null
      return item
    })
    .filter(Boolean)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <UtensilsCrossed className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Demo OMS</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {allMode ? 'All locations' : currentBranch?.name || 'Restaurant Portal'}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleNav.map((item) => (
                <NavItem key={item.title} item={item} pendingCount={pendingCount} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <p className="flex items-center gap-1.5 px-2 text-xs text-muted-foreground">
          <Layers className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {allMode ? 'Combined network view' : currentBranch?.name || 'Branch view'}
          </span>
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
