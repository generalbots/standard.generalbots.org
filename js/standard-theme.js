try {
    document.documentElement.dataset.theme = localStorage.getItem('gb-theme') || 'system';
} catch {
    document.documentElement.dataset.theme = 'system';
}
