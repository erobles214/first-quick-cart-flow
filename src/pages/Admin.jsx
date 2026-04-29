import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, ArrowLeft, ImageOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

const EMPTY_ITEM = { item_name: '', item_price: '', item_image: '', category: 'food', tax_rate: '8.25' };
const CATEGORIES = ['food', 'drinks', 'desserts', 'sides'];
const PLACEHOLDER = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop';

function ItemForm({ item, onChange }) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label>Item Name *</Label>
        <Input
          placeholder="e.g. Classic Burger"
          value={item.item_name}
          onChange={e => onChange({ ...item, item_name: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Price *</Label>
        <Input
          type="number"
          min="0"
          step="0.01"
          placeholder="0.00"
          value={item.item_price}
          onChange={e => onChange({ ...item, item_price: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Category</Label>
        <Select value={item.category} onValueChange={val => onChange({ ...item, category: val })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map(c => (
              <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Tax Rate (%)</Label>
        <Input
          type="number"
          min="0"
          step="0.01"
          placeholder="8.25"
          value={item.tax_rate}
          onChange={e => onChange({ ...item, tax_rate: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Image URL</Label>
        <Input
          placeholder="https://..."
          value={item.item_image}
          onChange={e => onChange({ ...item, item_image: e.target.value })}
        />
        {item.item_image && (
          <img
            src={item.item_image}
            alt="preview"
            className="mt-2 h-28 w-full object-cover rounded-xl"
            onError={e => { e.target.src = PLACEHOLDER; }}
          />
        )}
      </div>
    </div>
  );
}

export default function Admin() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [editing, setEditing] = useState(null); // holds item being edited

  const { data: menuItems = [], isLoading } = useQuery({
    queryKey: ['menuItems'],
    queryFn: () => base44.entities.MenuItem.list(),
  });

  const createMutation = useMutation({
    mutationFn: data => base44.entities.MenuItem.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      toast.success('Item added!');
      setDialogOpen(false);
      setForm(EMPTY_ITEM);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MenuItem.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      toast.success('Item updated!');
      setDialogOpen(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: id => base44.entities.MenuItem.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      toast.success('Item deleted.');
      setDeleteId(null);
    },
  });

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_ITEM);
    setDialogOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ item_name: item.item_name, item_price: item.item_price, item_image: item.item_image || '', category: item.category || 'food', tax_rate: item.tax_rate !== undefined ? String(item.tax_rate) : '8.25' });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.item_name || !form.item_price) {
      toast.error('Name and price are required.');
      return;
    }
    const data = { ...form, item_price: parseFloat(form.item_price), tax_rate: parseFloat(form.tax_rate) || 0 };
    if (editing) {
      updateMutation.mutate({ id: editing.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="border-b border-border bg-card px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold">Manage Menu</h1>
            <p className="text-xs text-muted-foreground">{menuItems.length} items</p>
          </div>
        </div>
        <Button className="gap-2 rounded-xl" onClick={openAdd}>
          <Plus className="h-4 w-4" /> Add Item
        </Button>
      </div>

      {/* Grid */}
      <div className="p-6">
        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading...</p>
        ) : menuItems.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-lg font-medium text-muted-foreground">No menu items yet</p>
            <Button className="mt-4 gap-2" onClick={openAdd}><Plus className="h-4 w-4" /> Add your first item</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {menuItems.map(item => (
              <div key={item.id} className="bg-card border border-border rounded-2xl overflow-hidden group">
                <div className="relative h-36 bg-muted">
                  <img
                    src={item.item_image || PLACEHOLDER}
                    alt={item.item_name}
                    className="w-full h-full object-cover"
                    onError={e => { e.target.src = PLACEHOLDER; }}
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full" onClick={() => openEdit(item)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="destructive" className="h-8 w-8 rounded-full" onClick={() => setDeleteId(item.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm truncate">{item.item_name}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-primary font-bold text-sm">${parseFloat(item.item_price).toFixed(2)}</span>
                    <span className="text-xs text-muted-foreground capitalize bg-muted px-2 py-0.5 rounded-full">{item.category}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Item' : 'Add New Item'}</DialogTitle>
          </DialogHeader>
          <ItemForm item={form} onChange={setForm} />
          <DialogFooter className="gap-2 mt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : editing ? 'Save Changes' : 'Add Item'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this item?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => deleteMutation.mutate(deleteId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}