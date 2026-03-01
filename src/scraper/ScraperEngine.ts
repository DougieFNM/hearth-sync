/**
 * HearthSync Scraper Engine — Main Orchestrator
 *
 * Coordinates scraping jobs: loads brand config from DB,
 * runs BrandScraper, compares results to existing products,
 * writes updates to DB, and creates audit log entries.
 */

import { PrismaClient, Product, Prisma } from '@prisma/client';
import { BrandScraper } from './BrandScraper';
import type { BrandScraperConfig, ScrapedProduct, ScrapeJobResult, ScrapeJobOptions } from './types';
import { slugify } from './helpers';

const prisma = new PrismaClient();

export class ScraperEngine {
    /**
     * Execute a scrape job
     */
    static async run(options: ScrapeJobOptions): Promise<ScrapeJobResult> {
        const { jobId, configId, dryRun = false, headless = true, maxProducts } = options;

        // Mark job as running
        await prisma.scraperJob.update({
            where: { id: jobId },
            data: { status: 'RUNNING', startedAt: new Date() },
        });

        try {
            // Load scraper config from DB
            const scraperConfig = await prisma.scraperConfig.findUniqueOrThrow({
                where: { id: configId },
                include: { brand: true },
            });

            const brandConfig = scraperConfig.config as unknown as BrandScraperConfig;
            console.log(`\n🔥 Starting scrape for: ${scraperConfig.brand.name}`);
            console.log(`   Config ID: ${configId}`);
            console.log(`   Dry Run: ${dryRun}`);

            // Run scraper
            const scraper = new BrandScraper(brandConfig);
            const result = await scraper.scrape({
                headless,
                maxProducts,
                type: scraperConfig.type,
                targetUrl: options.targetUrl
            });

            console.log(`\n📊 Scrape Results for ${brandConfig.name} [${scraperConfig.type}]:`);
            console.log(`   Items extracted: ${result.productsFound}`);
            console.log(`   Errors: ${result.errors.length}`);

            // Compare and sync to DB (unless dry run or it's just a category URL extraction)
            if (!dryRun && result.products.length > 0 && scraperConfig.type !== 'CATEGORY') {
                const syncResult = await ScraperEngine.syncProducts(
                    scraperConfig.brandId,
                    result.products
                );
                result.productsAdded = syncResult.added;
                result.productsUpdated = syncResult.updated;
                result.productsRemoved = syncResult.removed;
            }

            // --- WORKFLOW CHAINING LOGIC ---
            if (!dryRun && result.products.length > 0) {
                const { scraperQueue } = await import('./queue');

                if (scraperConfig.type === 'CATEGORY') {
                    // Find workflows relying on this category step
                    const workflows = await prisma.scraperWorkflow.findMany({
                        where: { categoryConfigId: configId, isActive: true }
                    });

                    for (const wf of workflows) {
                        if (wf.productListConfigId) {
                            for (const item of result.products) {
                                if (item.productUrl) {
                                    const nextJob = await prisma.scraperJob.create({
                                        data: {
                                            scraperConfigId: wf.productListConfigId,
                                            status: 'PENDING',
                                            targetUrl: item.productUrl
                                        }
                                    });
                                    scraperQueue.add(nextJob.id, wf.productListConfigId, false, item.productUrl);
                                }
                            }
                        }
                    }
                } else if (scraperConfig.type === 'PRODUCT_LIST') {
                    // Find workflows relying on this list step
                    const workflows = await prisma.scraperWorkflow.findMany({
                        where: { productListConfigId: configId, isActive: true }
                    });

                    for (const wf of workflows) {
                        if (wf.productPageConfigId) {
                            for (const item of result.products) {
                                if (item.productUrl) {
                                    const nextJob = await prisma.scraperJob.create({
                                        data: {
                                            scraperConfigId: wf.productPageConfigId,
                                            status: 'PENDING',
                                            targetUrl: item.productUrl
                                        }
                                    });
                                    scraperQueue.add(nextJob.id, wf.productPageConfigId, false, item.productUrl);
                                }
                            }
                        }
                    }
                }
            }
            // ---------------------------------

            // Update job record
            await prisma.scraperJob.update({
                where: { id: jobId },
                data: {
                    status: 'COMPLETED',
                    completedAt: new Date(),
                    productsFound: result.productsFound,
                    productsAdded: result.productsAdded,
                    productsUpdated: result.productsUpdated,
                    productsRemoved: result.productsRemoved,
                    errors: result.errors.length > 0 ? result.errors : Prisma.JsonNull,
                },
            });

            // Update last sync timestamp
            await prisma.scraperConfig.update({
                where: { id: configId },
                data: { lastSyncAt: new Date() },
            });

            return result;
        } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);

            await prisma.scraperJob.update({
                where: { id: jobId },
                data: {
                    status: 'FAILED',
                    completedAt: new Date(),
                    errors: [msg],
                    logs: msg,
                },
            });

