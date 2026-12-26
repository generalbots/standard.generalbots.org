#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [product, features, book] = process.argv.slice(2);

if (!product || !features) {
    throw new Error('Usage: node scripts/refresh-app-catalog.mjs <generalbots checkout> <features-website checkout> [botbook checkout]');
}

const readProduct = file => fs.readFileSync(path.join(product, file), 'utf8');
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: product, encoding: 'utf8' }).trim();
const workingChanges = execFileSync('git', [
    'status', '--porcelain', '--', 'botserver/src/apps/registry', 'botserver/.product',
    'botbook/src/07-user-interface/apps', 'botbook/src/08-rest-api-tools/generated/api-vault.md', 'botui/ui/suite',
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
const source = `https://github.com/generalbots/generalbots/blob/${commit}/`;
// Older product revisions bundled BotBook. New releases pin the manual independently.
const docsRoot = book || path.join(product, 'botbook');
const docs = 'src/07-user-interface/apps';
const vaultGuide = 'src/08-rest-api-tools/generated/api-vault.md';
let bookSource = source + 'botbook/';
if (book) {
    const changes = execFileSync('git', ['status', '--porcelain', '--', docs, vaultGuide],
        { cwd: book, encoding: 'utf8' });
    if (changes.trim()) throw new Error('BotBook must match the cited commit.');
    const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: book, encoding: 'utf8' }).trim();
    bookSource = `https://github.com/generalbots/botbook/blob/${revision}/`;
}
for (const file of [vaultGuide, ...['integrations', 'minutes', 'templates'].map(id => `${docs}/${id}.md`)]) {
    if (!fs.existsSync(path.join(docsRoot, file))) {
        throw new Error(`Missing ${file}. Pass a complete BotBook checkout as the third argument.`);
    }
}
// The Features pages for these IDs still describe the former launcher entries.
const useProductGuide = new Set(['events', 'clock', 'vision', 'plan']);
const redirects = {
    banking: bookSource + docs + '/integrations.md',
    minutes: bookSource + docs + '/minutes.md',
    templates: bookSource + docs + '/templates.md',
    // Existing bookmarks to the retired tools keep their historical reference.
    compliance: 'https://features.generalbots.org/apps/compliance.html',
    concierge: 'https://features.generalbots.org/apps/concierge.html',
};
const registry = 'botserver/src/apps/registry';
const files = fs.readdirSync(path.join(product, registry)).filter(file => /^entries.*\.rs$/.test(file)).sort();
const apps = [];
const ids = new Set();

for (const file of files) {
    const relativePath = `${registry}/${file}`;
    const rust = readProduct(relativePath);
    const entries = [...rust.matchAll(/\b(app(?:_\w+)?)\(\s*(AppSpec\s*\{[\s\S]*?\n\s*\})/g)];
    if (entries.length !== (rust.match(/\bAppSpec\s*\{/g) || []).length) {
        throw new Error(`Unrecognized app definition in ${relativePath}`);
    }

    for (const match of entries) {
        const [, visibility, entry] = match;
        if (!['app', 'app_always', 'app_internal', 'app_admin'].includes(visibility)) {
            throw new Error(`Review launcher visibility: ${visibility}`);
        }
        const field = name => {
            const value = entry.match(new RegExp(`^\\s*${name}: ("(?:[^"\\\\]|\\\\.)*"),`, 'm'))?.[1];
            if (!value) throw new Error(`Missing ${name} in ${relativePath} near offset ${match.index}`);
            return JSON.parse(value);
        };

        const launcherId = field('id');
        // Keep the established Standard URL, guide keys and feature comparison for XRM.
        const id = launcherId === 'xrm' ? 'crm' : launcherId;
        if (ids.has(id)) throw new Error(`Duplicate registry app: ${id}`);
        ids.add(id);
        if (hidden.has(launcherId) || visibility === 'app_internal') continue;

        const title = field('title');
        const category = field('category');
        const description = field('description');
        const keywords = field('keywords');
        const suite = `botui/ui${field('url')}`;
        const guide = id === 'vault' ? vaultGuide : `${docs}/${id}.md`;
        const line = rust.slice(0, match.index).split('\n').length;
        const fallback = fs.existsSync(path.join(product, suite)) ? suite : `${relativePath}#L${line}`;
        const reference = fs.existsSync(path.join(docsRoot, guide)) ? bookSource + guide : source + fallback;
        apps.push({
            id, title, category, description, keywords,
            ...(id !== launcherId && { launcherId }),
            preview: visibility !== 'app_always',
            comparison: featurePages.has(id) && !useProductGuide.has(id) ? `https://features.generalbots.org/apps/${id}.html` : null,
            reference,
        });
    }
}

const pages = JSON.parse(fs.readFileSync(path.join(root, 'data/app-pages.json'), 'utf8'));
const missing = pages.apps.filter(app => !redirects[app.id] && !apps.some(entry => entry.id === app.id));
for (const id of Object.keys(redirects)) {
    if (apps.some(entry => entry.id === id)) throw new Error(`Retire the legacy redirect for ${id}`);
}
if (!apps.length || missing.length) throw new Error(`Registry no longer covers: ${missing.map(app => app.id).join(', ')}`);

apps.sort((first, second) => first.title.localeCompare(second.title, 'en'));
fs.writeFileSync(path.join(root, 'data/app-catalog.json'), JSON.stringify({ product_commit: commit, features_commit: featureCommit, redirects, apps }, null, 2) + '\n');
console.log(`Read ${apps.length} published apps from ${commit}`);
