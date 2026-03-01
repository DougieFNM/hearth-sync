'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ConfirmModal from '@/components/ConfirmModal';

export default function ProductsTableClient({ products, brands = [], categories = [], fuelTypes = [], productTypes = [] }: { products: any[], brands?: any[], categories?: any[], fuelTypes?: any[], productTypes?: any[] }) {
    const router = useRouter();
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [isUpdating, setIsUpdating] = useState(false);
    const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean, title: string, message: string, onConfirm: () => void } | null>(null);

    const toggleAll = () => {
        if (selectedIds.size === products.length && products.length > 0) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(products.map((p: any) => p.id)));
        }
    };

    const toggleItem = (id: string) => {
        const newSelected = new Set(selectedIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedIds(newSelected);
    };

    const handleBulkDelete = () => {
        setConfirmModal({
            isOpen: true,
            title: 'Confirm Bulk Delete',
            message: `Are you sure you want to delete ${selectedIds.size} products? This action cannot be undone.`,
            onConfirm: async () => {
                setConfirmModal(null);
                setIsUpdating(true);
                try {
                    const res = await fetch('/api/products/bulk', {
                        method: 'DELETE',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ids: Array.from(selectedIds) }),
                    });
                    if (!res.ok) throw new Error('Failed to delete products');
                    setSelectedIds(new Set());
                    router.refresh();
                } catch (e: any) {
                    alert(e.message);
                } finally {
                    setIsUpdating(false);
                }
            }
        });
    };

    const handleBulkUpdate = (field: string, value: string) => {
        setConfirmModal({
            isOpen: true,
            title: `Confirm Bulk Update`,
            message: `Are you sure you want to update ${field} to ${value} for ${selectedIds.size} products?`,
            onConfirm: async () => {
                setConfirmModal(null);
                setIsUpdating(true);
                try {
                    const data: any = {};
                    data[field] = value;

                    const res = await fetch('/api/products/bulk', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ids: Array.from(selectedIds), data }),
                    });
                    if (!res.ok) throw new Error(`Failed to update product ${field}`);
                    setSelectedIds(new Set());
                    router.refresh();
                } catch (e: any) {
                    alert(e.message);
                } finally {
                    setIsUpdating(false);
                }
            }
        });
    };

    return (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* Multi-Select Action Bar */}
            {selectedIds.size > 0 && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-4)',
                    background: 'var(--color-bg-elevated)',
                    borderBottom: '1px solid var(--color-border)',
                }}>
                    <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
                        {selectedIds.size} selected
                    </span>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                        <select
                            className="form-select"
                            style={{ height: '32px', padding: '0 var(--space-3)', fontSize: 'var(--font-size-xs)' }}
                            onChange={(e) => handleBulkUpdate('status', e.target.value)}
                            value=""
                            disabled={isUpdating}
                        >
                            <option value="" disabled>Status...</option>
                            <option value="ACTIVE">Active</option>
                            <option value="DISCONTINUED">Discontinued</option>
                            <option value="DRAFT">Draft</option>
                        </select>
                        <select
                            className="form-select"
                            style={{ height: '32px', padding: '0 var(--space-3)', fontSize: 'var(--font-size-xs)' }}
                            onChange={(e) => handleBulkUpdate('brandId', e.target.value)}
                            value=""
                            disabled={isUpdating}
                        >
                            <option value="" disabled>Brand...</option>
                            {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                        <select
                            className="form-select"
                            style={{ height: '32px', padding: '0 var(--space-3)', fontSize: 'var(--font-size-xs)' }}
                            onChange={(e) => handleBulkUpdate('categoryId', e.target.value)}
                            value=""
                            disabled={isUpdating}
                        >
                            <option value="" disabled>Category...</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        <select
                            className="form-select"
                            style={{ height: '32px', padding: '0 var(--space-3)', fontSize: 'var(--font-size-xs)' }}
                            onChange={(e) => handleBulkUpdate('fuelTypeId', e.target.value)}
                            value=""
                            disabled={isUpdating}
                        >
                            <option value="" disabled>Fuel Type...</option>
                            {fuelTypes.map((ft: any) => (
                                <option key={ft.id} value={ft.id}>{ft.name}</option>
                            ))}
                        </select>
                        <select
                            className="form-select"
                            style={{ height: '32px', padding: '0 var(--space-3)', fontSize: 'var(--font-size-xs)' }}
                            onChange={(e) => handleBulkUpdate('productTypeId', e.target.value)}
                            value=""
                            disabled={isUpdating}
                        >
                            <option value="" disabled>Product Type...</option>
                            {productTypes.map((pt: any) => (
                                <option key={pt.id} value={pt.id}>{pt.name}</option>
                            ))}
                        </select>
                        <button
                            className="btn btn-sm btn-secondary"
                            onClick={handleBulkDelete}
                            disabled={isUpdating}
                            style={{ color: 'var(--color-error)', borderColor: 'var(--color-error)' }}
                        >
                            Delete Selected
                        </button>
                    </div>
                </div>
            )}

            <table className="data-table">
                <thead>
                    <tr>
                        <th style={{ width: 40, textAlign: 'center' }}>
                            <input
                                type="checkbox"
                                onChange={toggleAll}
                                checked={products.length > 0 && selectedIds.size === products.length}
                                style={{ width: 16, height: 16 }}
                            />
                        </th>
                        <th>Product</th>
                        <th>Brand</th>
                        <th>Type/Fuel</th>
                        <th>Status</th>
                        <th>BTU</th>
                        <th>Specs</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {products.length === 0 ? (
                        <tr>
                            <td colSpan={8}>
                                <div className="empty-state">
                                    <h3>No products found</h3>
                                    <p>Products will appear here once the scraper runs and populates the catalog.</p>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        products.map((product: any) => (
                            <tr key={product.id} style={{ background: selectedIds.has(product.id) ? 'var(--color-bg-card-hover)' : 'transparent' }}>
                                <td style={{ textAlign: 'center' }}>
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.has(product.id)}
                                        onChange={() => toggleItem(product.id)}
                                        style={{ width: 16, height: 16 }}
                                    />
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                                        {product.images[0] ? (
                                            <img
                                                src={product.images[0].url}
                                                alt={product.name}
                                                style={{
                                                    width: 48,
                                                    height: 48,
                                                    objectFit: 'cover',
                                                    borderRadius: 'var(--radius-md)',
                                                    border: '1px solid var(--color-border)',
                                                }}
                                            />
                                        ) : (
                                            <div style={{
                                                width: 48,
                                                height: 48,
                                                background: 'var(--color-bg)',
                                                borderRadius: 'var(--radius-md)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '1.2rem',
                                            }}>🔥</div>
                                        )}
                                        <div>
                                            <Link
                                                href={`/admin/products/${product.id}`}
                                                style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}
                                            >
                                                {product.name}
                                            </Link>
                                            {product.modelNumber && (
                                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                                                    {product.modelNumber}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ fontSize: 'var(--font-size-sm)' }}>
                                        {product.brand.name}
                                    </div>
                                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                                        {product.brand.manufacturer.name}
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        {product.productType ? (
                                            <span className="badge badge-info" style={{ background: 'var(--color-bg-elevated)', color: 'var(--color-text-primary)' }}>{product.productType.name}</span>
                                        ) : (
                                            <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>No Type</span>
                                        )}
                                        {product.fuelType ? (
                                            <span className="badge badge-warning" style={{ background: '#3e2a0f', color: '#ffb347' }}>{product.fuelType.name}</span>
                                        ) : (
                                            <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>No Fuel</span>
                                        )}
                                    </div>
                                </td>
                                <td>
                                    <span className={`badge badge-${product.status === 'ACTIVE' ? 'active' : product.status === 'DISCONTINUED' ? 'danger' : 'warning'}`}>
                                        {product.status}
                                    </span>
                                </td>
                                <td style={{ fontSize: 'var(--font-size-sm)' }}>
                                    {product.btuInput ? `${(product.btuInput / 1000).toFixed(0)}k` : '—'}
                                </td>
                                <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                                    {product._count.specs} specs · {product._count.documents} docs
                                </td>
                                <td>
                                    <Link href={`/admin/products/${product.id}`} className="btn btn-ghost btn-sm">
                                        View →
                                    </Link>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {confirmModal && (
                <ConfirmModal
                    isOpen={confirmModal.isOpen}
                    title={confirmModal.title}
                    message={confirmModal.message}
                    onConfirm={confirmModal.onConfirm}
                    onCancel={() => setConfirmModal(null)}
                />
            )}
        </div>
    );
}
