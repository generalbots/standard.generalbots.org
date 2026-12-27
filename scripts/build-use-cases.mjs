#!/usr/bin/env node
import fs from 'node:fs';
import { figure } from './workflow-figure.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = 'https://standard.generalbots.org';
const productDocs = 'https://docs.generalbots.org/standard/en';
const brand = 'General Bots Standard';
const cases = [
    {
        id: 'knowledge-assistant',
        photo: 'knowledge',
        photoAlt: 'Two colleagues reviewing documents on a shared touchscreen',
        team: 'IT and knowledge management',
        label: 'Internal AI knowledge assistant',
        title: 'Answer questions from your organization’s documents.',
        query: 'Internal AI Knowledge Assistant',
        lead: 'Give employees a conversational way to find policies, onboarding steps and product details. Use a knowledge base to ground answers in the material your team maintains.',
        apps: [
            ['Drive', '/drive/'],
            ['AI Search', '/features/ai-search/', 'feature.ai-search'],
            ['Chat', '/chat/'],
        ],
        steps: [
            ['Prepare the reference material', 'Start with one collection, such as HR policies or the service handbook. Review file versions and access permissions, then organize the reference documents in <a href="/drive/">Drive</a>.'],
            ['Index it for retrieval', 'Configure a knowledge base and add the reference material. <a href="/features/ai-search/">AI Search</a> retrieves passages from indexed documents so the assistant can use them as context.'],
            ['Verify answers in Chat', 'Ask a test question in <a href="/chat/">Chat</a>, open the cited material and check the answer against the current policy. Include questions whose answers are absent or ambiguous before inviting employees.'],
        ],
        example: ['Employee onboarding', 'An employee asks which expenses need prior approval. The assistant looks for the relevant policy, summarizes the rule and points to the source. HR can review the passage directly and decide how to handle exceptions.'],
        setup: 'A configured model, a knowledge base with the right document collection, and appropriate permissions. Decide which teams can access each collection and whether to use a local or hosted model.',
        guide: ['Read the Chat guide', `${productDocs}/02-talk/chat.html`],
    },
    {
        id: 'sales-pipeline',
        photo: 'sales',
        photoAlt: 'Two colleagues comparing sales figures on a laptop',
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
        setup: 'Give sales and finance access to CRM and Billing, and set up a product or service catalog. If your launcher lists XRM, open it to find the sales pipeline.',
        guide: ['Read the CRM guide', `${productDocs}/06-business/people-crm.html`],
    },
    {
        id: 'workflow-automation',
        photo: 'operations',
        photoAlt: 'Two colleagues checking timelines on an operations dashboard',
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
        setup: 'Enable Preview for Automations. Give the agent access to a model and the tools it needs to read the data. Test a small sample and check the result in the run dashboard.',
        guide: ['Read the Automations guide', `${productDocs}/09-automate/automations.html`],
    },
    {
        id: 'whatsapp-business-assistant',
        photo: 'whatsapp',
        photoAlt: 'Two women reading a message on a phone at an outdoor market',
        team: 'Customer service',
        label: 'WhatsApp Business assistant',
        title: 'Answer customers on WhatsApp while your team is on the move.',
        query: 'AI Assistant for WhatsApp Business',
        lead: 'Connect a WhatsApp Business number to General Bots to answer incoming text questions. Give the assistant approved information and a clear way to flag requests for your team.',
        apps: [
            ['WhatsApp Business', '/integrations/channels/whatsapp/'],
            ['AI Search', '/features/ai-search/', 'feature.ai-search'],
            ['Tickets', '/tickets/'],
        ],
        steps: [
            ['Connect the business number', 'Pair your bot with a <a href="/integrations/channels/whatsapp/">WhatsApp Business</a> number. Try an inbound message and confirm it reaches the intended bot before sharing the number with customers.'],
            ['Give the bot approved answers', 'Add current opening hours, collection instructions or product details to a knowledge base. Use <a href="/features/ai-search/">AI Search</a> to retrieve the material the bot can use when replying.'],
            ['Decide what a person handles', 'Define when a conversation needs a teammate. An agent can use a configured tool to open a record, or staff can record the follow-up in <a href="/tickets/">Tickets</a>.'],
        ],
        example: ['Order pickup on WhatsApp', 'A customer asks where to collect an order. The configured assistant sends the standard collection instructions in the WhatsApp conversation. A request to change the order goes to the team to review.'],
        setup: 'The WhatsApp channel is in beta and requires a Meta WhatsApp Business account. This workflow uses inbound messages and text replies. Tickets is a Preview app.',
        guide: ['Read the WhatsApp channel guide', `${productDocs}/10-channels/whatsapp.html`],
    },
    {
        id: 'daily-reflection',
        photo: 'reflection',
        photoAlt: 'Two women looking over notes on a tablet at home',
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
        guide: ['Read the Paper guide', `${productDocs}/03-write/paper.html`],
    },
];


