#!/usr/bin/env node
import fs from 'node:fs';
import { figure } from './workflow-figure.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = 'https://standard.generalbots.org';
const productDocs = 'https://github.com/generalbots/generalbots/blob/main/botbook/src/07-user-interface/apps';
const brand = 'General Bots Standard';
const cases = [
    {
        id: 'knowledge-assistant',
        photo: 'knowledge',
        photoAlt: 'Two colleagues consulting a digital handbook together',
        team: 'IT and knowledge management',
        label: 'Internal AI knowledge assistant',
        title: 'Answer questions from your organization’s documents.',
        query: 'Internal AI Knowledge Assistant',
        lead: 'Give employees a conversational way to find policies, onboarding steps and product details. Use a knowledge base to ground answers in the material your team maintains.',
        apps: [
            ['Drive', '/drive/'],
            ['AI Search', '/features/ai-search/'],
            ['Chat', '/chat/'],
        ],
        steps: [
            ['Prepare the reference material', 'Start with one collection, such as HR policies or the service handbook. Review file versions and access permissions, then organize the reference documents in <a href="/drive/">Drive</a>.'],
            ['Index it for retrieval', 'Configure a knowledge base and add the reference material. <a href="/features/ai-search/">AI Search</a> retrieves passages from indexed documents so the assistant can use them as context.'],
            ['Verify answers in Chat', 'Ask a test question in <a href="/chat/">Chat</a>, open the cited material and check the answer against the current policy. Include questions whose answers are absent or ambiguous before inviting employees.'],
        ],
        example: ['Employee onboarding', 'An employee asks which expenses need prior approval. The assistant looks for the relevant policy, summarizes the rule and points to the source. HR can review the passage directly and decide how to handle exceptions.'],
        setup: 'A configured model, a knowledge base with the right document collection, and appropriate permissions. Decide which teams can access each collection and whether to use a local or hosted model.',
        guide: ['Read the Chat guide', `${productDocs}/chat.md`],
    },
    {
        id: 'sales-pipeline',
        photo: 'sales',
        photoAlt: 'Two colleagues reviewing a sales proposal on a shared laptop',
        team: 'Sales and finance',
        label: 'Sales pipeline and invoicing',
        title: 'Manage deals, follow-ups and invoices in one workspace.',
        query: 'Self-Hosted CRM, Quotes and Invoicing',
        lead: 'Give sales and finance a shared place to follow the customer from an open opportunity through the quote, invoice and recorded payment.',
        apps: [
            ['CRM', '/crm/'],
            ['Calendar', '/calendar/'],
            ['Billing', '/billing/'],
        ],
        steps: [
            ['Review the customer and opportunity', 'Use <a href="/crm/">CRM</a> to review the account, primary contact, opportunity stage and deal value. Update the stage as the customer moves through your sales process.'],
            ['Give the follow-up a date', 'Add the next call or review in <a href="/calendar/">Calendar</a>. Plan the discussion around the open questions and keep the sales team working from the same opportunity.'],
            ['Prepare the quote or invoice', 'Use <a href="/billing/">Billing</a> to prepare a quote or invoice. Review the customer, items and totals before sending, then record the payment when it arrives. Maintain prices and items in <a href="/products/">Products</a>.'],
        ],
        example: ['From proposal to payment', 'A services team is waiting for a customer to approve a revised proposal. The account owner checks the deal stage, schedules a follow-up and uses Billing to prepare the invoice once the scope and price are agreed.'],
        setup: 'A workspace with CRM and Billing enabled, a product or service catalog, and access for the sales and finance roles that own each step. Confirm the invoice and payment process your team will use.',
        guide: ['Read the CRM guide', `${productDocs}/crm.md`],
    },
    {
        id: 'workflow-automation',
        photo: 'operations',
        photoAlt: 'Two colleagues reviewing a scheduled run in an operations room',
        team: 'Operations and delivery',
        label: 'Scheduled AI workflows',
        title: 'Turn a recurring review into a scheduled AI workflow.',
        query: 'Scheduled AI Workflow Automation',
        lead: 'Give an agent a recurring goal, a schedule and the tools it needs. Inspect its runs and use the results to decide what your team should do next.',
        apps: [
            ['Sheets', '/sheet/'],
            ['Automations', '/automations/'],
            ['Tasks', '/tasks/'],
        ],
        steps: [
            ['Choose one repeatable task', 'Define the input, expected result and review time. For a weekly review, start with the figures your team maintains in <a href="/sheet/">Sheets</a> and list the exceptions you want surfaced.'],
            ['Configure the agent and schedule', 'Give the agent the required model and tools, then set its goal and schedule in <a href="/automations/">Automations</a>. Run a trial and inspect the result before relying on a recurring schedule.'],
            ['Review exceptions and plan follow-up work', 'Compare the output with the source figures. If a follow-up needs an agent, describe it in <a href="/tasks/">Tasks</a> and review the proposed plan before execution.'],
        ],
        example: ['Weekly delivery review', 'An operations lead wants to review overdue items each Monday. A scheduled agent prepares a summary using the configured data tools. The lead checks each exception against the sheet and decides which items need follow-up.'],
        setup: 'Automations and Tasks require Preview mode. Configure model access and give the agent the specific data tools it needs. Verify access and results with a small trial run.',
        guide: ['Read the Automations guide', `${productDocs}/automations.md`],
    },
    {
        id: 'whatsapp-business-assistant',
        photo: 'whatsapp',
        photoAlt: 'Two women checking a customer conversation on a phone while on the move',
        team: 'Customer service',
        label: 'WhatsApp Business assistant',
        title: 'Answer customers on WhatsApp while your team is on the move.',
        query: 'AI Assistant for WhatsApp Business',
        lead: 'Connect a WhatsApp Business number to General Bots to answer incoming text questions. Give the assistant approved information and a clear way to flag requests for your team.',
        apps: [
            ['WhatsApp Business', '/integrations/channels/whatsapp/'],
            ['AI Search', '/features/ai-search/'],
            ['Tickets', '/tickets/'],
        ],
        steps: [
            ['Connect the business number', 'Pair your bot with a <a href="/integrations/channels/whatsapp/">WhatsApp Business</a> number. Try an inbound message and confirm it reaches the intended bot before sharing the number with customers.'],
            ['Give the bot approved answers', 'Add current opening hours, collection instructions or product details to a knowledge base. Use <a href="/features/ai-search/">AI Search</a> to retrieve the material the bot can use when replying.'],
            ['Decide what a person handles', 'Define when a conversation needs a teammate. An agent can use a configured tool to open a record, or staff can record the follow-up in <a href="/tickets/">Tickets</a>.'],
        ],
        example: ['Help a customer while you’re away', 'A customer asks where to collect an order. The configured assistant sends the standard collection instructions in the WhatsApp conversation. A request to change the order goes to the team to review.'],
        setup: 'The WhatsApp channel is in beta and requires a Meta WhatsApp Business account. This workflow uses inbound messages and text replies. Tickets is a Preview app.',
        guide: ['Read the WhatsApp channel guide', 'https://github.com/generalbots/generalbots/blob/main/botbook/src/06-channels/whatsapp-channel.md'],
    },
    {
        id: 'daily-reflection',
        photo: 'reflection',
        photoAlt: 'Two women reflecting together with an e-ink reader',
        team: 'Personal practice',
        label: 'Mindful daily reflection',
        title: 'Make space for a few minutes of reflection.',
        query: 'AI Prompts for Mindful Daily Reflection',
        lead: 'Use Chat for a short reflection prompt and Paper for the notes you choose to keep. Start at the end of your workday or at another time that works for you.',
        apps: [
            ['Chat', '/chat/'],
            ['Paper', '/paper/'],
            ['Calendar', '/calendar/'],
        ],
        steps: [
            ['Pick a question', 'Ask <a href="/chat/">Chat</a> for a prompt, such as “What deserves my attention tomorrow?” or “Which part of today do I want to remember?” Pass over any question that does not suit the moment.'],
            ['Save what you want to revisit', 'Write a few lines in <a href="/paper/">Paper</a>. Keep the notes you want to revisit and decide what you are comfortable sharing with a model.'],
            ['Choose a time for the next check-in', 'Block a few minutes in <a href="/calendar/">Calendar</a> if you want a regular practice. Revisit the previous note or begin with a fresh prompt.'],
        ],
        example: ['A quiet end to the workday', 'Two partners make a few minutes for reflection after a busy day. They choose a prompt together, write separately, and share only the parts they want to discuss.'],
        setup: 'Access to Chat and a configured model. A local model is an option if you want to keep the prompts on infrastructure you control.',
        guide: ['Read the Paper guide', `${productDocs}/paper.md`],
    },
];

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const casePath = entry => `/use-cases/${entry.id}/`;
const caseKey = (entry, field) => `standard.case_${entry.id.replaceAll('-', '_')}_${field}`;
const stepList = entry => entry.apps.map(([name]) => `<li><b>${name}</b></li>`).join('');
const sharedCta = `<a class="st-button st-button-primary" href="/contact/#demo"><span data-i18n="standard.book">Request a demo</span> <span aria-hidden="true">→</span></a>`;

