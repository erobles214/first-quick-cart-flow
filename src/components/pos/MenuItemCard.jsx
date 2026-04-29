import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop';

export default function MenuItemCard({ item, onAdd }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      className="bg-card rounded-2xl overflow-hidden shadow-sm border border-border/50 group cursor-pointer"
      onClick={() => onAdd(item)}
    >
      <div className="relative h-36 sm:h-40 overflow-hidden bg-muted">
        <img
          src={imgError || !item.item_image ? PLACEHOLDER : item.item_image}
          alt={item.item_name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={() => setImgError(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <Button
          size="icon"
          className="absolute bottom-3 right-3 h-9 w-9 rounded-full bg-primary shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          onClick={(e) => { e.stopPropagation(); onAdd(item); }}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="p-3.5">
        <h3 className="font-semibold text-sm text-foreground truncate">{item.item_name}</h3>
        <p className="text-primary font-bold text-base mt-1">${item.item_price?.toFixed(2)}</p>
      </div>
    </motion.div>
  );
}