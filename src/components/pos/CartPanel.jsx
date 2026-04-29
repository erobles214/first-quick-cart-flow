import React from 'react';
import { useCart, removeFromCart, updateQuantity, clearCart } from '@/lib/cartStore';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Trash2, ShoppingCart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

function CartItem({ item }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex items-center gap-3 py-3 border-b border-border/50 last:border-0"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{item.item_name}</p>
        <p className="text-xs text-muted-foreground">${item.item_price.toFixed(2)} each</p>
      </div>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          className="h-7 w-7 rounded-full"
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
        >
          <Minus className="h-3 w-3" />
        </Button>
        <span className="text-sm font-semibold w-6 text-center">{item.quantity}</span>
        <Button
          variant="outline"
          size="icon"
          className="h-7 w-7 rounded-full"
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>
      <p className="text-sm font-bold w-16 text-right">${(item.item_price * item.quantity).toFixed(2)}</p>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-muted-foreground hover:text-destructive"
        onClick={() => removeFromCart(item.id)}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </motion.div>
  );
}

export default function CartPanel() {
  const cart = useCart();

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <ShoppingCart className="h-4.5 w-4.5 text-primary" />
          </div>
          <div>
            <h2 className="font-bold text-base">Current Order</h2>
            <p className="text-xs text-muted-foreground">{cart.itemCount} item{cart.itemCount !== 1 ? 's' : ''}</p>
          </div>
        </div>
        {cart.items.length > 0 && (
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={clearCart}>
            Clear
          </Button>
        )}
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto px-5 py-2">
        {cart.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <ShoppingCart className="h-12 w-12 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">Your cart is empty</p>
            <p className="text-xs text-muted-foreground/70 mt-1">Tap items to add them</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {cart.items.map(item => (
              <CartItem key={item.id} item={item} />
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Summary */}
      {cart.items.length > 0 && (
        <div className="border-t border-border px-5 py-4 space-y-2.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">${cart.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax</span>
            <span className="font-medium">${cart.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
            <span>Total</span>
            <span className="text-primary">${cart.total.toFixed(2)}</span>
          </div>
          <Link to="/checkout">
            <Button className="w-full h-12 rounded-xl text-base font-semibold gap-2 mt-2">
              Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}