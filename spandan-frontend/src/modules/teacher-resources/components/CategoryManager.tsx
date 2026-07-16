import { useState } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { Modal } from '@/core/design-system/components/Modal';
import { Button } from '@/core/design-system/components/Button';
import { Input } from '@/core/design-system/components/Input';
import { Badge } from '@/core/design-system/components/Badge';
import type { ResourceCategoryDTO, CreateResourceCategoryRequest, UpdateResourceCategoryRequest } from '../types';

interface CategoryManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: ResourceCategoryDTO[];
  onCreate: (data: CreateResourceCategoryRequest) => Promise<void>;
  onUpdate: (categoryId: string, data: UpdateResourceCategoryRequest) => Promise<void>;
  onDelete: (categoryId: string) => Promise<void>;
}

export function CategoryManager({ open, onOpenChange, categories, onCreate, onUpdate, onDelete }: CategoryManagerProps) {
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('');
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await onCreate({ name: newName.trim(), color: newColor.trim() || undefined });
      setNewName('');
      setNewColor('');
    } finally { setCreating(false); }
  };

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return;
    await onUpdate(id, { name: editName.trim() });
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try { await onDelete(id); } finally { setDeletingId(null); }
  };

  return (
    <Modal open={open} onClose={() => onOpenChange(false)} title="Manage Categories" size="md"
      footer={<Button variant="ghost" onClick={() => onOpenChange(false)}>Close</Button>}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          {categories.length === 0 && <p className="text-body-sm text-text-secondary m-0">No categories yet.</p>}
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center gap-3 rounded-md border border-border-subtle px-3 py-2">
              {editingId === cat.id ? (
                <>
                  <Input value={editName} onChange={(e) => setEditName(e.target.value)} inputSize="sm" className="flex-1"
                    onKeyDown={(e) => { if (e.key === 'Enter') handleUpdate(cat.id); if (e.key === 'Escape') { setEditingId(null); setEditName(''); } }} />
                  <Button variant="ghost" iconOnly size="sm" onClick={() => handleUpdate(cat.id)} aria-label="Save"><Check className="h-4 w-4" /></Button>
                  <Button variant="ghost" iconOnly size="sm" onClick={() => { setEditingId(null); setEditName(''); }} aria-label="Cancel"><X className="h-4 w-4" /></Button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-body-sm font-medium">{cat.name}</span>
                  {cat.color && <Badge variant="neutral"><span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: cat.color }} />{cat.color}</Badge>}
                  <span className="text-caption text-text-secondary">{cat.resourceCount} resource{cat.resourceCount !== 1 ? 's' : ''}</span>
                  <Button variant="ghost" iconOnly size="sm" onClick={() => { setEditingId(cat.id); setEditName(cat.name); }} aria-label={`Edit ${cat.name}`}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" iconOnly size="sm" onClick={() => handleDelete(cat.id)} loading={deletingId === cat.id} aria-label={`Delete ${cat.name}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="border-t border-border-subtle pt-4 flex flex-col gap-2">
          <p className="text-body-sm font-medium m-0">Add Category</p>
          <div className="flex items-end gap-2">
            <Input label="Name" value={newName} onChange={(e) => setNewName(e.target.value)} inputSize="sm" className="flex-1"
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); }} />
            <Input label="Color" value={newColor} onChange={(e) => setNewColor(e.target.value)} inputSize="sm" placeholder="#ff0000" className="w-32" />
            <Button variant="primary" size="sm" onClick={handleCreate} loading={creating} disabled={!newName.trim()}>
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
