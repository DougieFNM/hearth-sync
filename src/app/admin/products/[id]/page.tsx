import prisma from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import DOMPurify from 'isomorphic-dompurify';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
    const product = await prisma.product.findUnique({
        where: { id: params.id },
        include: {
            brand: {
                include: { manufacturer: true }
            },
            fuelTypes: true,
            productTypes: true,
            images: { orderBy: { sortOrder: 'asc' } },
            specs: { orderBy: { sortOrder: 'asc' } },
            documents: true,
        },
    });

    if (!product) {
        notFound();
    }

    const primaryImage = product.images.find((img: any) => img.isPrimary) || product.images[0];
    const otherImages = product.images.filter((img: any) => img.id !== primaryImage?.id);

    return (
        <div className="space-y-6 animate-fade-in max-w-6xl mx-auto app-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '72rem', margin: '0 auto' }}>
            <div className="page-header pb-6 border-b border-[var(--color-border)]">
                <div>
                    <h2 className="page-title">{product.name}</h2>
                    <p className="page-subtitle">
                        {product.brand.name} · {product.modelNumber || 'No Model Number'} · {product.sku || 'No SKU'}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                    <Link href="/admin/products" className="btn btn-secondary text-sm">
                        ← Back to Products
                    </Link>
                    <Link href={`/admin/products/${product.id}/edit`} className="btn btn-primary text-sm">
                        Edit Product
                    </Link>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '1.5rem', alignItems: 'start' }}>
                {/* Left Column - Main Info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="card p-6">
                        <h3 className="font-semibold text-lg mb-4 pb-2 border-b border-[var(--color-border)]">Description</h3>
                        <div
                            className="wysiwyg-content"
                            style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', whiteSpace: 'pre-wrap' }}
                            dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(product.description || product.shortDescription || '<span style="font-style: italic; color: var(--color-text-muted)">No description available.</span>')
                            }}
                        />
                    </div>

                    <div className="card p-6">
                        <h3 className="font-semibold text-lg mb-4 pb-2 border-b border-[var(--color-border)]">Specifications</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                            <div>
                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>Fuel Types</div>
                                <div style={{ fontWeight: 500 }}>{product.fuelTypes?.map((ft: any) => ft.name).join(', ') || '—'}</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>Product Types</div>
                                <div style={{ fontWeight: 500 }}>{product.productTypes?.map((pt: any) => pt.name).join(', ') || '—'}</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>Venting Type</div>
                                <div style={{ fontWeight: 500 }}>{product.ventingType || '—'}</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>BTU Input</div>
                                <div style={{ fontWeight: 500 }}>{product.btuInput ? `${product.btuInput.toLocaleString()} BTU` : '—'}</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>Efficiency</div>
                                <div style={{ fontWeight: 500 }}>{product.efficiencyRating ? `${product.efficiencyRating}%` : '—'}</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>Dimensions (W x H x D)</div>
                                <div style={{ fontWeight: 500 }}>{product.width?.toString() || '-'} x {product.height?.toString() || '-'} x {product.depth?.toString() || '-'} in</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>Weight</div>
                                <div style={{ fontWeight: 500 }}>{product.weight ? `${product.weight.toString()} lbs` : '—'}</div>
                            </div>
                        </div>

                        {product.specs.length > 0 && (
                            <div style={{ marginTop: '1.5rem' }}>
                                <h4 className="font-semibold text-sm mb-3">Additional Specs</h4>
                                <table className="data-table">
                                    <tbody>
                                        {product.specs.map((spec: any) => (
                                            <tr key={spec.id}>
                                                <td style={{ width: '40%', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>{spec.name}</td>
                                                <td style={{ fontWeight: 500, fontSize: 'var(--font-size-sm)' }}>{spec.value}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column - Status & Media */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="card p-6">
                        <h3 className="font-semibold text-lg mb-4 pb-2 border-b border-[var(--color-border)]">Status</h3>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>Current Status</span>
                            <span className={`badge badge-${product.status === 'ACTIVE' ? 'active' : product.status === 'DISCONTINUED' ? 'danger' : 'warning'}`}>
                                {product.status}
                            </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>MSRP Price</span>
                            <span style={{ fontWeight: 600 }}>{product.priceMsrp ? `$${Number(product.priceMsrp).toFixed(2)}` : '—'}</span>
                        </div>
                    </div>

                    <div className="card p-6">
                        <h3 className="font-semibold text-lg mb-4 pb-2 border-b border-[var(--color-border)]">Media</h3>
                        {primaryImage ? (
                            <div style={{ marginBottom: '1rem' }}>
                                <img
                                    src={primaryImage.url}
                                    alt="Primary product image"
                                    style={{ width: '100%', height: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                                />
                                {otherImages.length > 0 && (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginTop: '0.5rem' }}>
                                        {otherImages.map((img: any) => (
                                            <img
                                                key={img.id}
                                                src={img.url}
                                                alt="Additional product image"
                                                style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--color-bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-border)', color: 'var(--color-text-muted)' }}>
                                No images available
                            </div>
                        )}
                    </div>

                    {product.documents.length > 0 && (
                        <div className="card p-6">
                            <h3 className="font-semibold text-lg mb-4 pb-2 border-b border-[var(--color-border)]">Documents</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {product.documents.map((doc: any) => (
                                    <a
                                        key={doc.id}
                                        href={doc.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', fontSize: 'var(--font-size-sm)', textDecoration: 'none', color: 'var(--color-text-primary)' }}
                                    >
                                        📄 {doc.type.replace('_', ' ')}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
