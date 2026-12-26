const prism = document.querySelector('gb-prism-hero');

if (prism) {
    window.__resources = {
        hMask: '/assets/75811c41-c388-404c-897c-49aa33006615.svg',
        hCogF: '/assets/7be430f8-a3c0-4de5-b3e0-c302c0efca8f.png',
        hSmL: '/assets/d9ca7659-d27e-4d6b-b5b7-6d5e63e11028.svg',
        hSmG: '/assets/e421f6e7-dff9-461f-97d1-5fc033d2bf27.svg',
        hCogO: '/assets/16a77d3f-63a4-4883-b798-b454497f10f1.png',
        hStrO: '/assets/b3801853-08d7-4088-86ad-b163059ccf9b.png',
        hCogI: '/assets/de037bf5-fbdc-4b60-a7a2-a16b0b8fe7fe.png',
        hStrI: '/assets/e7781883-8343-4d8e-8bb0-978b7ac32940.png',
        hFlare: '/assets/10c3e869-b05c-4cbd-bc14-39341418cfd0.png',
        hFundo: '/img/standard/prism-grid.webp',
        hFundoL: 'data:,',
    };
    const compact = matchMedia('(max-width: 680px)');
    const positionPrism = () => prism.setAttribute('cx', compact.matches ? '56%' : '74%');
    positionPrism();
    compact.addEventListener('change', positionPrism);

}

const workflowOptions = document.querySelector('[data-workflow-options]');

if (workflowOptions) {
    const tabs = Array.from(workflowOptions.querySelectorAll('button'));
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

    function selectWorkflow(index, focus = false) {
        tabs.forEach((tab, position) => {
            const selected = position === index;
            tab.setAttribute('aria-selected', String(selected));
            tab.tabIndex = selected ? 0 : -1;
            panels[position].hidden = !selected;
        });
        if (focus) tabs[index].focus();
    }

    workflowOptions.setAttribute('role', 'tablist');
    tabs.forEach((tab, index) => {
        tab.setAttribute('role', 'tab');
        panels[index].setAttribute('role', 'tabpanel');
        panels[index].setAttribute('aria-labelledby', tab.id);
        panels[index].tabIndex = 0;
        tab.addEventListener('click', () => selectWorkflow(index));
    });
    workflowOptions.addEventListener('keydown', event => {
        const current = tabs.indexOf(event.target);
        const positions = {
            ArrowLeft: (current - 1 + tabs.length) % tabs.length,
            ArrowRight: (current + 1) % tabs.length,
            Home: 0,
            End: tabs.length - 1,
        };
        if (current === -1 || !Object.hasOwn(positions, event.key)) return;
        event.preventDefault();
        selectWorkflow(positions[event.key], true);
    });
    selectWorkflow(0);
    workflowOptions.hidden = false;
}

const directory = document.querySelector('[data-directory]');

if (directory) {
    // A cached page can outlive its thumbnail. Retry once with the category photo.
    for (const image of directory.querySelectorAll('.st-directory-photo[data-fallback]')) {
        const replace = () => {
            image.removeEventListener('error', replace);
            image.src = image.dataset.fallback;
        };
        image.addEventListener('error', replace);
        if (image.complete && !image.naturalWidth) replace();
    }
    const search = directory.querySelector('input[type="search"]');
    const filters = [...directory.querySelectorAll('[data-category-filter]')];
    const groups = [...directory.querySelectorAll('[data-category]')].map(element => {
        const cards = [...element.querySelectorAll('.st-directory-card')];
        const comparison = element.querySelector('[data-compare]');
        const targets = new Set(Array.from(comparison?.querySelectorAll('a') || [], link => link.href));
        return { element, cards, comparison, compared: cards.filter(card => targets.has(card.href)) };
    });
    const count = directory.querySelector('[data-directory-count]');
    const empty = directory.querySelector('[data-directory-empty]');
    const reset = directory.querySelector('[data-directory-reset]');
    const total = groups.reduce((sum, group) => sum + group.cards.length, 0);
    let category = 'all';

    function searchable(text) {
        // Fold Latin accents, but keep marks that distinguish kana and Cyrillic letters.
        return text.toLowerCase().normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1').normalize('NFC');
    }

    function filterCatalog() {
        const words = searchable(search.value).split(/\s+/).filter(Boolean);
        let visible = 0;

        for (const { element, cards, comparison, compared } of groups) {
            const inCategory = category === 'all' || element.dataset.category === category;
            let matching = 0;
            for (const card of cards) {
                const terms = [card.dataset.search, card.dataset.aliases, card.textContent].join(' ');
                const haystack = inCategory && words.length ? searchable(terms) : '';
                card.hidden = !inCategory || !words.every(word => haystack.includes(word));
                matching += Number(!card.hidden);
            }
            element.hidden = matching === 0;
            if (comparison) comparison.hidden = compared.every(card => card.hidden);
            visible += matching;
        }

        const message = window.gbT?.('standard.catalog_count', '%shown% of %total% apps') || '%shown% of %total% apps';
        count.textContent = message.replace('%shown%', visible).replace('%total%', total);
        empty.hidden = visible > 0;
        if (reset) reset.hidden = !search.value && category === 'all';
    }

    function selectCategory(value) {
        category = value;
        filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter.dataset.categoryFilter === category)));
        filterCatalog();
    }

    search.addEventListener('input', filterCatalog);
    filters.forEach(button => button.addEventListener('click', () => selectCategory(button.dataset.categoryFilter)));
    reset?.addEventListener('click', () => {
        search.value = '';
        selectCategory('all');
        search.focus();
    });
    document.addEventListener('gb-i18n-ready', filterCatalog);
    filterCatalog();
    directory.querySelector('.st-directory-tools').hidden = false;
}
