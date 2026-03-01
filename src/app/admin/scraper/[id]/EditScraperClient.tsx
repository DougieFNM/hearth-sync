"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import MultiSelectDropdown from '@/components/MultiSelectDropdown';

interface ScraperFieldMapping {
    field: string;
    selector: string;
    delimiter: string;
    extractType: 'Text' | 'HTML' | 'Attribute' | 'Property';
    extractValue: string;
}

const COMMON_FIELDS = [
    'name', 'price', 'description', 'short_description', 'sku', 'images', 'productId', 'in_stock' // Or they can type custom
];

export default function EditScraperClient({
    config,
    allCategories,
    allBrands,
    isNew
}: {
    config?: any,
    allCategories: any[],
    allBrands: any[],
    isNew?: boolean
}) {
    const router = useRouter();
    const [brandId, setBrandId] = useState(config?.brandId || (allBrands.length > 0 ? allBrands[0].id : ''));
    const [type, setType] = useState(config?.type || 'PRODUCT_LIST');
    const [baseUrl, setBaseUrl] = useState(config?.baseUrl || '');
    const [syncFrequency, setSyncFrequency] = useState(config?.syncFrequency || 'weekly');
    const [isActive, setIsActive] = useState(config?.isActive || false);
    const [configJson, setConfigJson] = useState(JSON.stringify(config?.config || {}, null, 2));
    const [notes, setNotes] = useState(config?.notes || '');
    const [categoryIds, setCategoryIds] = useState<string[]>(config?.defaultCategories?.map((c: any) => c.id) || []);
    const [isSaving, setIsSaving] = useState(false);

    const [wrapperSelector, setWrapperSelector] = useState(config?.config?.wrapper || '');
    const [fieldMappings, setFieldMappings] = useState<ScraperFieldMapping[]>(
        Array.isArray(config?.config?.fields) ? config.config.fields : []
    );

    const addFieldMapping = () => {
        setFieldMappings([...fieldMappings, {
            field: '',
            selector: '',
            delimiter: ' ',
            extractType: 'Text',
            extractValue: ''
        }]);
    };

    const removeFieldMapping = (index: number) => {
        setFieldMappings(fieldMappings.filter((_, i) => i !== index));
    };

    const updateFieldMapping = (index: number, key: keyof ScraperFieldMapping, val: string) => {
        const updated = [...fieldMappings];
        updated[index] = { ...updated[index], [key]: val };
        setFieldMappings(updated);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const formData = new FormData(e.currentTarget);
            const selectedCategories = formData.getAll('categoryIds') as string[];

            let parsedJson = {};
            if (type === 'CATEGORY') {
                try {
                    parsedJson = JSON.parse(configJson);
                } catch (err) {
                    throw new Error("Invalid JSON in CSS selectors config (Category Config)");
                }
            } else {
                parsedJson = {
                    wrapper: wrapperSelector,
                    fields: fieldMappings
                };
            }

            const payload = {
                brandId,
                type,
                baseUrl,
                syncFrequency,
                isActive,
                notes,
                config: parsedJson,
                defaultCategoryIds: selectedCategories,
            };

            const url = isNew ? '/api/scraper/configs' : `/api/scraper/${config.id}`;
            const method = isNew ? 'POST' : 'PATCH';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to update scraper config');
            }

            if (isNew) {
                router.push('/admin/scraper');
                alert('Scraper config created successfully!');
            } else {
                router.refresh();
                alert('Scraper config updated successfully!');
            }
        } catch (error: any) {
            alert(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-8">
            <div className="card p-6 flex flex-col gap-4">
                <h3 className="text-lg font-semibold border-b border-[var(--color-border)] pb-2">General Settings</h3>

                {isNew && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-semibold mb-2">Brand</label>
                            <select className="form-select w-full" value={brandId} onChange={e => setBrandId(e.target.value)}>
                                {allBrands.map(b => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2">Scraper Type</label>
                            <select className="form-select w-full" value={type} onChange={e => setType(e.target.value)}>
                                <option value="CATEGORY">Category Links</option>
                                <option value="PRODUCT_LIST">Product References</option>
                                <option value="PRODUCT_PAGE">Deep Product Page</option>
                            </select>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold mb-2">Base URL</label>
                        <input type="url" className="form-input w-full" value={baseUrl} onChange={e => setBaseUrl(e.target.value)} placeholder="https://" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">Sync Frequency</label>
                        <select className="form-select w-full" value={syncFrequency} onChange={e => setSyncFrequency(e.target.value)}>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">Status</label>
                        <select className="form-select w-full" value={isActive ? 'true' : 'false'} onChange={e => setIsActive(e.target.value === 'true')}>
                            <option value="true">Active</option>
                            <option value="false">Paused</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="card p-6 flex flex-col gap-4">
                <h3 className="text-lg font-semibold border-b border-[var(--color-border)] pb-2">Auto-Categorization</h3>
                <p className="text-sm text-[var(--color-text-muted)]">When the scraper finds a new product for {config?.brand?.name || 'this brand'}, automatically assign these default product categories to it.</p>

                <div>
                    <label className="block text-sm font-semibold mb-2">Default Product Categories</label>
                    <MultiSelectDropdown
                        options={allCategories}
                        initialSelected={categoryIds}
                        name="categoryIds"
                        placeholder="Select Default Categories..."
                    />
                </div>
            </div>

            <div className="card p-6 flex flex-col gap-4">
                <h3 className="text-lg font-semibold border-b border-[var(--color-border)] pb-2">Scraping Engine</h3>

                {type === 'CATEGORY' ? (
                    <div>
                        <label className="block text-sm font-semibold mb-2">CSS Selectors (JSON Config)</label>
                        <textarea
                            className="form-input w-full font-mono text-sm"
                            rows={12}
                            value={configJson}
                            onChange={e => setConfigJson(e.target.value)}
                            placeholder='{ "selectors": { "title": "h1.product-title" } }'
                        />
                    </div>
                ) : (
                    <div className="flex flex-col gap-6">
                        <div>
                            <label className="block text-sm font-semibold mb-2">Wrapper CSS Selector</label>
                            <input
                                type="text"
                                className="form-input w-full"
                                value={wrapperSelector}
                                onChange={e => setWrapperSelector(e.target.value)}
                                placeholder=".product-card-container"
                            />
                            <p className="text-xs text-[var(--color-text-muted)] mt-1">The CSS class that contains a single product item / or the main body of a single page.</p>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-semibold">Element Field Mappings</label>
                                <button type="button" className="btn btn-sm btn-secondary" onClick={addFieldMapping}>➕ Add Field</button>
                            </div>

                            {fieldMappings.length === 0 ? (
                                <p className="text-sm text-[var(--color-text-muted)] italic">No field mappings configured. Add one above.</p>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    <div className="flex gap-2 px-1 mb-1">
                                        <div className="flex-1 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Product Field</div>
                                        <div className="flex-1 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">CSS Selector</div>
                                        <div className="flex-1 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Join Delimiter</div>
                                        <div className="flex-1 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Extract Type</div>
                                        <div className="flex-1 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Attributes</div>
                                        <div className="w-[72px]"></div> {/* Button Spacing */}
                                    </div>

                                    {fieldMappings.map((mapping, i) => (
                                        <div key={i} className="flex gap-2 items-center">
                                            <input
                                                type="text"
                                                list="common-fields"
                                                className="form-input flex-1 py-2 text-sm"
                                                value={mapping.field}
                                                onChange={e => updateFieldMapping(i, 'field', e.target.value)}
                                                placeholder="e.g. name"
                                                required
                                            />
                                            <input
                                                type="text"
                                                className="form-input flex-1 py-2 font-mono text-sm"
                                                value={mapping.selector}
                                                onChange={e => updateFieldMapping(i, 'selector', e.target.value)}
                                                placeholder="e.g. h1.title"
                                                required
                                            />
                                            <select
                                                className="form-select flex-1 py-2 text-sm"
                                                value={mapping.delimiter}
                                                onChange={e => updateFieldMapping(i, 'delimiter', e.target.value)}
                                            >
                                                <option value=" ">Space</option>
                                                <option value=",">Comma</option>
                                                <option value="\n">New Line</option>
                                                <option value="">None</option>
                                            </select>
                                            <select
                                                className="form-select flex-1 py-2 text-sm"
                                                value={mapping.extractType}
                                                onChange={e => updateFieldMapping(i, 'extractType', e.target.value as any)}
                                            >
                                                <option value="Text">Text</option>
                                                <option value="HTML">HTML</option>
                                                <option value="Attribute">Attribute</option>
                                                <option value="Property">Property</option>
                                            </select>
                                            <div className="flex-1">
                                                {(mapping.extractType === 'Attribute' || mapping.extractType === 'Property') ? (
                                                    <input
                                                        type="text"
                                                        className="form-input w-full py-2 font-mono text-sm"
                                                        value={mapping.extractValue}
                                                        onChange={e => updateFieldMapping(i, 'extractValue', e.target.value)}
                                                        placeholder={mapping.extractType === 'Attribute' ? "src" : "baseURI"}
                                                        required
                                                    />
                                                ) : (
                                                    <div className="text-[var(--color-text-muted)] text-sm italic px-2 py-2 w-full flex items-center bg-gray-50/50 dark:bg-white/5 rounded border border-transparent h-full">
                                                        Not needed
                                                    </div>
                                                )}
                                            </div>

                                            {/* Matching Circular Buttons for Row Logic */}
                                            <div className="flex gap-1.5 items-center ml-1">
                                                <button type="button" onClick={() => {
                                                    const newRow = { ...mapping };
                                                    const updated = [...fieldMappings];
                                                    updated.splice(i + 1, 0, newRow);
                                                    setFieldMappings(updated);
                                                }} className="w-8 h-8 shadow-sm bg-white rounded-full border border-[#cbd5e1] text-[#6b7280] hover:bg-[#eff6ff] hover:text-[#3b82f6] hover:border-[#3b82f6] flex items-center justify-center transition-all" title="Add Row below">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                                </button>
                                                <button type="button" onClick={() => removeFieldMapping(i)} className="w-8 h-8 shadow-sm bg-white rounded-full border border-[#cbd5e1] text-[#6b7280] hover:bg-[#fee2e2] hover:text-[#ef4444] hover:border-[#ef4444] flex items-center justify-center transition-all" title="Remove Row">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    <datalist id="common-fields">
                                        {COMMON_FIELDS.map(f => <option key={f} value={f} />)}
                                    </datalist>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div>
                    <label className="block text-sm font-semibold mb-2">Developer Notes / Exclusions</label>
                    <textarea
                        className="form-input w-full"
                        rows={3}
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                    />
                </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-[var(--color-border)]">
                {!isNew ? (
                    <button
                        type="button"
                        className="btn btn-secondary px-6"
                        onClick={async () => {
                            try {
                                const res = await fetch('/api/scraper', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ scraperConfigId: config.id }),
                                });
                                if (!res.ok) throw new Error('Failed to run scraper');
                                alert('Scrape job started in the background!');
                                router.push('/admin/scraper');
                            } catch (err: any) {
                                alert(err.message);
                            }
                        }}
                    >
                        🤖 Run Scraper Now
                    </button>
                ) : (
                    <div></div>
                )}
                <button type="submit" className="btn btn-primary px-8" disabled={isSaving}>
                    {isSaving ? 'Saving...' : 'Save Configuration'}
                </button>
            </div>
        </form>
    );
}
