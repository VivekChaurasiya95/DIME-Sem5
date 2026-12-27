"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowRight, Menu, X, Sparkles, LayoutDashboard } from "lucide-react";
import { DimeLogo } from "@/components/brand/DimeLogo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";

interface LandingNavbarProps {
  isAuthenticated?: boolean;
  userName?: string | null;
}

const NAV_LINKS = [
  { label: "Features", href: "/#capabilities" },
  { label: "How It Works", href: "/#pipeline" },
  { label: "Scoring", href: "/#scoring" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export function LandingNavbar({ isAuthenticated, userName }: LandingNavbarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const effectiveAuth = isAuthenticated ?? Boolean(session?.user);
  const effectiveName = userName ?? session?.user?.name ?? null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full h-16 bg-[#FCFAF7]/92 dark:bg-[#141311]/92 backdrop-blur-xl border-b border-[#E7E0D7]/80 dark:border-[#34302B]/80 transition-shadow duration-200 ${scrolled ? "shadow-xs" : "shadow-none"
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <DimeLogo size="md" />
          <span className="font-display font-bold text-lg tracking-tight text-[#211D19] dark:text-[#F4F0E9] leading-none">
            DIME
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-0.5 lg:gap-1">
          {NAV_LINKS.map((item) => {
            const isActive = !item.href.includes("#") && pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 lg:px-3.5 py-2 rounded-xl text-sm transition-colors whitespace-nowrap ${isActive
                  ? "text-[#211D19] dark:text-[#F4F0E9] bg-[#EFEAE2]/80 dark:bg-[#26231F] font-semibold"
                  : "text-[#625B54] dark:text-[#C1B8AD] hover:text-[#211D19] dark:hover:text-[#F4F0E9] hover:bg-[#F6F2EC] dark:hover:bg-[#201E1B] font-medium"
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />

          {effectiveAuth ? (
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <Link href="/dashboard">
                <Button
                  variant="outline"
                  className="h-9 px-3.5 rounded-xl border-[#E7E0D7] dark:border-[#34302B] bg-white/80 dark:bg-[#201E1B] text-[#211D19] dark:text-[#F4F0E9] hover:bg-[#F6F2EC] dark:hover:bg-[#26231F] text-sm font-semibold whitespace-nowrap"
                >
                  <LayoutDashboard className="w-4 h-4 mr-1.5 text-[#EA580C] dark:text-[#F97316]" />
                  Dashboard
                </Button>
              </Link>
              <Link href="/ideas/new">
                <Button className="h-9 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] dark:bg-[#F97316] dark:hover:bg-[#EA580C] text-white text-sm font-semibold shadow-sm shadow-orange-500/20 whitespace-nowrap">
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  Validate Idea
                </Button>
              </Link>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/login">
                <Button
                  variant="ghost"
                  className="h-9 px-3.5 rounded-xl text-sm font-semibold text-[#625B54] dark:text-[#C1B8AD] hover:text-[#211D19] dark:hover:text-[#F4F0E9] hover:bg-[#F6F2EC] dark:hover:bg-[#201E1B]"
                >
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button className="h-9 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] dark:bg-[#F97316] dark:hover:bg-[#EA580C] text-white text-sm font-semibold shadow-sm shadow-orange-500/20 group">
                  Start Free
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-[#E7E0D7] dark:border-[#34302B] bg-white dark:bg-[#201E1B] text-[#211D19] dark:text-[#F4F0E9]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E7E0D7] dark:border-[#34302B] bg-[#FCFAF7] dark:bg-[#141311] px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-[#625B54] dark:text-[#C1B8AD] hover:bg-[#F6F2EC] dark:hover:bg-[#201E1B]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-[#E7E0D7] dark:border-[#34302B] flex flex-col gap-2">
            {effectiveAuth ? (
              <>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full rounded-xl justify-center">
                    Open Dashboard
                  </Button>
                </Link>
                <Link href="/ideas/new" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white justify-center">
                    Validate New Idea
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full rounded-xl justify-center">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white justify-center">
                    Start Validating Free
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

