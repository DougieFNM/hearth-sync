"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewManufacturerClient() {
    const router = useRouter();
    const [isSaving, setIsSaving] = useState(false);
    const [name, setName] = useState('');
    const [website, setWebsite] = useState('');
    const [country, setCountry] = useState('US');
    const [notes, setNotes] = useState('');
    const [status, setStatus] = useState('WISHLIST');

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await fetch('/api/manufacturers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, website, country, devNotes: notes, status })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to create manufacturer');
            }

            router.push('/admin/manufacturers');
            router.refresh();
        } catch (err: any) {
            alert(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="page-header pb-6 border-b border-[var(--color-border)] mb-6 flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold">Add Manufacturer</h2>
                    <p className="text-[var(--color-text-secondary)] mt-1">
                        Create a new parent company and integration tracker
                    </p>
                </div>
                <Link href="/admin/manufacturers" className="btn btn-secondary px-4 py-2 border border-[var(--color-border)] rounded-md">
                    Cancel
                </Link>
            </div>

            <div className="card bg-[var(--color-bg-card)] rounded-lg border border-[var(--color-border)] p-6 max-w-2xl">
                <form onSubmit={handleSave} className="space-y-4">
                    <div className="form-group">
                        <label className="form-label block text-sm font-semibold mb-2">Company Name</label>
                        <input type="text" className="form-input w-full" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Hearth & Home Technologies" required />
                    </div>
                    <div className="form-group">
                        <label className="form-label block text-sm font-semibold mb-2">Website URL</label>
                        <input type="url" className="form-input w-full" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
                    </div>
                    <div className="form-group">
                        <label className="form-label block text-sm font-semibold mb-2">Country</label>
                        <select className="form-select w-full" value={country} onChange={(e) => setCountry(e.target.value)}>
                            <option value="US">United States</option>
                            <option value="CA">Canada</option>
                            <option value="EU">Europe</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label block text-sm font-semibold mb-2">Initial Integration Status</label>
                        <select className="form-select w-full" value={status} onChange={(e) => setStatus(e.target.value)}>
                            <option value="WISHLIST">Wishlist</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="ACTIVE">Active</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label block text-sm font-semibold mb-2">Developer Notes</label>
                        <textarea className="form-textarea w-full" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Scraping instructions, API endpoints, contacts..."></textarea>
                    </div>
                    <div className="pt-4 border-t border-[var(--color-border)] flex justify-end">
                        <button type="submit" className="btn btn-primary px-6 py-2 rounded-md" disabled={isSaving}>
                            {isSaving ? 'Saving...' : 'Save & Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
