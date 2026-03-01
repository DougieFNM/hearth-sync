"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function EditManufacturerClient({ manufacturer }: { manufacturer: any }) {
    const router = useRouter();
    const [isSaving, setIsSaving] = useState(false);

    // Manufacturer State
    const [name, setName] = useState(manufacturer.name || '');
    const [website, setWebsite] = useState(manufacturer.website || '');
    const [country, setCountry] = useState(manufacturer.country || 'US');
    const [description, setDescription] = useState(manufacturer.description || '');
    const [logoUrl, setLogoUrl] = useState(manufacturer.logoUrl || '');

    // Upload state
    const [isUploading, setIsUploading] = useState(false);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, setUrl: (url: string) => void) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        setIsUploading(true);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', 'logos');

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });
            if (!res.ok) throw new Error('Upload failed');
            const data = await res.json();
            setUrl(data.url);
        } catch (error: any) {
            alert(error.message);
        } finally {
            setIsUploading(false);
            e.target.value = ''; // Reset
        }
    };

    const handleSaveManufacturer = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await fetch(`/api/manufacturers/${manufacturer.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, website, country, description, logoUrl })
            });
            if (!res.ok) throw new Error('Failed to update manufacturer');
            router.refresh();
            alert('Manufacturer updated successfully!');
        } catch (error: any) {
            alert(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    // Brand Management
    const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
    const [isAddingBrand, setIsAddingBrand] = useState(false);

    // Temporary brand state
    const [bName, setBName] = useState('');
    const [bWebsite, setBWebsite] = useState('');
    const [bBrandSku, setBBrandSku] = useState('');
    const [bLogoUrl, setBLogoUrl] = useState('');
    const [bIsActive, setBIsActive] = useState(true);

    const openBrandForm = (brand?: any) => {
        if (brand) {
            setEditingBrandId(brand.id);
            setIsAddingBrand(false);
            setBName(brand.name);
            setBWebsite(brand.website || '');
            setBBrandSku(brand.brandSku || '');
            setBLogoUrl(brand.logoUrl || '');
            setBIsActive(brand.isActive !== undefined ? brand.isActive : true);
        } else {
            setEditingBrandId(null);
            setIsAddingBrand(true);
            setBName('');
            setBWebsite('');
            setBBrandSku('');
            setBLogoUrl('');
            setBIsActive(true);
        }
    };

    const cancelBrandForm = () => {
        setEditingBrandId(null);
        setIsAddingBrand(false);
    };

    const saveBrand = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const payload = {
                name: bName,
                website: bWebsite,
                brandSku: bBrandSku,
                logoUrl: bLogoUrl,
                isActive: bIsActive,
                manufacturerId: manufacturer.id
            };

            let res;
            if (isAddingBrand) {
                res = await fetch('/api/brands', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } else {
                res = await fetch(`/api/brands/${editingBrandId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            }
            if (!res.ok) throw new Error('Failed to save brand');
            router.refresh();
            cancelBrandForm();
        } catch (error: any) {
            alert(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Manufacturer Details Form */}
            <form onSubmit={handleSaveManufacturer} className="card p-6" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h3 className="font-semibold text-lg pb-2 border-b border-[var(--color-border)]">Manufacturer Info</h3>

                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                    <div style={{ width: '150px', flexShrink: 0 }}>
                        <div style={{ width: '150px', height: '150px', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-elevated)', overflow: 'hidden', position: 'relative' }}>
                            {logoUrl ? (
                                <img src={logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '0.5rem' }} />
                            ) : (
                                <span style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>No Logo</span>
                            )}
                        </div>
                        <label className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem', width: '100%', textAlign: 'center', cursor: 'pointer' }}>
                            {isUploading ? 'Uploading...' : 'Upload Logo'}
                            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFileUpload(e, setLogoUrl)} disabled={isUploading} />
                        </label>
                        {logoUrl && (
                            <button type="button" className="btn btn-ghost btn-sm w-full mt-1 text-[var(--color-danger)]" onClick={() => setLogoUrl('')}>Remove</button>
                        )}
                    </div>

                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label className="block text-sm font-semibold mb-2">Company Name</label>
                            <input type="text" className="form-input w-full" value={name} onChange={e => setName(e.target.value)} required />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2">Website</label>
                            <input type="url" className="form-input w-full" value={website} onChange={e => setWebsite(e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2">Country</label>
                            <select className="form-select w-full" value={country} onChange={e => setCountry(e.target.value)}>
                                <option value="US">United States</option>
                                <option value="CA">Canada</option>
                                <option value="EU">Europe</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label className="block text-sm font-semibold mb-2">Description</label>
                            <textarea className="form-textarea w-full" rows={3} value={description} onChange={e => setDescription(e.target.value)}></textarea>
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
                    <button type="submit" className="btn btn-primary" disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save Manufacturer Data'}
                    </button>
                </div>
            </form>

            {/* Brands Management Section */}
            <div className="card p-6">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>
                    <h3 className="font-semibold text-lg">Brands ({manufacturer.brands.length})</h3>
                    <button className="btn btn-secondary btn-sm" onClick={() => openBrandForm()}>+ Add Brand</button>
                </div>

                {isAddingBrand || editingBrandId ? (
                    <form onSubmit={saveBrand} style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '1.5rem', marginBottom: '1.5rem' }}>
                        <h4 className="font-semibold mb-4">{isAddingBrand ? 'Add New Brand' : 'Edit Brand'}</h4>

                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                            <div style={{ width: '100px', flexShrink: 0 }}>
                                <div style={{ width: '100px', height: '100px', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)', overflow: 'hidden' }}>
                                    {bLogoUrl ? (
                                        <img src={bLogoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '0.25rem' }} />
                                    ) : (
                                        <span style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>No Logo</span>
                                    )}
                                </div>
                                <label className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem', width: '100%', textAlign: 'center', cursor: 'pointer', padding: '0.2rem', fontSize: '11px' }}>
                                    {isUploading ? '...' : 'Upload Logo'}
                                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFileUpload(e, setBLogoUrl)} disabled={isUploading} />
                                </label>
                                {bLogoUrl && (
                                    <button type="button" className="btn btn-ghost btn-sm w-full text-[var(--color-danger)]" style={{ fontSize: '11px', padding: 0 }} onClick={() => setBLogoUrl('')}>Remove</button>
                                )}
                            </div>

                            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Brand Name *</label>
                                    <input type="text" className="form-input w-full" style={{ padding: '0.4rem' }} value={bName} onChange={e => setBName(e.target.value)} required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1">SKU Prefix</label>
                                    <input type="text" className="form-input w-full" style={{ padding: '0.4rem' }} value={bBrandSku} onChange={e => setBBrandSku(e.target.value)} placeholder="e.g. HGL" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Website</label>
                                    <input type="url" className="form-input w-full" style={{ padding: '0.4rem' }} value={bWebsite} onChange={e => setBWebsite(e.target.value)} placeholder="https://" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1">Status</label>
                                    <select className="form-select w-full" style={{ padding: '0.4rem' }} value={bIsActive ? 'true' : 'false'} onChange={e => setBIsActive(e.target.value === 'true')}>
                                        <option value="true">Active</option>
                                        <option value="false">Inactive</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                            <button type="button" className="btn btn-ghost" onClick={cancelBrandForm}>Cancel</button>
                            <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Brand'}</button>
                        </div>
                    </form>
                ) : null}

                {manufacturer.brands.length > 0 ? (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Logo</th>
                                <th>Brand Name</th>
                                <th>SKU</th>
                                <th>Website</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {manufacturer.brands.map((brand: any) => (
                                <tr key={brand.id}>
                                    <td style={{ width: '60px' }}>
                                        {brand.logoUrl ? (
                                            <img src={brand.logoUrl} alt="Logo" style={{ width: '40px', height: '40px', objectFit: 'contain', background: 'white', borderRadius: '4px' }} />
                                        ) : (
                                            <div style={{ width: '40px', height: '40px', background: 'var(--color-bg-elevated)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: 'var(--color-text-muted)' }}>None</div>
                                        )}
                                    </td>
                                    <td className="font-semibold">{brand.name}</td>
                                    <td>{brand.brandSku || '—'}</td>
                                    <td>{brand.website || '—'}</td>
                                    <td>
                                        <span className={`badge ${brand.isActive ? 'badge-active' : 'badge-inactive'}`}>
                                            {brand.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <button className="btn btn-sm btn-ghost" onClick={() => openBrandForm(brand)}>Edit</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                        No brands created for this manufacturer yet.
                    </div>
                )}
            </div>
        </div>
    );
}
