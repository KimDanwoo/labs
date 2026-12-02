'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { categoryHref, type Category } from '@entities/question';
import { SELECTED_SURFACE } from '@shared/config/primaryVariant';
import { cn } from '@shared/lib/cn';
import { ScrollArea } from '@shared/ui/ScrollArea';

interface CategorySidebarProps {
  categories: Category[];
}

export function CategorySidebar({ categories }: CategorySidebarProps) {
  const pathname = usePathname();

  return (
    <ScrollArea type="scroll" className="max-h-[calc(100dvh-14rem)]">
      <nav className="flex flex-col gap-1 p-2">
        {categories.map((category) => {
          const href = categoryHref(category.slug);
          return (
            <Link
              key={category.id}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 mx-1 text-sm transition-all duration-200',
                pathname === href
                  ? cn(SELECTED_SURFACE, 'shadow-sm')
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              <span className="text-base">{category.icon}</span>
              <span className="truncate">{category.title}</span>
            </Link>
          );
        })}
      </nav>
    </ScrollArea>
  );
}
