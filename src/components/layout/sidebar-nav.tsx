'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart, LayoutGrid, Sparkles, Utensils, Soup } from 'lucide-react';

import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';

export function SidebarNav() {
  const pathname = usePathname();

  const menuItems = [
    { href: '/', label: 'Floor Plan', icon: LayoutGrid },
    { href: '/kitchen', label: 'Kitchen', icon: Soup },
    { href: '/analytics', label: 'Analytics', icon: BarChart },
    { href: '/optimize', label: 'Table Optimizer', icon: Sparkles },
  ];

  return (
    <>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <Utensils className="w-8 h-8 text-accent" />
          <h1 className="text-xl font-semibold text-white">Smart Dine</h1>
        </div>
      </SidebarHeader>
      <SidebarMenu>
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <Link href={item.href} legacyBehavior passHref>
              <SidebarMenuButton
                isActive={pathname === item.href}
                tooltip={item.label}
              >
                <item.icon />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </>
  );
}
