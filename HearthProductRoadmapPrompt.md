``` markdown
# Hearth Product Catalog Roadmap

## 1. Executive Summary

This memo outlines the product roadmap for a new SaaS platform serving the hearth industry. Hearth retailers and dealers face a massive operational challenge: they need to display product catalogs from dozens of manufacturers—representing thousands of individual products—on their websites. Today, this process is almost entirely manual, fragmented, and impossible to keep current.

Our platform will solve this by building a master product catalog that aggregates data from every major hearth manufacturer, then streaming that catalog directly to dealer websites via an embeddable widget. Dealers will pay a monthly subscription fee for always-up-to-date product listings, sales tools, and lead generation—all managed through a single client portal.

**Primary Competitor:** WhyFire.com—a Portland, OR-based company that currently offers fireplace browsing tools, online estimate generators, and sales pipeline software to hearth retailers across North America. WhyFire claims to have over 60 manufacturers and 3,500+ products in their system. We intend to significantly exceed that catalog size and build a superior product experience.

The platform is structured across four phases: (1) a master product catalog engine with automated data ingestion from manufacturers, (2) a client operations portal for self-service catalog management, (3) a website embed that streams the catalog to dealer sites in real time, and (4) sales tools including project estimators and lead generation with CRM integration. Each phase builds on the previous one, with the catalog serving as the foundation for everything that follows.

## 2. Market Context & Competitive Landscape
### The Problem for Hearth Dealers

Hearth retailers typically carry products from 5 to 20+ manufacturers. Each manufacturer maintains its own product database, spec sheets, images, manuals, and pricing structures. When a dealer wants to list these products on their website, they must manually gather this information, format it, and upload it—often with no notification when products are discontinued or new models launch. The result is outdated, incomplete, and inconsistent product information across dealer websites industry-wide.

Customers visiting a dealer’s website are often met with confusing category structures (direct vent, B-vent, zero-clearance) that mean nothing to a homeowner. There is rarely any way for the consumer to understand what will actually fit in their space or what the project will cost. This creates a massive gap between consumer intent and dealer conversion.

### Major Hearth Manufacturers (Target Catalog Sources)

The hearth industry includes a significant number of manufacturers whose catalogs we will need to ingest. Our target is to build the most comprehensive master catalog in the industry. Below is a representative list of priority manufacturers, organized by parent company:

*   **Hearth & Home Technologies (HHT)—Largest in North America:** Heat & Glo, Heatilator, Majestic, Quadra-Fire, Vermont Castings, Harman, Monessen, SimpliFire, Stellar.
*   **Travis Industries:** Lopi, Fireplace Xtrordinair, DaVinci Fireplaces, Tempest Torch.
*   **Napoleon (Wolf Steel):** Napoleon Fireplaces.
*   **Empire Comfort Systems:** Empire, American Hearth, White Mountain Hearth.
*   **Other Major Independents:** Kozy Heat, Mendota Hearth, Valor (Miles Industries), Regency, Kingsman, Blaze King, Pacific Energy / True North, Jotul, HearthStone, Ambiance, Amantii, Dimplex, Superior Fireplaces, Planika, Ortal, European Home, Town & Country, Thelin, Kuma Stoves, Supreme Fireplaces, Valcourt, Enviro, Osburn, Enerzone.

This list represents 35+ individual brands. Our goal is to surpass WhyFire’s catalog of approximately 60 manufacturer models by targeting 80+ manufacturers in our master database, creating the most comprehensive hearth product catalog in the industry.

### WhyFire.com — Competitive Analysis

WhyFire is the most direct competitor in this space. Founded by Tim Reed in Portland, OR, WhyFire positions itself as a lead generation and sales tool for hearth retailers. They offer a tiered service model:

*   **Level 1 — Fireplace Finder Embed ($199/mo + $2,999 setup):** 3,500+ products organized, website embed with filters by situation and fuel type, product specs and manuals, and lead capture. This is their entry-level catalog-only product.
*   **Level 2 — Enhanced Sales Tools (pricing not public):** Adds automated email sequences, 24/7 appointment booking, an online estimate generator, employee estimate tools, a sales dashboard and pipeline tracker, and automated follow-up with coupons.
*   **Level 3 / Enterprise (custom pricing):** Full custom website built around WhyFire, custom fireplace builder tool, augmented reality placement tool, CRM integration, custom syndication web scripts, custom branding, reporting, self-service kiosks, and custom estimate builders.

### WhyFire’s Weaknesses (Our Opportunities)

*   **Catalog size is limited:** 3,500+ products across roughly 60 manufacturers leaves significant gaps. Many niche, regional, and electric-focused brands are missing.
*   **Manual catalog management:** No evidence of automated product ingestion. Catalog updates appear to be managed internally by WhyFire staff, which creates bottlenecks and delays.
*   **No client self-service for catalog curation:** Dealers cannot pick and choose which manufacturers or products appear on their site. It is WhyFire’s standard catalog or nothing.
*   **No transparent product activity logging:** Dealers have no visibility into when products are added, discontinued, or updated in the system.
*   **High setup fees:** $2,999 setup for Level 1 creates friction for smaller dealers trying to test the platform.
*   **Rigid tier structure:** Features are locked behind tiers rather than offered modularly. CRM integration, for example, requires the enterprise tier.

## 3. Product Architecture — Four Phases

The platform is structured in four sequential phases, each building on the previous. The master catalog is the foundation that everything else depends on.

### PHASE 1: Master Product Catalog Engine

**Priority:** CRITICAL — Foundation for all subsequent phases
**Target Timeline:** Weeks 1-2.

**Objective:** Build an automated product data aggregation system that pulls product information from every major hearth manufacturer and normalizes it into a single, unified master catalog database.

**The Shift:** Instead of relying on individual dealers to manually assemble product data, we are building a centralized engine that automatically ingests, normalizes, and keeps current the entire hearth product landscape. This is the single biggest technical challenge and the single biggest competitive moat we can build.

**Action Items:**

1.  **Data Acquisition Strategy Per Manufacturer:** For each of the 80+ target manufacturers, we will need to establish an individual integration method. The four methods, in order of preference: (A) Direct API integration where manufacturers offer product data APIs or dealer portals with structured data, (B) Structured web scraping for manufacturers without APIs where we extract product names, model numbers, categories, specs, images, PDFs, BTU ratings, certifications, and pricing from their public-facing websites, (C) Distributor or wholesaler data feeds where product data is more efficiently sourced from major distributors, and (D) Manual ingestion as a last resort for manufacturers with minimal digital presence, with a plan to migrate to automated methods over time.
2.  **Manufacturer Integration Tracker:** Each manufacturer will have a documented integration plan covering: manufacturer name, integration method (API/Scrape/Feed/Manual), data source URLs, estimated product count, available data fields, update frequency, scraping complexity, legal and TOS considerations, integration status, last successful sync timestamp, and assigned engineer.
3.  **Normalized Data Schema:** All products, regardless of source, will be normalized into a unified schema including: unique internal product ID, manufacturer and brand, product name and model number, category and sub-category, fuel type, venting type (direct vent, vent free, B-vent, natural vent, etc.), BTU rating (input/output), efficiency ratings, dimensions, weight, clearance requirements, certifications (CSA, UL, EPA), multiple product images, spec sheet and manual PDFs, MAP/MSRP pricing where available, product status (active, discontinued, coming soon), and date tracking for additions, updates, and discontinuations.
4.  **Automated Sync and Monitoring:** The system must include scheduled scraping and API polling per manufacturer on configurable frequency, change detection to identify new products, discontinued products, spec changes, and image updates, internal alerting when scrapes fail or data quality issues arise, and a full audit log of every data change for every product.
5.  **Legal Review:** Web scraping terms of service and data usage rights per manufacturer need legal review. Ideally, we establish formal data partnerships with major manufacturers—especially HHT, Travis Industries, and Napoleon—for direct API access.
6.  **Tracking:** Internal software to automatically track:
    *   who we've integrated with
    *   who's on the wish list
    *   how the integration or tracking works
    *   the status of each
    *   and any developer notes for each individual manufacturer

### PHASE 2: Client Operations Portal

**Priority:** HIGH — Required before commercial launch.
**Target Timeline:** Weeks 3

**Objective:** Build a web-based portal where dealer clients can log in, manage their product catalog selections, and monitor all activity across their inventory.

**The Shift:** WhyFire gives dealers a standard catalog with no self-service control. We are giving dealers full control over which manufacturers and which products appear on their site, plus real-time visibility into every change happening across their catalog. This is a major differentiator.

**Action Items:**

1.  **Manufacturer and Product Selection Interface:** Dealers will be able to browse the full master catalog by manufacturer, category, fuel type, and other attributes. They can select or deselect entire manufacturers or individual products, search and filter across the full catalog, and preview product detail pages before activating them on their website.
2.  **Activity Log and Change Feed:** This is a key differentiator from WhyFire. The portal will provide a real-time activity log showing: new products added (when our system detects a new product from a manufacturer the dealer carries, it appears as “New — Pending Activation” and the dealer can activate or dismiss it), products discontinued (the dealer is notified and the product is flagged with configurable behavior—auto-remove, mark as discontinued, or keep listed with a note), product updates (when specs, images, or other details change, the dealer sees a summary), and sync status (real-time visibility into when each manufacturer was last synced and whether any errors occurred).
3.  **Dashboard and Notifications:** A summary dashboard showing total active products, products pending review, recent changes, and sync health. Configurable email notifications for important changes.
4.  **Account Management:** This will need to feed off of our Airtable database for our current clients who have purchased this product.

### PHASE 3: Website Embed / Streaming Catalog (The SaaS Product)

**Priority:** HIGH — This is the revenue-generating product.
**Target Timeline:** Week 4

**Objective:** Deliver the dealer’s curated product catalog directly to their existing website via an embeddable script or widget. No website rebuild required. This is the core SaaS offering that dealers will pay a monthly fee for.

**The Shift:** Instead of dealers manually uploading product pages to their WordPress site (or paying WhyFire to build them a whole new website), we drop a single embed into their existing site and their catalog is live—always current, always synced with the master database. When a manufacturer launches a new product, it shows up. When something is discontinued, it disappears. Zero manual effort.

**Action Items:**

1.  **Embed Architecture:** A single script tag or iframe embed that the dealer adds to their website. The catalog renders within their site, inheriting their branding where possible. The embed pulls directly from our database via API—when products are updated in the master catalog and the dealer has them activated, changes appear on their site automatically. Must be responsive and mobile-first. Dealers can configure colors, fonts, and layout options to match their brand via the Client Portal.

    Note: we should validate this approach with Emily for SEO purposes. See Item \#3 for SEO.
2.  **Consumer-Facing Features:** When a consumer visits a dealer’s website and interacts with the embedded catalog, they should be able to: browse and filter products by category, fuel type, style, size, price range, brand, and features; view rich product detail pages with images, specs, and manuals; compare products side by side; save or share favorites via email or link; and submit a lead capture form that routes directly to the dealer.
3.  **SEO and Performance:** Server-side rendering option for SEO benefit, fast load times with lazy loading and CDN-hosted assets, Schema.org structured data for product listings, and clean URL structures for individual product pages.

### PHASE 4: Sales Tools, Estimator & Lead Generation

**Priority:** MEDIUM-HIGH — Revenue expansion and competitive differentiation.
**Target Timeline:** Months 7–12.
**Dependency:** Requires Phase 1 (Catalog) and Phase 3 (Embed) to be operational.

**Objective:** Build consumer-facing sales tools that allow homeowners to estimate the cost of their fireplace project, capture their information as a qualified lead, and pass that lead to the dealer’s CRM. This is the layer where WhyFire has built significant traction, and we will do it better by leveraging our larger catalog and tighter integration with the embed.

**The Shift:** WhyFire’s estimate tools are functional but exist somewhat separately from the catalog browsing experience. Our approach unifies them—the same catalog that powers the website embed also powers the estimator. One login, one system, one source of truth. And because our catalog is larger, our estimator can surface more relevant products for any given customer situation.

**Action Items:**

*   **Project Estimator / Calculator Tool:** A guided, consumer-friendly tool embedded on the dealer’s website that: asks qualifying questions (what type of space, new construction or retrofit, fuel type preference, room size, existing venting), narrows product options based on answers using the dealer’s active catalog, lets the consumer select a fireplace plus surround/mantel options and accessories, generates an estimated price range based on the dealer’s configured pricing, labor rates, and installation complexity, and delivers a branded PDF estimate via email to both the consumer and the dealer.
*   **Lead Capture and CRM Integration:** Every interaction with the estimator captures name, email, phone, address, project details, selected products, and estimate amount. Leads are automatically pushed to the dealer’s CRM via integration with Salesforce, HubSpot, Jobber, ServiceTitan, or via custom webhook. Dealers can configure automated follow-up email sequences from the Client Portal. All leads appear in the portal with status tracking.
*   **Employee / In-Store Estimate Tool:** A companion tool accessible via the Client Portal that allows the dealer’s sales team to build estimates on behalf of walk-in customers using the same calculator, pull from the same product catalog and pricing configuration, email estimates to customers directly, and track estimates in a sales pipeline.

## 4. How We Win Against WhyFire

Our competitive advantages are structural, not cosmetic. They stem from architectural decisions that compound over time:

*   **A massively larger master catalog:** WhyFire has approximately 3,500 products across around 60 manufacturers. We are targeting 10,000+ products across 80+ manufacturers. A bigger catalog means better product recommendations, more relevant search results, and more manufacturers a dealer can list—all without switching platforms.
*   **Automated data ingestion:** WhyFire appears to manage catalog updates manually through their internal team. Our system will use automated API calls and web scraping per manufacturer, with scheduled syncs and change detection. This means our catalog stays current with less human effort and scales without proportional headcount growth.
*   **Dealer self-service and transparency:** WhyFire gives dealers a standard catalog with no ability to pick and choose. Our Client Portal gives dealers full control over which manufacturers and products appear on their site, plus a real-time activity log showing every addition, discontinuation, and update. This transparency builds trust and reduces support burden.
*   **Unified catalog-to-estimator pipeline:** Our website embed and our sales estimator tool both pull from the same master catalog. One login, one configuration, one source of truth. When a dealer updates their pricing in the portal, it reflects everywhere—on the website and in the estimator simultaneously.
*   **CRM integration at lower tiers:** WhyFire locks CRM integration behind their enterprise tier. We will offer CRM connectivity at the Professional tier and via webhook at all tiers, making lead routing accessible to smaller dealers.
*   **Modern user experience:** WhyFire’s consumer-facing tools are functional but dated in design. We will build a consumer experience that feels modern, fast, and intuitive—designed to convert visitors into leads.

## 5. Competitive Comparison Summary

| Capability | Our Platform | WhyFire |
| :---: | :---: | :---: |
| **Master Catalog Size (Target)** | 10,000+ products / 80+ manufacturers | ~3,500 products / ~60 manufacturers |
| **Catalog Data Ingestion** | Automated (API + scraping per manufacturer) | Appears manual / internal |
| **Client Self-Service Portal** | Full control over manufacturer & product selection | Limited dealer control |
| **Product Activity Log** | Real-time feed: new, discontinued, updated | No transparency |
| **Website Embed + Estimator** | Unified system, same catalog | Separate tools |
| **CRM Integration** | Professional tier and above | Enterprise only |
| **Multi-Currency Support** | Planned (USD, CAD, AUD, EUR) | Supported (USD, CAD, AUD, EUR) |
| **Entry Pricing** | TBD | $199/mo + $2,999 setup |

## 6. Recommended Technical Stack

The following represents our recommended technology choices. Final decisions should be validated by the engineering team:

*   **Backend API:** Node.js (Express or Fastify) or Python (FastAPI). Decision depends on team expertise.
*   **Database:** PostgreSQL for the product catalog and relational data, Redis for caching and real-time sync status. Ideally Supabase to be consistent with AdeptPlus Operations Portal.
*   **Scraping Engine: TBD.** FireCrawl.dev, Python with Scrapy and Playwright for JavaScript-rendered pages, with a job scheduling layer (Celery, Bull, or similar).
*   **Client Portal Frontend:** React or Next.js.
*   **Embeddable Widget:** Vanilla JavaScript or Web Components to keep it lightweight and framework-agnostic. Must load fast and work on any dealer’s site regardless of their CMS.
*   **File and Image Storage:** TBD; AWS S3 or Cloudflare R2 for product images, spec sheets, and manual PDFs.
*   **CDN:** Cloudflare for global delivery of widget assets and product images.
*   **CRM Integrations:** Webhook-based architecture plus native connectors for HubSpot, Salesforce, Jobber, and ServiceTitan.
*   **Email Delivery:** SendGrid or AWS SES for estimate delivery, follow-up sequences, and notifications.
*   **Hosting and Infrastructure:** AWS or GCP, with containerized deployments (Docker/Kubernetes).
*   **Monitoring and Alerting:** Datadog or equivalent for scraping health, API performance, and system uptime.

## 7. Implementation Roadmap Summary

| Phase | Deliverable | Timeline | Dependency |
| :---: | :---: | :---: | :---: |
| Phase 1 | Master Product Catalog Engine | TBD | None |
| Phase 2 | Client Operations Portal | TBD | Phase 1 (partial) |
| Phase 3 | Website Embed / Streaming Catalog | TBD | Phase 1 + Phase 2 |
| Phase 4 | Sales Estimator & Lead Gen Tools | TBD | Phase 1 + Phase 3 |
| Beta Launch | First 5–10 pilot dealers live | TBD | Phases 1–3 MVP |
| Commercial Launch | Open enrollment, marketing push | TBD | Phases 1–3 stable |
| Full Platform | All four phases operational | TBD | All phases |

## 8. Open Questions & Next Steps

The following items need to be resolved as we move from planning to execution:

*   **Product Naming:** We need a product name. Working title is “HearthSync” but open to alternatives. The name should communicate reliability, automation, and the streaming catalog concept.
*   **Pricing Validation:** We need to survey 10–15 target dealers to validate willingness to pay at our proposed price points. This should happen within the first two weeks.
*   **Legal Review of Scraping Strategy:** Web scraping terms of service and data usage rights per manufacturer need legal review before we begin building scrapers. Ideally, we pursue formal data partnerships with the largest manufacturers (HHT, Travis, Napoleon, Empire) for direct API access.
*   **Manufacturer Outreach:** Can we establish direct data partnerships with major manufacturers? This would give us cleaner data, reduce scraping risk, and potentially open co-marketing opportunities.
*   **Pilot Dealer Recruitment:** Identify 5–10 dealers for beta testing by end of Month 4. Ideal pilot dealers carry multiple manufacturers, have an existing website they want to improve, and are frustrated with the current manual catalog process.
*   **Team Resourcing:** This roadmap needs to be validated against available engineering, design, and operations headcount. Confirm the team needed to execute each phase on timeline.
*   **WhyFire Customer Intelligence:** Can we identify dealers currently using WhyFire? Understanding their satisfaction level and pain points would help us refine our positioning and feature priorities.
*   **Living Document:** This memo will serve as our living implementation roadmap. Updates will be tracked in our project management tool and this document will be revised as decisions are made.

```