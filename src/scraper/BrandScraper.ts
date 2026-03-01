/**
 * HearthSync Brand Scraper
 * Ported from OldWebScraperProject/gmgBrandScraper.mjs → TypeScript
 *
 * Config-driven product list + product page scraping using Puppeteer
 * with the same CSS selector configuration format as the old project.
 */

import puppeteer, { Browser, Page, ElementHandle } from 'puppeteer';
import {
    PUPGMO,
    propertyCallback,
    booleanCallback,
    slugify,
    sleep,
    sleepSeconds,
} from './helpers';
import type {
    BrandScraperConfig,
    ScrapedProduct,
    ScrapeJobResult,
} from './types';

export class BrandScraper {
    private config: BrandScraperConfig;
    private products: ScrapedProduct[] = [];
    private tempProducts: ScrapedProduct[] = [];
    private errors: string[] = [];

    constructor(config: BrandScraperConfig) {
        this.config = config;
    }

    get plistConfig() {
        return this.config.productList;
    }

    get plistFields() {
        return this.config.productList.fields;
    }

    get ppageConfig() {
        return this.config.productPage;
    }

    get ppageFields() {
        return this.config.productPage?.fields;
    }

    static launchOpts(headless = true) {
        return {
            headless,
            ignoreHTTPSErrors: true,
            defaultViewport: null,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
                '--disable-web-security',
            ],
        };
    }

    /**
     * Run the full scraping flow for this brand
     */
    async scrape(options: { headless?: boolean; maxProducts?: number; type?: string; targetUrl?: string } = {}): Promise<ScrapeJobResult> {
        const startTime = Date.now();
        const browser = await puppeteer.launch(
            BrandScraper.launchOpts(options.headless ?? true)
        );

        try {
            const page = await browser.newPage();

            if (options.type === 'PRODUCT_PAGE' && options.targetUrl) {
                console.log(`🔍 Scraping Single Product Page: ${options.targetUrl}`);
                const product: ScrapedProduct = {
                    name: '',
                    slug: '',
                    imageUrls: [],
                    productUrl: options.targetUrl,
                    categoryKey: 'dynamic',
                    brandSku: this.config.brand_sku,
                    rawData: {},
                };

                try {
                    await page.goto(options.targetUrl, { waitUntil: 'load', timeout: 60000 });
                    if (this.ppageConfig) {
                        await page.waitForSelector(this.ppageConfig.wrapper, { timeout: 15000 });
                        const pageElement = await page.$(this.ppageConfig.wrapper);
                        if (pageElement) {
                            await this.scrapeProductPage(product, pageElement);
                            if (product.name) product.slug = slugify(product.name);
                        }
                    }
                    this.products.push(product);
                } catch (error) {
                    const msg = `❌ Error scraping single product page: ${error instanceof Error ? error.message : error}`;
                    this.errors.push(msg);
                    console.error(msg);
                }
            } else if (options.targetUrl) {
                console.log(`🔍 Scraping specific list URL: ${options.targetUrl}`);
                await this.scrapeProductsFromUrl(browser, page, this.plistConfig.wrapper, options.targetUrl, 'dynamic', options.type);
            } else if (this.config.baseUrls) {
                for (const [cat, url] of Object.entries(this.config.baseUrls)) {
                    console.log(`🔍 Scraping category: ${cat} | URL: ${url}`);
                    await this.scrapeProductsFromUrl(browser, page, this.plistConfig.wrapper, url, cat, options.type);

                    if (options.maxProducts && this.products.length >= options.maxProducts) {
                        console.log(`⏹ Max products (${options.maxProducts}) reached`);
                        break;
                    }
                }
            } else if (this.config.baseUrl) {
                await this.scrapeProductsFromUrl(
                    browser, page, this.plistConfig.wrapper, this.config.baseUrl, 'default', options.type
                );
            }
        } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            this.errors.push(msg);
            console.error(`❌ Scrape error for ${this.config.name}:`, msg);
        } finally {
            await browser.close();
        }

        const duration = Date.now() - startTime;

        return {
            brandSlug: this.config.slug_name,
            productsFound: this.products.length,
            productsAdded: 0, // Determined by ScraperEngine during DB comparison
            productsUpdated: 0,
            productsRemoved: 0,
            errors: this.errors,
            duration,
            products: this.products,
        };
    }

    /**
     * Scrape products from a single category URL
     */
    private async scrapeProductsFromUrl(
        browser: Browser,
        page: Page,
        wrapperSelector: string,
        url: string,
        category: string,
        scrapeType?: string
    ): Promise<void> {
        try {
            await page.goto(url, { waitUntil: 'load', timeout: 60000 });
            await page.waitForSelector(wrapperSelector, { timeout: 15000 });
        } catch (error) {
            const msg = `Failed to load ${url}: ${error instanceof Error ? error.message : error}`;
            this.errors.push(msg);
            console.error(msg);
            return;
        }

        const productCards = await page.$$(wrapperSelector);
        console.log(`   Found ${productCards.length} products in category "${category}"`);

        if (productCards.length === 0) {
            this.errors.push(`No products found with selector "${wrapperSelector}" at ${url}`);
            return;
        }

        let productNumber = 1;

        for (const productElement of productCards) {
            let shouldGather = true;

            // Check dont_gather rules
            if (this.plistFields.dont_gather) {
                const noGathers = this.plistFields.dont_gather;
                if (Array.isArray(noGathers)) {
                    if (typeof noGathers[0] === 'string') {
                        shouldGather = await booleanCallback(productElement, noGathers as [string, string]);
                    } else if (typeof noGathers[0] === 'number') {
                        if ((noGathers as number[]).includes(productNumber)) {
                            shouldGather = false;
                        }
                    }
                }
            }

            if (shouldGather) {
                const product: ScrapedProduct = {
                    name: '',
                    slug: '',
                    imageUrls: [],
                    categoryKey: category,
                    brandSku: this.config.brand_sku,
                    rawData: {},
                };

                // Extract product name
                if (this.plistFields.name) {
                    try {
                        product.name = await PUPGMO.innerHtml(productElement, this.plistFields.name);
                        product.slug = slugify(product.name);
                    } catch {
                        product.name = 'Unknown';
                        product.slug = `unknown-${productNumber}`;
                    }
                }

                // Extract thumbnail
                if (this.plistFields.thumb) {
                    try {
                        const thumbnailUrl = await propertyCallback(productElement, this.plistFields.thumb);
                        if (typeof thumbnailUrl === 'string') {
                            product.imageUrls.push(thumbnailUrl);
                        }
                    } catch (e) {
                        console.log(`   ⚠️ No thumbnail for ${product.name}`);
                    }
                }

                // Extract description
                if (this.plistFields.description) {
                    product.description = await PUPGMO.innerText(productElement, this.plistFields.description);
                }

                if (this.plistFields.short_description) {
                    product.shortDescription = await PUPGMO.innerText(
                        productElement, this.plistFields.short_description
                    );
                }

                // Extract SKU
                if (this.plistFields.sku) {
                    product.sku = await PUPGMO.innerText(productElement, this.plistFields.sku);
                }

                // Extract product ID
                if (this.plistFields.productId) {
                    const pid = await propertyCallback(productElement, this.plistFields.productId);
                    if (typeof pid === 'string') product.modelNumber = pid;
                }

                // Extract stock status
                if (this.plistFields.in_stock) {
                    product.inStock = await booleanCallback(productElement, this.plistFields.in_stock);
                }

                // Extract product URL
                if (this.plistFields.productUrl) {
                    const pUrl = await propertyCallback(productElement, this.plistFields.productUrl);
                    if (typeof pUrl === 'string') product.productUrl = pUrl;
                }

                this.tempProducts.push(product);
            }

            productNumber++;
        }

        // Check if we should scrape deep product pages
        // If type is explicitly 'CATEGORY' or 'PRODUCT_LIST', we DO NOT scrape deep pages here.
        const shouldScrapeDeep = (!scrapeType || scrapeType === 'PRODUCT_PAGE') && this.ppageConfig && this.ppageFields;

        // If product page config exists and we are allowed to deep scrape, visit each product page for details
        if (shouldScrapeDeep) {
            const doNotGather = this.ppageFields?.do_not_gather_urls_with || null;

            for (const product of this.tempProducts) {
                if (product.productUrl) {
                    if (doNotGather && product.productUrl.includes(doNotGather)) {
                        this.products.push(product);
                        continue;
                    }

                    try {
                        const productPage = await browser.newPage();
                        await productPage.goto(product.productUrl, {
                            waitUntil: 'load',
                            timeout: 60000,
                        });
                        await productPage.waitForSelector(this.ppageConfig.wrapper, {
                            timeout: 15000,
                        });

                        const pageElement = await productPage.$(this.ppageConfig.wrapper);
                        if (pageElement) {
                            await this.scrapeProductPage(product, pageElement);
                        }

                        this.products.push(product);
                        await sleepSeconds(2);
                        await productPage.close();
                    } catch (error) {
                        console.error(
                            `   ❌ Error scraping product page for ${product.name}:`,
                            error instanceof Error ? error.message : error
                        );
                        this.products.push(product); // Still keep the product with list-level data
                    }
                } else {
                    this.products.push(product);
                }
            }
        } else {
            this.products.push(...this.tempProducts);
        }

        this.tempProducts = [];
    }

    /**
     * Scrape additional details from a product detail page
     */
    private async scrapeProductPage(
        product: ScrapedProduct,
        pageElement: ElementHandle
    ): Promise<void> {
        if (!this.ppageFields) return;

        // Check gather_element gate
        if (this.ppageFields.gather_element) {
            const gatherEl = await pageElement.$(this.ppageFields.gather_element);
            if (!gatherEl) return;
        }

        // Text fields
        const textFields = [
            'secondary_name', 'name', 'price', 'sku', 'weight_kg', 'weight',
            'length_cm', 'width_cm', 'height_cm', 'productId', 'model_id',
            'text_short_description', 'text_description',
        ] as const;

        for (const fieldKey of textFields) {
            const fieldValue = this.ppageFields[fieldKey as keyof typeof this.ppageFields];
            if (typeof fieldValue === 'string' && fieldValue !== '') {
                const content = await PUPGMO.innerText(pageElement, fieldValue);
                if (content) {
                    (product.rawData as Record<string, unknown>)[fieldKey] = content;

                    // Map specific fields to product properties
                    if (fieldKey === 'price') product.price = content;
                    if (fieldKey === 'sku') product.sku = content;
                    if (fieldKey === 'name' && !product.name) product.name = content;
                    if (fieldKey === 'model_id') product.modelNumber = content;
                }
            }
        }

        // HTML fields
        const htmlFields = ['short_description', 'description'] as const;
        for (const fieldKey of htmlFields) {
            const fieldValue = this.ppageFields[fieldKey];
            if (typeof fieldValue === 'string' && fieldValue !== '') {
                const selectors = fieldValue.split('?');
                let activeSelector: string | null = null;

                for (const sel of selectors) {
                    const foundElement = await pageElement.$(sel);
                    if (foundElement) {
                        activeSelector = sel;
                        break;
                    }
                }

                if (activeSelector) {
                    const content = await PUPGMO.innerHtml(pageElement, activeSelector);
                    if (fieldKey === 'short_description') product.shortDescription = content;
                    if (fieldKey === 'description') product.description = content;
                }
            }
        }

        // Images
        if (this.ppageFields.images && Array.isArray(this.ppageFields.images)) {
            const moreImages = await propertyCallback(pageElement, this.ppageFields.images, true);
            if (Array.isArray(moreImages)) {
                product.imageUrls = product.imageUrls.concat(moreImages);
            } else if (typeof moreImages === 'string') {
                product.imageUrls.push(moreImages);
            }
        }

        if (this.ppageFields.more_images && Array.isArray(this.ppageFields.more_images)) {
            const moreImages = await propertyCallback(pageElement, this.ppageFields.more_images, true);
            if (Array.isArray(moreImages)) {
                product.imageUrls = product.imageUrls.concat(moreImages);
            } else if (typeof moreImages === 'string') {
                product.imageUrls.push(moreImages);
            }
        }

        // Stock status
        if (this.ppageFields.in_stock) {
            product.inStock = await booleanCallback(pageElement, this.ppageFields.in_stock);
        }
    }
}
