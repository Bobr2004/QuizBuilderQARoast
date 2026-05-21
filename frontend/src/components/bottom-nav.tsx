"use client";

import { SegmentedControl } from "@radix-ui/themes";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { ClipboardList, FileClock, PlusCircle } from "lucide-react";

const navItems = [
  {
    href: "/quizzes",
    label: "Quizzes",
    icon: ClipboardList,
  },
  {
    href: "/create",
    label: "Create",
    icon: PlusCircle,
  },
  {
    href: "/drafts",
    label: "Drafts",
    icon: FileClock,
  },
];

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const activePath =
    navItems.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    )?.href ?? "/quizzes";

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-4 left-1/2 z-50 w-[min(calc(100%-32px),420px)] -translate-x-1/2 sm:bottom-6"
    >
      <div className="bg-black/30 p-2 shadow-[0_22px_70px_rgba(0,0,0,0.48)] backdrop-blur-2xl">
        <SegmentedControl.Root
          aria-label="Primary navigation"
          className="w-full"
          onValueChange={(value) => {
            if (value !== activePath) {
              router.push(value);
            }
          }}
          size="3"
          value={activePath}
          variant="surface"
        >
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <SegmentedControl.Item
                className="min-w-0"
                key={item.href}
                value={item.href}
              >
                <span className="flex min-w-0 flex-col items-center justify-center gap-1 px-2 py-1 text-[11px] font-medium">
                  <Icon aria-hidden="true" className="size-[18px] shrink-0" />
                  <span className="max-w-full truncate leading-none">
                    {item.label}
                  </span>
                </span>
              </SegmentedControl.Item>
            );
          })}
        </SegmentedControl.Root>
      </div>
    </nav>
  );
}
