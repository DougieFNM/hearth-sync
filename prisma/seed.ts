import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

// Brand → Parent Manufacturer mapping (from roadmap)
const MANUFACTURER_BRANDS: Record<string, { brands: string[]; website?: string }> = {
    'Hearth & Home Technologies': {
        brands: [
            'Heat & Glo', 'Heatilator', 'Heatilator Eco Choice', 'Majestic',
            'Quadra-Fire', 'Vermont Castings', 'Harman', 'Monessen',
            'SimpliFire', 'Stellar', 'Outdoor Lifestyles',
        ],
        website: 'https://www.hearthnhome.com',
    },
    'Travis Industries': {
        brands: ['Lopi', 'FireplaceX', 'DaVinci', 'Tempest Torch'],
        website: 'https://www.travisindustries.com',
    },
    'Napoleon (Wolf Steel)': {
        brands: ['Napoleon', 'Napoleon Grills'],
        website: 'https://www.napoleon.com',
    },
    'Empire Comfort Systems': {
        brands: ['Empire Stoves', 'White Mountain Hearth'],
        website: 'https://www.empirecomfort.com',
    },
    'Kozy Heat (Elmira Stove Works)': {
        brands: ['Kozy Heat'],
        website: 'https://www.kozyheat.com',
    },
    'Mendota Hearth': {
        brands: ['Mendota'],
        website: 'https://www.mendotahearth.com',
    },
    'Miles Industries': {
        brands: ['Valor', 'Regency', 'Pacific Energy', 'True North'],
        website: 'https://www.milesindustries.com',
    },
    'Jotul Group': {
        brands: ['Jotul'],
        website: 'https://www.jotul.com',
    },
    'HearthStone': {
        brands: ['Heartstone'],
        website: 'https://www.hearthstonestoves.com',
    },
    'Ambiance Fireplaces': {
        brands: ['Ambiance Fireplaces'],
        website: 'https://www.ambiancefireplaces.com',
    },
    'Amantii': {
        brands: ['Amantii'],
        website: 'https://www.amantii.com',
    },
    'Dimplex': {
        brands: ['Dimplex'],
        website: 'https://www.dimplex.com',
    },
    'Innovative Hearth Products': {
        brands: ['Superior Fireplaces'],
    },
    'Planika': {
        brands: ['Planika'],
        website: 'https://www.planikafires.com',
    },
    'Ortal Heat': {
        brands: ['Ortal'],
        website: 'https://www.ortalheat.com',
    },
    'European Home': {
        brands: ['European Home'],
        website: 'https://www.europeanhome.com',
    },
    'Town & Country Luxury Fireplaces': {
        brands: ['Town & Country'],
    },
    'Blaze King': {
        brands: ['Blaze King'],
        website: 'https://www.blazeking.com',
    },
    'Modern Flames': {
        brands: ['Modern Flames'],
        website: 'https://www.modernflames.com',
    },
    'Kingsman Fireplaces': {
        brands: ['Kingsman'],
    },
    'Enviro': {
        brands: ['Enviro'],
        website: 'https://www.enviro.com',
    },
    'Osburn': {
        brands: ['Osburn'],
        website: 'https://www.osburn-mfg.com',
    },
    'Supreme Fireplaces': {
        brands: ['Supreme'],
    },
    'Valcourt': {
        brands: ['Valcourt'],
    },
    'Thelin': {
        brands: ['Thelin'],
    },
    'Kuma Stoves': {
        brands: ['Kuma Stoves'],
    },
    // Additional brands from old project brandList
    'AOG (American Outdoor Grill)': { brands: ['AOG'] },
    'Big Green Egg': { brands: ['Big Green Egg'] },
    'Broilmaster': { brands: ['Broilmaster'] },
    'Campfire': { brands: ['Campfire'] },
    'Delta Heat': { brands: ['Delta Heat'] },
    'Duzy': { brands: ['Duzy'] },
    'Fire Magic': { brands: ['Fire Magic'] },
    'Firegear Outdoors': { brands: ['Firegear Outdoors'] },
    'Fireside': { brands: ['Fireside'] },
    'Hargrove': { brands: ['Hargrove'] },
    'HPC (Hearth Products Controls)': { brands: ['HPC'] },
    'KOZI': { brands: ['KOZI'] },
    'Louisiana Grills': { brands: ['Louisiana Grills'] },
    'MF Fire': { brands: ['MF Fire'] },
    'Montigo': { brands: ['Montigo'] },
    'Morso': { brands: ['Morso'] },
    'Pelpro': { brands: ['Pelpro'] },
    'Ravelli': { brands: ['Ravelli'] },
    'Renaissance Fireplaces': { brands: ['Renaissance Fireplaces'] },
    'The Outdoor Greatroom Company': { brands: ['The Outdoor Greatroom Company'] },
    'Venis': { brands: ['Venis'] },
    'Woodhaven': { brands: ['Woodhaven'] },
    'Woodpro': { brands: ['Woodpro'] },
    'Ventis': { brands: ['Ventis'] },
};

