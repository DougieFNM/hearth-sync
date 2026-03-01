"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CategoriesClient({ categories }: { categories: any[] }) {
    const router = useRouter();

    const [editingId, setEditingId] = useState<string | null>(null);
    const [isAdding, setIsAdding] = useState(false);

    const [name, setName] = useState('');
    const [parentId, setParentId] = useState('');
    const [sortOrder, setSortOrder] = useState('0');

    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const openForm = (cat?: any) => {
        if (cat) {
            setEditingId(cat.id);
            setIsAdding(false);
            setName(cat.name);
            setParentId(cat.parentId || '');
            setSortOrder(cat.sortOrder?.toString() || '0');
        } else {
            setEditingId(null);
            setIsAdding(true);
            setName('');
            setParentId('');
            setSortOrder('0');
        }
    };

    const cancelForm = () => {
        setEditingId(null);
        setIsAdding(false);
    };

    const saveCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const payload = {
                name,
                parentId: parentId || null,
                sortOrder: parseInt(sortOrder) || 0
            };

            let res;
            if (isAdding) {
                res = await fetch('/api/categories', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } else {
                res = await fetch(`/api/categories/${editingId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            }
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to save category');
            }
            router.refresh();
            cancelForm();
        } catch (error: any) {
            alert(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this category? Products might be orphaned.')) return;
        setIsDeleting(true);
        try {
            const res = await fetch(`/api/categories/${id}`, {
                method: 'DELETE',
            });
            if (!res.ok) throw new Error('Failed to delete category');
            router.refresh();
            if (editingId === id) cancelForm();
        } catch (error: any) {
            alert(error.message);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '1.5rem', alignItems: 'start' }}>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: 'var(--space-4)', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 className="card-title text-lg font-semibold">Hierarchy</h3>
                    <button className="btn btn-primary btn-sm" onClick={() => openForm()}>+ New Category</button>
                </div>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Slug</th>
                            <th>Parent</th>
                            <th>Products</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map((cat) => (
                            <tr key={cat.id} style={{ backgroundColor: editingId === cat.id ? 'var(--color-bg-card-hover)' : 'transparent' }}>
                                <td style={{ fontWeight: 500, paddingLeft: cat.parentId ? '2rem' : 'var(--space-4)' }}>
                                    {cat.parentId && <span style={{ color: 'var(--color-text-muted)', marginRight: '0.5rem' }}>└─</span>}
                                    {cat.name}
                                </td>
                                <td style={{ fontFamily: 'monospace', fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                                    {cat.slug}
                                </td>
                                <td>{cat.parent?.name || '—'}</td>
                                <td>
                                    <span style={{ fontSize: '12px', background: 'var(--color-bg-elevated)', padding: '2px 8px', borderRadius: '12px', color: 'var(--color-text-secondary)' }}>
                                        {cat._count.products}
                                    </span>
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    <button className="btn btn-sm btn-ghost" onClick={() => openForm(cat)}>Edit</button>
                                </td>
                            </tr>
                        ))}
                        {categories.length === 0 && (
                            <tr>
                                <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                    No categories found. Run a database seed to populate.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Right side form */}
            <div className="card p-6" style={{ position: 'sticky', top: '100px' }}>
                {!isAdding && !editingId ? (
                    <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem 0' }}>
                        Select a category to edit or click "New Category"
                    </div>
                ) : (
                    <form onSubmit={saveCategory} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h3 className="font-semibold text-lg pb-2 border-b border-[var(--color-border)]">
                            {isAdding ? 'Add Category' : 'Edit Category'}
                        </h3>

                        <div>
                            <label className="block text-sm font-semibold mb-1">Name</label>
                            <input type="text" className="form-input w-full" value={name} onChange={e => setName(e.target.value)} required />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-1">Parent Category</label>
                            <select className="form-select w-full" value={parentId} onChange={e => setParentId(e.target.value)}>
                                <option value="">None (Top Level)</option>
                                {categories.filter(c => c.id !== editingId).map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-1">Sort Order</label>
                            <input type="number" className="form-input w-full" value={sortOrder} onChange={e => setSortOrder(e.target.value)} />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
                            {editingId ? (
                                <button type="button" className="btn btn-ghost text-[var(--color-danger)]" onClick={() => handleDelete(editingId)} disabled={isDeleting}>
                                    {isDeleting ? '...' : 'Delete'}
                                </button>
                            ) : (
                                <div></div>
                            )}
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button type="button" className="btn btn-secondary" onClick={cancelForm}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                                    {isSaving ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
