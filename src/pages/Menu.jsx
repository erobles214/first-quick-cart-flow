import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { addToCart } from '@/lib/cartStore';
import MenuItemCard from '@/components/pos/MenuItemCard';
import CartPanel from '@/components/pos/CartPanel';
import CategoryFilter from '@/components/pos/CategoryFilter';
import { Search, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function Menu() {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const { data: menuItems = [], isLoading } = useQuery({
    queryKey: ['menuItems'],
    queryFn: () => base44.entities.MenuItem.list(),
    staleTime: 5 * 60 * 1000,
  });

  const filtered = menuItems.filter(item => {
    const catMatch = category === 'all' || item.category === category;
    const searchMatch = !search || item.item_name?.toLowerCase().includes(search.toLowerCase());
    return catMatch && searchMatch;
  });

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Main menu area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="px-6 pt-6 pb-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Menu</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Choose items to add to order</p>
            </div>
            <Link to="/admin">
              <Button variant="outline" size="icon" className="rounded-xl mr-2">
                <Settings className="h-4 w-4" />
              </Button>
            </Link>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search items..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 rounded-xl bg-card"
              />
            </div>
          </div>
          <CategoryFilter active={category} onChange={setCategory} />
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden">
                  <Skeleton className="h-40 w-full" />
                  <div className="p-3.5 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-5 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <p className="text-lg font-medium text-muted-foreground">No items found</p>
              <p className="text-sm text-muted-foreground/70 mt-1">Try a different category or search term</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map(item => (
                <MenuItemCard key={item.id} item={item} onAdd={addToCart} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart sidebar */}
      <div className="w-96 border-l border-border bg-card hidden lg:flex flex-col">
        <CartPanel />
      </div>
    </div>
  );
}