// Standard product categories
const CATEGORIES = [
    {
        name: 'Fireplaces', slug: 'fireplaces', children: [
            { name: 'Gas Fireplaces', slug: 'gas-fireplaces' },
            { name: 'Wood Fireplaces', slug: 'wood-fireplaces' },
            { name: 'Electric Fireplaces', slug: 'electric-fireplaces' },
            { name: 'Ethanol Fireplaces', slug: 'ethanol-fireplaces' },
            { name: 'Outdoor Fireplaces', slug: 'outdoor-fireplaces' },
        ]
    },
    {
        name: 'Inserts', slug: 'inserts', children: [
            { name: 'Gas Inserts', slug: 'gas-inserts' },
            { name: 'Wood Inserts', slug: 'wood-inserts' },
            { name: 'Electric Inserts', slug: 'electric-inserts' },
            { name: 'Pellet Inserts', slug: 'pellet-inserts' },
        ]
    },
    {
        name: 'Stoves', slug: 'stoves', children: [
            { name: 'Gas Stoves', slug: 'gas-stoves' },
            { name: 'Wood Stoves', slug: 'wood-stoves' },
            { name: 'Pellet Stoves', slug: 'pellet-stoves' },
            { name: 'Electric Stoves', slug: 'electric-stoves' },
        ]
    },
    {
        name: 'Log Sets & Burners', slug: 'log-sets-burners', children: [
            { name: 'Gas Log Sets', slug: 'gas-log-sets' },
            { name: 'Vented Log Sets', slug: 'vented-log-sets' },
            { name: 'Vent-Free Log Sets', slug: 'vent-free-log-sets' },
        ]
    },
    {
        name: 'Accessories', slug: 'accessories', children: [
            { name: 'Mantels & Surrounds', slug: 'mantels-surrounds' },
            { name: 'Doors & Screens', slug: 'doors-screens' },
            { name: 'Tools & Sets', slug: 'tools-sets' },
            { name: 'Blowers & Fans', slug: 'blowers-fans' },
        ]
    },
    {
        name: 'Outdoor Living', slug: 'outdoor-living', children: [
            { name: 'Fire Pits', slug: 'fire-pits' },
            { name: 'Fire Tables', slug: 'fire-tables' },
            { name: 'Outdoor Kitchens', slug: 'outdoor-kitchens' },
            { name: 'Grills', slug: 'grills' },
            { name: 'Patio Furniture', slug: 'patio-furniture' },
        ]
    },
];

const FUEL_TYPES = [
    { name: 'Gas', slug: 'gas' },
    { name: 'Wood', slug: 'wood' },
    { name: 'Electric', slug: 'electric' },
    { name: 'Pellet', slug: 'pellet' },
    { name: 'Ethanol', slug: 'ethanol' },
    { name: 'Multi-Fuel', slug: 'multi-fuel' },
    { name: 'Other', slug: 'other' }
];

const PRODUCT_TYPES = [
    { name: 'Fireplace', slug: 'fireplace' },
    { name: 'Stove', slug: 'stove' },
    { name: 'Insert', slug: 'insert' },
    { name: 'Heater', slug: 'heater' },
    { name: 'Grill', slug: 'grill' },
    { name: 'Outdoor Kitchen', slug: 'outdoor-kitchen' },
    { name: 'Patio Furniture', slug: 'patio-furniture' },
    { name: 'Fire Pit', slug: 'fire-pit' },
    { name: 'Fire Table', slug: 'fire-table' },
    { name: 'Torch', slug: 'torch' }
];

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[™®]/g, '')
        .replace(/[&]/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function getJsonFilesRecursive(dir: string, fileList: string[] = []): string[] {
    if (!fs.existsSync(dir)) return fileList;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            getJsonFilesRecursive(filePath, fileList);
        } else if (file.endsWith('.json')) {
            fileList.push(filePath);
        }
    }
    return fileList;
}

async function seedCategories() {
    console.log('🗂️  Seeding categories...');
    let count = 0;

    for (const cat of CATEGORIES) {
        const parent = await prisma.productCategory.upsert({
            where: { slug: cat.slug },
            update: { name: cat.name },
            create: { name: cat.name, slug: cat.slug, sortOrder: count },
        });
        count++;

        if (cat.children) {
            for (const child of cat.children) {
                await prisma.productCategory.upsert({
                    where: { slug: child.slug },
                    update: { name: child.name, parentId: parent.id },
                    create: {
                        name: child.name,
                        slug: child.slug,
                        parentId: parent.id,
                        sortOrder: count,
                    },
                });
                count++;
            }
        }
    }

    console.log(`   ✅ Created ${count} categories`);
}

async function seedTaxonomies() {
    console.log('🗂️  Seeding fuel types & product types...');
    let fCount = 0;
    let pCount = 0;

    for (const ft of FUEL_TYPES) {
        await prisma.fuelType.upsert({
            where: { slug: ft.slug },
            update: { name: ft.name },
            create: { name: ft.name, slug: ft.slug }
        });
        fCount++;
    }

    for (const pt of PRODUCT_TYPES) {
        await prisma.productType.upsert({
            where: { slug: pt.slug },
            update: { name: pt.name },
            create: { name: pt.name, slug: pt.slug }
        });
        pCount++;
    }

    console.log(`   ✅ Created ${fCount} fuel types, ${pCount} product types\n`);
}

