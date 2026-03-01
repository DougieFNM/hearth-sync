/**
 * HearthSync Image Pipeline
 * Ported from OldWebScraperProject/ImageHelper.mjs → TypeScript
 *
 * Downloads product images, handles deduplication, and stores to disk
 * (with future Supabase Storage support).
 */

import * as crypto from 'crypto';
import * as path from 'path';
import * as fs from 'fs/promises';
import { createWriteStream, createReadStream } from 'fs';
import axios from 'axios';
import { createDir, fileExists, sleepSeconds } from './helpers';

const VALID_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'];

export class ImagePipeline {
    /**
     * Download all images for a product and return local paths
     */
    static async downloadProductImages(
        brandDir: string,
        productSlug: string,
        imageUrls: string[]
    ): Promise<{ localPaths: string[]; errors: string[] }> {
        const localPaths: string[] = [];
        const errors: string[] = [];

        if (!imageUrls || imageUrls.length === 0) return { localPaths, errors };

        const productDir = path.join(brandDir, productSlug);
        await createDir(productDir);

        let index = 0;
        for (const url of imageUrls) {
            if (!url || url === '' || !url.startsWith('http')) {
                continue;
            }

            try {
                const cleanUrl = url.split(',')[0].trim();
                const ext = ImagePipeline.getExtension(cleanUrl);
                const fileName = `${productSlug}_${index}.${ext}`;
                const filePath = path.join(productDir, fileName);

                // Skip if already downloaded
                if (await fileExists(filePath)) {
                    localPaths.push(filePath);
                    index++;
                    continue;
                }

                await ImagePipeline.downloadImage(cleanUrl, filePath);
                localPaths.push(filePath);
                await sleepSeconds(1); // Rate limit
                index++;
            } catch (error) {
                const msg = `Failed to download ${url}: ${error instanceof Error ? error.message : error}`;
                errors.push(msg);
                console.error(`   ⚠️ ${msg}`);
            }
        }

        return { localPaths, errors };
    }

    /**
     * Download a single image to disk
     */
    static async downloadImage(url: string, filePath: string): Promise<void> {
        const writer = createWriteStream(filePath);

        const response = await axios({
            url,
            method: 'GET',
            responseType: 'stream',
            timeout: 30000,
            headers: {
                'User-Agent':
                    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            },
        });

        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', resolve);
            writer.on('error', reject);
        });
    }

    /**
     * Calculate SHA-256 hash of a file for deduplication
     */
    static async getFileHash(filePath: string): Promise<string> {
        return new Promise((resolve, reject) => {
            const hash = crypto.createHash('sha256');
            const stream = createReadStream(filePath);
            stream.on('data', (data) => hash.update(data));
            stream.on('end', () => resolve(hash.digest('hex')));
            stream.on('error', reject);
        });
    }

    /**
     * Get file extension from URL
     */
    static getExtension(url: string): string {
        const cleanUrl = url.split('?')[0];
        const originalName = cleanUrl.split('/').pop() || '';
        const ext = originalName.split('.').pop()?.toLowerCase() || '';

        if (VALID_EXTENSIONS.includes(ext)) return ext;

        // Check for extension markers in URL
        if (url.includes('.png')) return 'png';
        if (url.includes('.jpeg')) return 'jpeg';
        if (url.includes('.webp')) return 'webp';

        return 'jpg'; // Default
    }

    /**
     * Sanitize a string for use as a filename
     */
    static sanitizeSlug(slug: string): string {
        return slug
            .replace(/[™®]/g, '')
            .replace(/[/\\]/g, '_')
            .replace(/['"]/g, '-')
            .replace(/[()[\]]/g, '')
            .replace(/\s+/g, '')
            .substring(0, 100); // Cap length
    }
}
