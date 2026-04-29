import React from 'react';
import { cn } from '@/lib/utils';
import { UtensilsCrossed, Coffee, IceCream, Salad } from 'lucide-react';

const categories = [
  { value: 'all', label: 'All', icon: null },
  { value: 'food', label: 'Food', icon: UtensilsCrossed },
  { value: 'drinks', label: 'Drinks', icon: Coffee },
  { value: 'desserts', label: 'Desserts', icon: IceCream },
  { value: 'sides', label: 'Sides', icon: Salad },
];

export default function CategoryFilter({ active, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {categories.map(cat => {
        const Icon = cat.icon;
        const isActive = active === cat.value;
        return (
          <button
            key={cat.value}
            onClick={() => onChange(cat.value)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all",
              isActive
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-card text-muted-foreground hover:bg-secondary border border-border/50"
            )}
          >
            {Icon && <Icon className="h-4 w-4" />}
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}