const extras = {
    'knowledge-assistant': {
        status: 'Supported pattern — Drive, AI Search (Beta template) and Chat; verify indexing and citations.',
        security: "Only index documents the intended team may read. Review source passages and permissions before answering policy questions; AI Search does not replace an owner's decision.",
        limits: 'If an answer misses a new policy, confirm the document is indexed and the correct collection is attached; re-test with questions created before and after the update.',
        faq: [
            ['Which apps does the knowledge assistant need?', 'Drive for reference documents, AI Search for retrieval and Chat as the conversation surface.'],
            ['Does it answer from any document?', 'Only from collections configured for the bot; check indexing and permissions before inviting users.'],
            ['How do I test the assistant?', 'Ask questions with answers in the documents, open the cited passage and test a question with no clear answer.'],
            ['Is AI Search final?', 'The AI Search template is Beta; verify retrieval and answers against current documents before relying on them.'],
            ['Can it replace policy owners?', 'No. It helps find and summarize material; people remain responsible for policy interpretation and exceptions.'],
        ],
    },
    'sales-pipeline': {
        status: 'Supported pattern — CRM, Calendar, Billing and Products; verify permissions and invoice totals.',
        security: 'Give sales and finance only the CRM, Billing and Products access they need. Verify customer, line items and totals before sending a quote or invoice.',
        limits: 'If the invoice shows unexpected totals, check product catalog prices and line items. Preview and verify actions before sending anything to a customer.',
        faq: [
            ['Which apps make up this workflow?', 'CRM for accounts and opportunities, Calendar for follow-up, Billing for quotes and invoices, and Products for the catalog.'],
            ['Can I send an invoice from a summary?', 'No. Review customer, line items, quantities and totals in Billing before sending; automated output is a draft.'],
            ['Where do I record a payment?', 'In Billing after the customer pays, and keep the opportunity stage in CRM current.'],
            ['Who should have access?', 'Give sales and finance the narrowest roles they need for their part of the workflow.'],
            ['What should I check before a quote?', 'Confirm scope, prices, product availability and who approves the final quote or invoice.'],
        ],
    },
    'workflow-automation': {
        status: 'Preview pattern — Automations is Preview; review run history and exceptions before relying on schedules.',
        security: 'Agents can read and act on connected data. Limit tools and data scope, test the schedule on sample data, and keep a human review step for exceptions.',
        limits: 'Automations is Preview. Check the run dashboard for failures, confirm access tokens and tools still work, and do not assume a scheduled run completed until you inspect it.',
        faq: [
            ['Is Automations stable?', 'Automations is marked Preview; test a small schedule and inspect runs before relying on it for critical work.'],
            ['What tools does the agent need?', 'Only the data sources and actions required for the weekly review; remove unneeded skills and secrets.'],
            ['How do I inspect a run?', 'Open the Automations run dashboard, compare output with source figures and note failures or exceptions.'],
            ['Can it act without review?', 'Keep a human review for decisions and follow-up; inspect proposed plans before execution.'],
            ['What happens if the schedule fails?', 'Check the run history, data access and model availability, then rerun the trial with sample data before rescheduling.'],
        ],
    },
    'whatsapp-business-assistant': {
        status: 'Beta pattern — WhatsApp Cloud API and AI Search template are Beta; Tickets is Preview. Test with internal accounts first.',
        security: 'Protect WhatsApp tokens and customer conversations, collect only necessary data, and hand sensitive requests to a person. Do not promise pickup or refunds without checking the order.',
        limits: 'WhatsApp Cloud API replies are text-only outbound in the current channel guide; templates and media replies are not available yet. Test webhook verification and phone-number binding first.',
        faq: [
            ['Is WhatsApp integration stable?', 'The WhatsApp Cloud API channel is Beta; test the webhook, phone number binding and replies with internal accounts first.'],
            ['Can the bot send images or templates?', 'Outbound replies are text only in the current WhatsApp guide; start conversations from the customer side or WhatsApp Manager for templates.'],
            ['What is Tickets used for?', 'Tickets is a Preview app for recording and assigning follow-up requests after the assistant identifies them.'],
            ['How do I hand a customer to a person?', 'Use TRANSFER TO HUMAN in the bot logic and manage the queue through Handoff and Attendant.'],
            ['What should I avoid promising?', 'Do not promise pickup times, refunds or stock until the configured tool or a teammate confirms the order.'],
        ],
    },
    'daily-reflection': {
        status: 'Optional personal workflow — not an enterprise connector; uses Chat, Paper and Calendar.',
        security: 'Reflection notes can be personal. Use a workspace and model whose data handling you accept, avoid entering sensitive third-party details, and keep notes private.',
        limits: 'This is a personal prompt-and-notes pattern, not a monitored service. Chat availability depends on your configured model, and Paper notes stay wherever your workspace stores them.',
        faq: [
            ['Is daily reflection an enterprise integration?', 'No. It is an optional personal workflow using Chat, Paper and Calendar, not a connector.'],
            ['Where are reflection notes stored?', 'In Paper, wherever your workspace stores data; review workspace and model data handling before writing personal notes.'],
            ['Do I need a specific model?', 'No. Use the model configured for your Chat workspace; a local model is an option if you control the deployment.'],
            ['Can I schedule a reminder?', 'Yes, add a short recurring Calendar event if you want a regular check-in.'],
            ['Is this a substitute for professional advice?', 'No. It is a light journaling and prompting pattern, not medical or therapeutic care.'],
        ],
    },
};

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const casePath = entry => `/use-cases/${entry.id}/`;
const caseKey = (entry, field) => `standard.case_${entry.id.replaceAll('-', '_')}_${field}`;
const stepList = entry => entry.apps.map(([name, , labelKey]) =>
    `<li><b${labelKey ? ` data-i18n="${labelKey}"` : ''}>${name}</b></li>`).join('');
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

