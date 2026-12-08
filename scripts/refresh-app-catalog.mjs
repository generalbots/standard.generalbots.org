#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [product, features] = process.argv.slice(2);

if (!product || !features) {
    throw new Error('Usage: node scripts/refresh-app-catalog.mjs <generalbots checkout> <features-website checkout>');
}

const readProduct = file => fs.readFileSync(path.join(product, file), 'utf8');
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: product, encoding: 'utf8' }).trim();
const workingChanges = execFileSync('git', [
    'status', '--porcelain', '--', 'botserver/src/apps/registry', 'botserver/.product',
    'botbook/src/07-user-interface/apps', 'botui/ui/suite',
], { cwd: product, encoding: 'utf8' });
if (workingChanges.trim()) {
    throw new Error('The product registry, documentation and suite sources must match the cited commit.');
}

const featureCommit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: features, encoding: 'utf8' }).trim();
const featureChanges = execFileSync('git', [
    'status', '--porcelain', '--', 'data/catalog.json', 'site/apps',
], { cwd: features, encoding: 'utf8' });
if (featureChanges.trim()) {
    throw new Error('The features catalog and pages must match the cited commit.');
}
const featureEntries = JSON.parse(fs.readFileSync(path.join(features, 'data/catalog.json'), 'utf8')).apps;
const featurePages = new Set(featureEntries
    .filter(entry => fs.existsSync(path.join(features, 'site/apps', entry.id + '.html')))
    .map(entry => entry.id));

const profile = readProduct('botserver/.product');
const profileApps = key => new Set((profile.match(new RegExp(`^${key}=(.*)$`, 'm'))?.[1] || '').split(','));
const hidden = profileApps('hidden_apps');
const always = profileApps('apps');
const source = `https://github.com/generalbots/generalbots/blob/${commit}/`;
const docs = 'botbook/src/07-user-interface/apps';
const registry = 'botserver/src/apps/registry';
const files = fs.readdirSync(path.join(product, registry)).filter(file => /^entries.*\.rs$/.test(file)).sort();
const apps = [];
const ids = new Set();

for (const file of files) {
    const relativePath = `${registry}/${file}`;
    const rust = readProduct(relativePath);
    const entries = [...rust.matchAll(/\b(AppSpec\s*\{[\s\S]*?\n\s*\})/g)];

    for (const match of entries) {
        const entry = match[1];
        const field = name => {
            const value = entry.match(new RegExp(`^\\s*${name}: ("(?:[^"\\\\]|\\\\.)*"),`, 'm'))?.[1];
            if (!value) throw new Error(`Missing ${name} in ${relativePath} near offset ${match.index}`);
            return JSON.parse(value);
        };

        const id = field('id');
        if (ids.has(id)) throw new Error(`Duplicate registry app: ${id}`);
        ids.add(id);
        if (hidden.has(id)) continue;

        const title = field('title');
        const category = field('category');
        const description = field('description');
        const keywords = field('keywords');
        const suite = `botui/ui${field('url')}`;
        const guide = `${docs}/${id}.md`;
        const line = rust.slice(0, match.index).split('\n').length;
        const reference = [guide, suite].find(candidate => fs.existsSync(path.join(product, candidate)));
        apps.push({
            id, title, category, description, keywords,
            preview: !always.has(id) && id !== 'about' && id !== 'settings',
            comparison: featurePages.has(id) ? `https://generalbots.github.io/features-website/apps/${id}.html` : null,
            reference: source + (reference || `${relativePath}#L${line}`),
        });
    }
}

const pages = JSON.parse(fs.readFileSync(path.join(root, 'data/app-pages.json'), 'utf8'));
const missing = pages.apps.filter(app => !apps.some(entry => entry.id === app.id));
if (!apps.length || missing.length) throw new Error(`Registry no longer covers: ${missing.map(app => app.id).join(', ')}`);

apps.sort((first, second) => first.title.localeCompare(second.title, 'en'));
fs.writeFileSync(path.join(root, 'data/app-catalog.json'), JSON.stringify({ product_commit: commit, features_commit: featureCommit, apps }, null, 2) + '\n');
console.log(`Read ${apps.length} published apps from ${commit}`);