function photo(entry, loading = 'lazy') {
    const sizes = loading === 'lazy'
        ? '(max-width: 680px) 90vw, (max-width: 1200px) 40vw, 448px'
        : '(max-width: 900px) 95vw, (max-width: 1200px) 45vw, 530px';
    return `<img class="st-case-photo" src="/img/standard/${entry.photo}.webp"
               srcset="/img/standard/thumbs/${entry.photo}.webp 448w, /img/standard/${entry.photo}.webp 1536w"
               sizes="${sizes}" width="1536" height="1024" loading="${loading}" decoding="async"
               alt="${escape(entry.photoAlt)}" data-i18n-attr="alt:${caseKey(entry, 'alt')}">`;
}

function page({ title, description, url, content, breadcrumbs, key, sharePhoto = 'workspace' }) {
    const structured = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map(([name, route], index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name,
            item: site + route,
        })),
    };
    return `<!DOCTYPE html>
<html lang="en" data-theme="system">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title data-i18n="${key}_meta">${escape(title)} | ${brand}</title>
  <meta name="description" data-i18n="${key}_description" content="${escape(description)}">
  <link rel="canonical" href="${site + url}">
  <meta property="og:type" content="website">
  <meta property="og:title" data-i18n="${key}_meta" content="${escape(title)} | ${brand}">
  <meta property="og:description" data-i18n="${key}_description" content="${escape(description)}">
  <meta property="og:url" content="${site + url}">
  <meta property="og:image" content="${site}/img/standard/${sharePhoto}.webp">
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/css/site.min.css?v=11">
  <link rel="stylesheet" href="/css/design-system.css?v=11">
  <link rel="stylesheet" href="/css/standard.css">
  <link rel="stylesheet" href="/css/workflow-figure.css">
  <script src="/js/standard-theme.js"></script>
  <script type="application/ld+json">${JSON.stringify(structured)}</script>
</head>
<body class="standard-page">
  <a class="st-skip" href="#main-content" data-i18n="common.skip_to_content">Skip to content</a>
  <div class="st-header" hx-get="/partials/header.html" hx-swap="innerHTML" hx-trigger="load">
    <nav class="st-header-fallback st-container" aria-label="Menu">
      <a href="/">General Bots Standard</a>
      <a href="/use-cases/">Use cases</a>
      <a href="/apps/">Apps</a>
    </nav>
  </div>
  <main id="main-content">
${content}
  </main>
  <div hx-get="/partials/footer.html" hx-swap="innerHTML" hx-trigger="load"></div>
  <script defer src="/lite/vendor/htmx.min.js"></script>
  <script defer src="/js/site.min.js?v=11"></script>
</body>
</html>
`;
}