async function seedManufacturersAndBrands() {
    console.log('🏭 Seeding manufacturers and brands...');
    let mfrCount = 0;
    let brandCount = 0;

    for (const [mfrName, mfrData] of Object.entries(MANUFACTURER_BRANDS)) {
        const mfrSlug = slugify(mfrName);

        const manufacturer = await prisma.manufacturer.upsert({
            where: { slug: mfrSlug },
            update: { name: mfrName, website: mfrData.website },
            create: {
                name: mfrName,
                slug: mfrSlug,
                website: mfrData.website,
            },
        });
        mfrCount++;

        // Create integration record
        await prisma.manufacturerIntegration.upsert({
            where: { manufacturerId: manufacturer.id },
            update: {},
            create: {
                manufacturerId: manufacturer.id,
                integrationMethod: 'MANUAL',
                status: 'WISHLIST',
            },
        });

        for (const brandName of mfrData.brands) {
            const brandSlug = slugify(brandName);
            await prisma.brand.upsert({
                where: { slug: brandSlug },
                update: { name: brandName, manufacturerId: manufacturer.id },
                create: {
                    name: brandName,
                    slug: brandSlug,
                    manufacturerId: manufacturer.id,
                    brandSku: brandName.substring(0, 3).toUpperCase(),
                },
            });
            brandCount++;
        }
    }

    console.log(`   ✅ Created ${mfrCount} manufacturers, ${brandCount} brands`);
}

async function seedScraperConfigs() {
    console.log('🤖 Seeding scraper configs from old project...');
    const configsDir = path.resolve(__dirname, '..', 'OldWebScraperProject', 'configs', 'brands');

    if (!fs.existsSync(configsDir)) {
        console.log('   ⚠️  Old project configs directory not found, skipping');
        return;
    }

    const configFiles = getJsonFilesRecursive(configsDir);
    let count = 0;

    for (const filePath of configFiles) {
        const fileName = path.basename(filePath);
        try {
            const configContent = fs.readFileSync(filePath, 'utf-8');
            const config = JSON.parse(configContent);

            if (!config.name && !config.slug_name) continue;

            const brandSlug = slugify(config.name || config.slug_name);
            let brand = await prisma.brand.findUnique({ where: { slug: brandSlug } });

            if (!brand) {
                const newMfrName = config.manufacturer || config.name || config.slug_name;
                const newBrandName = config.name || config.slug_name;
                const mfrSlug = slugify(newMfrName);

                const manufacturer = await prisma.manufacturer.upsert({
                    where: { slug: mfrSlug },
                    update: {},
                    create: {
                        name: newMfrName,
                        slug: mfrSlug
                    }
                });

                brand = await prisma.brand.create({
                    data: {
                        name: newBrandName,
                        slug: brandSlug,
                        manufacturerId: manufacturer.id,
                        brandSku: (config.brand_sku || newBrandName.substring(0, 3)).toUpperCase(),
                        isActive: true
                    }
                });
                console.log(`   ➕ Dynamically created missing brand: ${newBrandName}`);
            }

            if (brand) {
                await prisma.scraperConfig.upsert({
                    where: { id: `config-${brandSlug}` },
                    update: { config: config, baseUrl: config.baseUrl || null },
                    create: {
                        id: `config-${brandSlug}`,
                        brandId: brand.id,
                        integrationMethod: 'SCRAPE',
                        config: config,
                        baseUrl: config.baseUrl || null,
                        isActive: true,
                        syncFrequency: 'weekly',
                        notes: `Migrated from old config: ${fileName}`,
                    },
                });
                count++;

                // Update manufacturer integration status
                const mfrIntegration = await prisma.manufacturerIntegration.findFirst({
                    where: { manufacturer: { brands: { some: { id: brand.id } } } },
                });
                if (mfrIntegration) {
                    await prisma.manufacturerIntegration.update({
                        where: { id: mfrIntegration.id },
                        data: { integrationMethod: 'SCRAPE', status: 'ACTIVE' },
                    });
                }
            } else {
                console.log(`   ⚠️  No brand found for config: ${fileName} (slug: ${brandSlug})`);
            }
        } catch (err) {
            console.error(`   ❌ Error processing ${fileName}:`, err);
        }
    }

    console.log(`   ✅ Migrated ${count} scraper configs`);
}

async function main() {
    console.log('\n🔥 HearthSync Database Seed\n');
    console.log('─'.repeat(40));

    await seedCategories();
    await seedTaxonomies();
    await seedManufacturersAndBrands();
    await seedScraperConfigs();

    console.log('\n─'.repeat(40));
    console.log('✅ Seeding complete!\n');
}

main()
    .catch((e) => {
        console.error('Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
