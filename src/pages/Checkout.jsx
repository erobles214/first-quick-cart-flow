import React, { useState } from 'react';
import { useCart, clearCart } from '@/lib/cartStore';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, DollarSign, Banknote, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const QUICK_AMOUNTS = [5, 10, 20, 50, 100];

export default function Checkout() {
  const cart = useCart();
  const navigate = useNavigate();
  const [amountPaid, setAmountPaid] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const paid = parseFloat(amountPaid) || 0;
  const changeDue = paid - cart.total;
  const isValid = paid >= cart.total && cart.items.length > 0;

  if (cart.items.length === 0) {
    navigate('/');
    return null;
  }

  const handleCheckout = async () => {
    if (!isValid) return;
    setIsProcessing(true);

    const ticketData = {
      items: cart.items.map(i => ({
        item_id: i.id,
        item_name: i.item_name,
        item_price: i.item_price,
        quantity: i.quantity,
        line_total: i.item_price * i.quantity,
      })),
      subtotal: parseFloat(cart.subtotal.toFixed(2)),
      tax: parseFloat(cart.tax.toFixed(2)),
      total: parseFloat(cart.total.toFixed(2)),
      amount_paid: paid,
      change_due: parseFloat(changeDue.toFixed(2)),
    };

    await base44.entities.Ticket.create(ticketData);
    clearCart();
    navigate('/confirmation', { state: { ticket: ticketData, changeDue: changeDue.toFixed(2) } });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        {/* Back button */}
        <Button variant="ghost" className="mb-6 gap-2 text-muted-foreground" onClick={() => navigate('/')}>
          <ArrowLeft className="h-4 w-4" /> Back to Menu
        </Button>

        <div className="bg-card rounded-3xl border border-border shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-primary px-6 py-5">
            <h1 className="text-xl font-bold text-primary-foreground">Checkout</h1>
            <p className="text-sm text-primary-foreground/70 mt-0.5">{cart.itemCount} item{cart.itemCount !== 1 ? 's' : ''}</p>
          </div>

          <div className="p-6 space-y-6">
            {/* Order summary */}
            <div className="space-y-2">
              {cart.items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{item.item_name} × {item.quantity}</span>
                  <span className="font-medium">${(item.item_price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-border pt-2 mt-3 space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${cart.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span>${cart.tax.toFixed(2)}</span>
                </div>
              </div>
              <div className="flex justify-between text-xl font-bold pt-3 border-t border-border">
                <span>Total</span>
                <span className="text-primary">${cart.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Amount paid */}
            <div className="space-y-3">
              <label className="text-sm font-semibold">Amount Paid</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  className="pl-10 h-14 text-2xl font-bold rounded-xl"
                />
              </div>

              {/* Quick cash buttons */}
              <div className="flex gap-2 flex-wrap">
                {QUICK_AMOUNTS.map(amt => (
                  <Button
                    key={amt}
                    variant="outline"
                    className="flex-1 min-w-[60px] rounded-xl gap-1 font-semibold"
                    onClick={() => setAmountPaid(String(amt))}
                  >
                    <Banknote className="h-3.5 w-3.5" />${amt}
                  </Button>
                ))}
                <Button
                  variant="secondary"
                  className="flex-1 min-w-[60px] rounded-xl font-semibold"
                  onClick={() => setAmountPaid(cart.total.toFixed(2))}
                >
                  Exact
                </Button>
              </div>
            </div>

            {/* Change due */}
            {paid > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className={`rounded-xl p-4 text-center ${isValid ? 'bg-accent/10' : 'bg-destructive/10'}`}
              >
                {isValid ? (
                  <>
                    <p className="text-sm text-muted-foreground">Change Due</p>
                    <p className="text-3xl font-bold text-accent mt-1">${changeDue.toFixed(2)}</p>
                  </>
                ) : (
                  <div className="flex items-center justify-center gap-2 text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <p className="text-sm font-medium">Insufficient amount — need ${(cart.total - paid).toFixed(2)} more</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Submit */}
            <Button
              className="w-full h-14 rounded-xl text-lg font-bold"
              disabled={!isValid || isProcessing}
              onClick={handleCheckout}
            >
              {isProcessing ? 'Processing...' : `Complete Sale — $${cart.total.toFixed(2)}`}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}