function page({ title, description, url, content, breadcrumbs, key, sharePhoto = 'workspace', faqSchema = null }) {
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
    const schemas = [structured];
    if (faqSchema) schemas.push(faqSchema);
    const schemaScripts = schemas.map(item => `<script type="application/ld+json">${JSON.stringify(item)}</script>`).join('\n  ');
    return `<!DOCTYPE html>
<html lang="en" data-theme="system">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title data-i18n="${key}_meta">${escape(title)} | ${brand}</title>
  <meta name="description" data-i18n="${key}_description" content="${escape(description)}">
  <link rel="canonical" href="${site + url}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_US">
  <meta property="og:title" data-i18n="${key}_meta" content="${escape(title)} | ${brand}">
  <meta property="og:description" data-i18n="${key}_description" content="${escape(description)}">
  <meta property="og:url" content="${site + url}">
  <meta property="og:image" content="${site}/img/standard/${sharePhoto}.webp">
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/css/site.min.css?v=12">
  <link rel="stylesheet" href="/css/design-system.css?v=11">
  <link rel="stylesheet" href="/css/standard.css">
  <link rel="stylesheet" href="/css/workflow-figure.css">
  <link rel="stylesheet" href="/css/guide-pages.css?v=1">
  <script src="/js/standard-theme.js"></script>
  ${schemaScripts}
</head>
<body class="standard-page long-guide">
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
  <script defer src="/js/site.min.js?v=14"></script>
</body>
</html>
`;
}

