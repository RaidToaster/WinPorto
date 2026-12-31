const feedback = document.getElementById('feedback');
for (const button of document.querySelectorAll('button')) {
    const link = button.closest('tr').querySelector('a');
    const value = link.href.replace(/^(mailto:|tel:)/, '');
    let reset;
    button.onclick = async () => {
        try {
            await navigator.clipboard.writeText(value);
            button.textContent = 'Copied';
            feedback.textContent = 'Copied ' + value;
        } catch {
            // Clipboard access can be unavailable on plain HTTP or in an embedded browser.
            window.prompt('Copy this contact detail', value);
        }
        clearTimeout(reset);
        reset = setTimeout(() => {
            button.textContent = 'Copy';
            feedback.textContent = '';
        }, 1800);
    };
}
