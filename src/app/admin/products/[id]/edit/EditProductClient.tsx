"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ConfirmModal from '@/components/ConfirmModal';
import WysiwygEditor from '@/components/WysiwygEditor';
import ProductMediaManager from '@/components/ProductMediaManager';
import MultiSelectDropdown from '@/components/MultiSelectDropdown';

export default function EditProductClient({
    product,
    allCategories,
    fuelTypes,
    productTypes
}: {
    product: any,
    allCategories: any[],
    fuelTypes: any[],
    productTypes: any[]
}) {
    const router = useRouter();
    const [name, setName] = useState(product.name || '');
    const [modelNumber, setModelNumber] = useState(product.modelNumber || '');
    const [sku, setSku] = useState(product.sku || '');
    const [status, setStatus] = useState(product.status || 'DRAFT');
    const [fuelTypeIds, setFuelTypeIds] = useState<string[]>(product.fuelTypes?.map((ft: any) => ft.id) || []);
    const [productTypeIds, setProductTypeIds] = useState<string[]>(product.productTypes?.map((pt: any) => pt.id) || []);
    const [ventingType, setVentingType] = useState(product.ventingType || '');
    const [btuInput, setBtuInput] = useState(product.btuInput || '');
    const [btuOutput, setBtuOutput] = useState(product.btuOutput || '');
    const [priceMsrp, setPriceMsrp] = useState(product.priceMsrp || '');
    const [shortDescription, setShortDescription] = useState(product.shortDescription || '');
    const [description, setDescription] = useState(product.description || '');
    const [categoryIds, setCategoryIds] = useState<string[]>(product.categories?.map((c: any) => c.id) || []);

    const [isSaving, setIsSaving] = useState(false);
    const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean, title: string, message: string, onConfirm: () => void } | null>(null);

    // Track category selection from hidden inputs
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Extract array of categories from the hidden inputs rendered by MultiSelectDropdown
        const formData = new FormData(e.currentTarget);
        const selectedCategories = formData.getAll('categoryIds') as string[];
        const selectedFuelTypes = formData.getAll('fuelTypeIds') as string[];
        const selectedProductTypes = formData.getAll('productTypeIds') as string[];

        // Custom modal confirmation prompt
        setConfirmModal({
            isOpen: true,
            title: 'Confirm Update',
            message: `Are you sure you want to update ${product.name}?`,
            onConfirm: async () => {
                setConfirmModal(null);
                setIsSaving(true);
                try {
                    const res = await fetch(`/api/products/${product.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            name, shortDescription, description,
                            modelNumber, sku, status, ventingType,
                            fuelTypeIds: selectedFuelTypes,
                            productTypeIds: selectedProductTypes,
                            btuInput: btuInput ? Number(btuInput) : null,
                            btuOutput: btuOutput ? Number(btuOutput) : null,
                            priceMsrp: priceMsrp ? Number(priceMsrp) : null,
                            categoryIds: selectedCategories
                        }),
                    });

                    if (!res.ok) throw new Error('Failed to update product');
                    router.refresh();
                    // Show a quick success alert or just let the refresh happen
                    // alert('Product updated successfully!');
                } catch (error: any) {
                    alert(error.message);
                } finally {
                    setIsSaving(false);
                }
            }
        });
    };

    return (
        <>
            <form onSubmit={handleSubmit} className="card p-6" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                    <label className="block text-sm font-semibold mb-2">Product Name (supports HTML viewing down the line, but stored as string)</label>
                    <input
                        type="text"
                        className="form-input w-full"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                    <div>
                        <label className="block text-sm font-semibold mb-2">Model Number</label>
                        <input type="text" className="form-input w-full" value={modelNumber} onChange={(e) => setModelNumber(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">SKU</label>
                        <input type="text" className="form-input w-full" value={sku} onChange={(e) => setSku(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">Status</label>
                        <select className="form-select w-full" value={status} onChange={(e) => setStatus(e.target.value)}>
                            <option value="ACTIVE">Active</option>
                            <option value="DISCONTINUED">Discontinued</option>
                            <option value="COMING_SOON">Coming Soon</option>
                            <option value="DRAFT">Draft</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">Fuel Types</label>
                        <MultiSelectDropdown
                            options={fuelTypes}
                            initialSelected={fuelTypeIds}
                            name="fuelTypeIds"
                            placeholder="Select Fuel Types..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">Product Types</label>
                        <MultiSelectDropdown
                            options={productTypes}
                            initialSelected={productTypeIds}
                            name="productTypeIds"
                            placeholder="Select Product Types..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">Venting Type</label>
                        <input type="text" className="form-input w-full" value={ventingType} onChange={(e) => setVentingType(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">BTU Input</label>
                        <input type="number" className="form-input w-full" value={btuInput} onChange={(e) => setBtuInput(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">BTU Output</label>
                        <input type="number" className="form-input w-full" value={btuOutput} onChange={(e) => setBtuOutput(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">MSRP Price ($)</label>
                        <input type="number" step="0.01" className="form-input w-full" value={priceMsrp} onChange={(e) => setPriceMsrp(e.target.value)} />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-semibold mb-2">Short Description</label>
                    <WysiwygEditor
                        value={shortDescription}
                        onChange={setShortDescription}
                        minHeight="120px"
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold mb-2">Detailed Description</label>
                    <WysiwygEditor
                        value={description}
                        onChange={setDescription}
                        minHeight="300px"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold mb-2">Categories</label>
                    <MultiSelectDropdown
                        options={allCategories}
                        initialSelected={categoryIds}
                        name="categoryIds"
                        placeholder="Select Categories..."
                    />
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="btn btn-secondary"
                        disabled={isSaving}
                    >
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>

                {confirmModal && (
                    <ConfirmModal
                        isOpen={confirmModal.isOpen}
                        title={confirmModal.title}
                        message={confirmModal.message}
                        onConfirm={confirmModal.onConfirm}
                        onCancel={() => setConfirmModal(null)}
                    />
                )}
            </form>

            <div className="mt-8 pt-8 border-t border-[var(--color-border)]">
                <h3 className="text-xl font-bold mb-6">Manage Media & Documents</h3>
                <ProductMediaManager product={product} />
            </div>
        </>
    );
}