function breadcrumb(items) {
    return `<nav class="st-breadcrumb guide-breadcrumb" aria-label="Breadcrumb" data-i18n-attr="aria-label:standard.case_breadcrumb">
          ${items.map(([name, url, key]) => url
        ? `<a href="${url}"${key ? ` data-i18n="${key}"` : ''}>${name}</a><span aria-hidden="true">/</span>`
        : `<span aria-current="page"${key ? ` data-i18n="${key}"` : ''}>${name}</span>`).join('\n          ')}
        </nav>`;
}

const commonBreadcrumbs = [[brand, '/'], ['Use cases', '/use-cases/', 'standard.nav_workflows']];
const hubDescription = 'Find a policy, follow up on a sale or answer a customer on WhatsApp. Explore five workflows with the apps, setup and steps for each one.';
const hubContent = `    <section class="st-case-top" aria-labelledby="case-title">
      <div class="st-container">
        ${breadcrumb([[brand, '/'], ['Use cases', null, 'standard.nav_workflows']])}
        <div class="st-case-hero-grid st-case-hub">
          <div>
            <h1 id="case-title" data-i18n="standard.case_hub_title">General Bots use cases</h1>
            <p data-i18n="standard.case_hub_description">${hubDescription}</p>
          </div>
          <img class="st-case-photo" src="/img/standard/use-cases.webp" width="1200" height="675"
               srcset="/img/standard/thumbs/use-cases.webp 600w, /img/standard/use-cases.webp 1200w"
               sizes="(max-width: 900px) 95vw, (max-width: 1200px) 45vw, 530px" fetchpriority="high"
               alt="A team lead discussing a project with two colleagues around a tablet" data-i18n-attr="alt:standard.case_hub_alt">
        </div>
      </div>
    </section>
    <section class="st-container guide-section" id="compare" aria-labelledby="compare-title">
      <h2 id="compare-title" data-i18n="standard.case_compare_caption">Compare use cases</h2>
      <div class="guide-table-wrap"><table class="guide-table">
        <caption data-i18n="standard.case_compare_caption">Compare use cases</caption>
        <thead><tr>
          <th scope="col" data-i18n="guide.common.col_use_case">Use case</th>
          <th scope="col" data-i18n="guide.common.col_team">Team</th>
          <th scope="col" data-i18n="guide.common.col_status">Status</th>
        </tr></thead>
        <tbody>
${cases.map(entry => `          <tr><th scope="row"><a href="${casePath(entry)}" data-i18n="${caseKey(entry, 'label')}">${entry.label}</a></th><td data-i18n="${caseKey(entry, 'team')}">${entry.team}</td><td data-i18n="${caseKey(entry, 'status')}">${extras[entry.id].status}</td></tr>`).join('\n')}
        </tbody>
      </table></div>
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
    <section class="st-section st-container st-case-content" aria-labelledby="workflow-title">
      <div id="workflow">
        <h2 id="workflow-title" data-i18n="standard.case_how">How the workflow works</h2>
        ${figure(entry.id)}
        <ol class="st-case-steps">
${entry.steps.map(([heading, body], index) => `          <li>
            <h3 data-i18n="${caseKey(entry, `step_${index}_heading`)}">${heading}</h3>
            <p data-i18n-html="${caseKey(entry, `step_${index}_body`)}">${body}</p>
          </li>`).join('\n')}
        </ol>
      </div>
      <aside class="st-case-aside">
        <h2 data-i18n="standard.case_requirements">What you’ll need</h2>
        <p data-i18n="${caseKey(entry, 'setup')}">${entry.setup}</p>
        <nav aria-label="Apps and documentation" data-i18n-attr="aria-label:standard.case_apps_docs">
${entry.apps.map(([name, href, labelKey]) => `          <a class="st-link" href="${href}">${labelKey ? `<span data-i18n="${labelKey}">${name}</span>` : name} <span aria-hidden="true">→</span></a>`).join('\n')}
          <a class="st-link" href="${entry.guide[1]}" hreflang="en"><span data-i18n="${caseKey(entry, 'guide')}">${entry.guide[0]}</span> <span class="st-diag" aria-hidden="true">→</span></a>
        </nav>
      </aside>
      <section class="st-case-example" aria-labelledby="example-title">
        <svg viewBox="0 0 360 200" aria-hidden="true" focusable="false"><use href="/img/standard/case-examples.svg#${entry.id}"></use></svg>
        <div>
          <h2 id="example-title" data-i18n="${caseKey(entry, 'example_heading')}">${entry.example[0]}</h2>
          <p data-i18n="${caseKey(entry, 'example_body')}">${entry.example[1]}</p>
        </div>
      </section>
    </section>
    <section class="st-container guide-section" id="overview" aria-labelledby="overview-title">
      <h2 id="overview-title" data-i18n="guide.common.at_a_glance">At a glance</h2>
      <dl class="guide-glance">
        <div><dt data-i18n="guide.common.status">Status</dt><dd data-i18n="${caseKey(entry, 'status')}">${extras[entry.id].status}</dd></div>
        <div><dt data-i18n="guide.common.team">Team</dt><dd data-i18n="${caseKey(entry, 'team')}">${entry.team}</dd></div>
        <div><dt data-i18n="guide.common.apps_used">Apps used</dt><dd><span class="guide-inline-links">${entry.apps.map(([name, href, labelKey]) => `<a href="${href}"${labelKey ? ` data-i18n="${labelKey}"` : ''}>${name}</a>`).join(' ')}</span></dd></div>
        <div><dt data-i18n="guide.common.prerequisites">What you need</dt><dd data-i18n="${caseKey(entry, 'setup')}">${entry.setup}</dd></div>
      </dl>
    </section>
    <section class="st-container guide-section" id="guardrails" aria-labelledby="guardrails-title">
      <h2 id="guardrails-title" data-i18n="guide.common.security">Security and data handling</h2>
      <p data-i18n="${caseKey(entry, 'security')}">${extras[entry.id].security}</p>
    </section>
    <section class="st-container guide-section" id="limits" aria-labelledby="limits-title">
      <h2 id="limits-title" data-i18n="guide.common.operations">Limits and troubleshooting</h2>
      <p data-i18n="${caseKey(entry, 'limits')}">${extras[entry.id].limits}</p>
    </section>
    <section class="st-container guide-section guide-faq" id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title" data-i18n="guide.common.faq_title">Frequently asked questions</h2>
      <div data-faq-list>
${extras[entry.id].faq.map(([q, a], i) => `        <details><summary data-i18n="${caseKey(entry, `faq_${i}_q`)}">${q}</summary><p data-i18n="${caseKey(entry, `faq_${i}_a`)}">${a}</p></details>`).join('\n')}
      </div>
    </section>
    <section class="st-container guide-section" id="next-steps" aria-labelledby="next-steps-title">
      <h2 id="next-steps-title" data-i18n="guide.common.next_steps">Next steps</h2>
      <div class="guide-inline-links">
        <a class="st-link" href="${entry.guide[1]}" hreflang="en"><span data-i18n="${caseKey(entry, 'guide')}">${entry.guide[0]}</span> <span class="st-diag" aria-hidden="true">→</span></a>
        <a class="st-link" href="/apps/"><span data-i18n="standard.all_apps">Browse the app directory</span> <span aria-hidden="true">→</span></a>
        <a class="st-link" href="/contact/#demo"><span data-i18n="standard.book">Request a demo</span> <span aria-hidden="true">→</span></a>
      </div>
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
    sharePhoto: 'use-cases',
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
        faqSchema: {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: extras[entry.id].faq.map(([q, a]) => ({
                '@type': 'Question', name: q,
                acceptedAnswer: { '@type': 'Answer', text: a },
            })),
        },
    }));
}
