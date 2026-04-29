import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CheckCircle, ArrowRight, Receipt } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Confirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { ticket, changeDue } = location.state || {};

  if (!ticket) {
    navigate('/');
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 20 }}
        className="w-full max-w-md text-center"
      >
        {/* Success icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', damping: 12 }}
          className="mx-auto h-24 w-24 rounded-full bg-accent/10 flex items-center justify-center mb-8"
        >
          <CheckCircle className="h-14 w-14 text-accent" />
        </motion.div>

        <h1 className="text-3xl font-bold tracking-tight">Payment Complete!</h1>
        <p className="text-muted-foreground mt-2">Transaction has been recorded successfully</p>

        {/* Receipt summary */}
        <div className="bg-card rounded-2xl border border-border p-6 mt-8 text-left space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            <Receipt className="h-4 w-4" />
            Receipt Summary
          </div>

          <div className="space-y-2">
            {ticket.items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{item.item_name} × {item.quantity}</span>
                <span>${item.line_total.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-3 space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>${ticket.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax</span>
              <span>${ticket.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t border-border">
              <span>Total</span>
              <span>${ticket.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Amount Paid</span>
              <span>${ticket.amount_paid.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-accent">
              <span>Change Due</span>
              <span>${parseFloat(changeDue).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <Button
          className="w-full h-14 rounded-xl text-lg font-bold mt-6 gap-2"
          onClick={() => navigate('/')}
        >
          New Order <ArrowRight className="h-5 w-5" />
        </Button>
      </motion.div>
    </div>
  );
}