function breadcrumb(items) {
    return `<nav class="st-breadcrumb" aria-label="Breadcrumb" data-i18n-attr="aria-label:standard.case_breadcrumb">
          ${items.map(([name, url, key]) => url
        ? `<a href="${url}"${key ? ` data-i18n="${key}"` : ''}>${name}</a><span aria-hidden="true">/</span>`
        : `<span aria-current="page"${key ? ` data-i18n="${key}"` : ''}>${name}</span>`).join('\n          ')}
        </nav>`;
}

const commonBreadcrumbs = [[brand, '/'], ['Use cases', '/use-cases/', 'standard.nav_workflows']];
const hubDescription = 'Explore practical General Bots workflows for internal knowledge, sales, scheduled automation, WhatsApp Business and daily reflection. See the apps and setup each workflow needs.';
const hubContent = `    <section class="st-case-top" aria-labelledby="case-title">
      <div class="st-container">
        ${breadcrumb([[brand, '/'], ['Use cases', null, 'standard.nav_workflows']])}
        <h1 id="case-title" data-i18n="standard.case_hub_title">General Bots use cases</h1>
        <p data-i18n="standard.case_hub_description">${hubDescription}</p>
      </div>
    </section>
    <section class="st-section st-container st-case-list" aria-label="Use cases by team" data-i18n-attr="aria-label:standard.case_by_team">
${cases.map(entry => `      <article class="st-case-card">
        <div>
          <p class="st-kicker" data-i18n="${caseKey(entry, 'team')}">${entry.team}</p>
          <h2><a href="${casePath(entry)}" data-i18n="${caseKey(entry, 'label')}">${entry.label}</a></h2>
          <p data-i18n="${caseKey(entry, 'description')}">${entry.lead}</p>
          <a class="st-link" href="${casePath(entry)}"><span data-i18n="standard.case_see">See the workflow</span> <span aria-hidden="true">→</span></a>
        </div>
        <div class="st-case-card-visual">
          ${photo(entry)}
          <ol class="st-case-flow" aria-label="Apps used" data-i18n-attr="aria-label:standard.case_apps">${stepList(entry)}</ol>
        </div>
      </article>`).join('\n')}
    </section>
    <section class="st-case-related" aria-label="More about Standard" data-i18n-attr="aria-label:standard.case_more">
      <div class="st-container">
        ${sharedCta}
        <a class="st-link" href="/apps/"><span data-i18n="standard.all_apps">Browse the app directory</span> <span aria-hidden="true">→</span></a>
        <a class="st-link" href="/hosting/"><span data-i18n="standard.partner_cta">Explore hosting options</span> <span aria-hidden="true">→</span></a>
      </div>
    </section>`;