            throw error;
        }
    }

    /**
     * Compare scraped products against existing DB records and sync
     */
    static async syncProducts(
        brandId: string,
        scrapedProducts: ScrapedProduct[]
    ): Promise<{ added: number; updated: number; removed: number }> {
        let added = 0;
        let updated = 0;
        let removed = 0;

        // Get existing products for this brand
        const existingProducts = await prisma.product.findMany({
            where: { brandId },
            include: { images: true, specs: true },
        });

        const existingBySlug = new Map<string, any>(existingProducts.map((p: any) => [p.slug, p]));
        const scrapedSlugs = new Set(scrapedProducts.map((p) => p.slug));

        const fuelTypeCache = new Map<string, string>();
        const resolveFuelTypeId = async (name: string | null): Promise<string | null> => {
            if (!name) return null;
            const slug = slugify(name);
            if (fuelTypeCache.has(slug)) return fuelTypeCache.get(slug)!;

            let ft = await prisma.fuelType.findUnique({ where: { slug } });
            if (!ft) ft = await prisma.fuelType.create({ data: { name, slug } });

            fuelTypeCache.set(slug, ft.id);
            return ft.id;
        };

        // Add or update products
        for (const scraped of scrapedProducts) {
            const existing = existingBySlug.get(scraped.slug);

            if (!existing) {
                const ftName = ScraperEngine.parseFuelType(scraped.fuelType || scraped.categoryKey);
                const fuelTypeId = await resolveFuelTypeId(ftName);

                // NEW product
                const product = await prisma.product.create({
                    data: {
                        brandId,
                        name: scraped.name,
                        slug: scraped.slug,
                        modelNumber: scraped.modelNumber,
                        sku: scraped.sku,
                        ...(fuelTypeId && { fuelTypes: { connect: [{ id: fuelTypeId }] } }),
                        shortDescription: scraped.shortDescription,
                        description: scraped.description,
                        productUrl: scraped.productUrl,
                        status: 'ACTIVE',
                        images: scraped.imageUrls?.length
                            ? {
                                create: scraped.imageUrls
                                    .filter((url) => url && url.startsWith('http'))
                                    .map((url, i) => ({
                                        url,
                                        isPrimary: i === 0,
                                        sortOrder: i,
                                    })),
                            }
                            : undefined,
                    },
                });

                await prisma.auditLog.create({
                    data: {
                        productId: product.id,
                        action: 'CREATED',
                        entityType: 'product',
                        entityId: product.id,
                        after: { name: scraped.name, slug: scraped.slug } as unknown as any,
                        changedBy: 'scraper',
                    },
                });

                added++;
            } else {
                // Check for UPDATES
                const changes: Record<string, { from: unknown; to: unknown }> = {};

                if (scraped.name && scraped.name !== existing.name) {
                    changes.name = { from: existing.name, to: scraped.name };
                }
                if (scraped.description && scraped.description !== existing.description) {
                    changes.description = { from: existing.description?.substring(0, 100), to: scraped.description.substring(0, 100) };
                }
                if (scraped.shortDescription && scraped.shortDescription !== existing.shortDescription) {
                    changes.shortDescription = { from: existing.shortDescription?.substring(0, 100), to: scraped.shortDescription.substring(0, 100) };
                }
                if (scraped.price) {
                    const priceNum = parseFloat(scraped.price.replace(/[^0-9.]/g, ''));
                    if (!isNaN(priceNum) && Number(existing.priceMsrp) !== priceNum) {
                        changes.priceMsrp = { from: existing.priceMsrp, to: priceNum };
                    }
                }

                if (Object.keys(changes).length > 0) {
                    await prisma.product.update({
                        where: { id: existing.id },
                        data: {
                            name: (changes.name?.to as string) ?? existing.name,
                            description: (changes.description?.to as string) ?? existing.description,
                            shortDescription: (changes.shortDescription?.to as string) ?? existing.shortDescription,
                            priceMsrp: changes.priceMsrp ? new Prisma.Decimal(changes.priceMsrp.to as number) : existing.priceMsrp,
                            updatedAt: new Date(),
                        },
                    });

                    await prisma.auditLog.create({
                        data: {
                            productId: existing.id,
                            action: 'UPDATED',
                            entityType: 'product',
                            entityId: existing.id,
                            before: changes as unknown as any,
                            after: Object.fromEntries(
                                Object.entries(changes).map(([k, v]) => [k, v.to])
                            ) as unknown as any,
                            changedBy: 'scraper',
                        },
                    });

                    updated++;
                }
            }
        }

        // Mark products not found in scrape as potentially discontinued
        for (const [slug, existing] of Array.from(existingBySlug.entries())) {
            if (!scrapedSlugs.has(slug) && existing.status === 'ACTIVE') {
                await prisma.product.update({
                    where: { id: existing.id },
                    data: {
                        status: 'DISCONTINUED',
                        discontinuedAt: new Date(),
                    },
                });

                await prisma.auditLog.create({
                    data: {
                        productId: existing.id,
                        action: 'DISCONTINUED',
                        entityType: 'product',
                        entityId: existing.id,
                        before: { status: 'ACTIVE' } as unknown as any,
                        after: { status: 'DISCONTINUED' } as unknown as any,
                        changedBy: 'scraper',
                    },
                });

                removed++;
            }
        }

        console.log(`   ✅ Sync: +${added} added, ~${updated} updated, -${removed} discontinued`);
        return { added, updated, removed };
    }

    /**
     * Parse fuel type from category key or string
     */
    static parseFuelType(input?: string): string | null {
        if (!input) return null;
        const lower = input.toLowerCase();
        if (lower.includes('gas')) return 'Gas';
        if (lower.includes('wood')) return 'Wood';
        if (lower.includes('electric')) return 'Electric';
        if (lower.includes('pellet')) return 'Pellet';
        if (lower.includes('ethanol')) return 'Ethanol';
        return null;
    }
}
