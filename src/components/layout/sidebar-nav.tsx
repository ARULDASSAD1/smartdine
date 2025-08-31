'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart, LayoutGrid, Sparkles, Utensils, Soup, BookHeart, Armchair } from 'lucide-react';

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
    { href: '/admin/menu', label: 'Menu Management', icon: BookHeart },
    { href: '/admin/tables', label: 'Table Management', icon: Armchair },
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
            <SidebarMenuButton
              asChild
              isActive={pathname === item.href}
              tooltip={item.label}
            >
              <Link href={item.href}>
                <item.icon />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </>
  );
}