function caseContent(entry) {
    return `    <section class="st-case-top" aria-labelledby="case-title">
      <div class="st-container">
        ${breadcrumb([...commonBreadcrumbs, [entry.label, null, caseKey(entry, 'label')]])}
        <div class="st-case-hero-grid">
          <div>
            <p class="st-kicker" data-i18n="${caseKey(entry, 'team')}">${entry.team}</p>
            <h1 id="case-title" data-i18n="${caseKey(entry, 'title')}">${entry.title}</h1>
            <p data-i18n="${caseKey(entry, 'description')}">${entry.lead}</p>
            <div class="st-actions">
              ${sharedCta}
              <a class="st-button st-button-outline" href="#workflow"><span data-i18n="standard.case_steps">See the steps</span> <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          ${photo(entry, 'eager')}
        </div>
      </div>
    </section>
    <section class="st-section st-container st-case-content" id="workflow" aria-labelledby="workflow-title">
      <div>
        <h2 id="workflow-title" data-i18n="standard.case_how">How the workflow works</h2>
        ${figure(entry.id)}
        <ol class="st-case-steps">
${entry.steps.map(([heading, body], index) => `          <li>
            <h3 data-i18n="${caseKey(entry, `step_${index}_heading`)}">${heading}</h3>
            <p data-i18n-html="${caseKey(entry, `step_${index}_body`)}">${body}</p>
          </li>`).join('\n')}
        </ol>
        <h2 data-i18n="${caseKey(entry, 'example_heading')}">${entry.example[0]}</h2>
        <p data-i18n="${caseKey(entry, 'example_body')}">${entry.example[1]}</p>
      </div>
      <aside class="st-case-aside">
        <h2 data-i18n="standard.case_requirements">What you’ll need</h2>
        <p data-i18n="${caseKey(entry, 'setup')}">${entry.setup}</p>
        <nav aria-label="Apps and documentation" data-i18n-attr="aria-label:standard.case_apps_docs">
${entry.apps.map(([name, href]) => `          <a class="st-link" href="${href}">${name} <span aria-hidden="true">→</span></a>`).join('\n')}
          <a class="st-link" href="${entry.guide[1]}"><span data-i18n="${caseKey(entry, 'guide')}">${entry.guide[0]}</span> <span class="st-diag" aria-hidden="true">→</span></a>
        </nav>
      </aside>
    </section>
    <section class="st-case-related" aria-label="Other use cases" data-i18n-attr="aria-label:standard.case_other">
      <div class="st-container">
        ${cases.filter(other => other !== entry).map(other => `<a class="st-link" href="${casePath(other)}"><span data-i18n="${caseKey(other, 'label')}">${other.label}</span> <span aria-hidden="true">→</span></a>`).join('\n        ')}
        <a class="st-link" href="/apps/"><span data-i18n="standard.all_apps">Browse the app directory</span> <span aria-hidden="true">→</span></a>
      </div>
    </section>`;
}

function writePage(url, html) {
    const directory = path.join(root, url);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'index.html'), html);
}

writePage('/use-cases/', page({
    title: 'AI Use Cases for Business Teams',
    description: hubDescription,
    url: '/use-cases/',
    key: 'standard.case_hub',
    content: hubContent,
    breadcrumbs: commonBreadcrumbs,
}));

for (const entry of cases) {
    writePage(casePath(entry), page({
        title: entry.query,
        description: entry.lead,
        url: casePath(entry),
        key: caseKey(entry, '').slice(0, -1),
        content: caseContent(entry),
        sharePhoto: entry.photo,
        breadcrumbs: [...commonBreadcrumbs, [entry.label, casePath(entry)]],
    }));
}
