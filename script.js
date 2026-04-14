document.addEventListener('DOMContentLoaded', () => {
    // --- Dark Mode Toggle ---
    const themeBtn = document.getElementById('theme-btn');
    const htmlElement = document.documentElement;
    
    // Check local storage for theme
    const savedTheme = localStorage.getItem('invoice-theme');
    if (savedTheme) {
        htmlElement.setAttribute('data-theme', savedTheme);
    }

    themeBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('invoice-theme', newTheme);
    });

    // --- Add New Item Row ---
    const addRowBtn = document.getElementById('add-row-btn');
    const tableBody = document.querySelector('#items-table tbody');

    addRowBtn.addEventListener('click', () => {
        const newRow = document.createElement('tr');
        newRow.innerHTML = `
            <td class="col-desc" contenteditable="true">
                <div class="item-title">New Item</div>
                <div class="item-subtitle">Item description</div>
            </td>
            <td class="col-qty text-center" contenteditable="true">1</td>
            <td class="col-rate text-right" contenteditable="true">$0.00</td>
            <td class="col-total text-right font-medium" contenteditable="true">$0.00</td>
            <td class="col-action" data-html2canvas-ignore>
                <button class="remove-btn" title="Remove Item">
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </td>
        `;
        tableBody.appendChild(newRow);
        
        // Optional: add a tiny animation or scroll to the new item
        newRow.animate([
            { opacity: 0, transform: 'translateY(-10px)' },
            { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 300, easing: 'ease-out' });
        
        // Focus the title of the new row
        newRow.querySelector('.item-title').focus();
    });
    
    // --- Remove Item Row ---
    // Use event delegation on the table body to handle clicks on any remove button
    tableBody.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.remove-btn');
        if (removeBtn) {
            const row = removeBtn.closest('tr');
            // Add fade out animation
            row.animate([
                { opacity: 1, transform: 'scale(1)' },
                { opacity: 0, transform: 'scale(0.95)' }
            ], { duration: 200, easing: 'ease-in' }).onfinish = () => {
                row.remove();
            };
        }
    });

    // --- Simple Live Calculation (Optional enhancement) ---
    // A more advanced version would parse the strings and update the total dynamically.
    // For now, content is fully editable.

    // --- Download PDF functionality ---
    const downloadBtn = document.getElementById('download-btn');
    const invoicePreview = document.getElementById('invoice-preview');

    downloadBtn.addEventListener('click', () => {
        // Change text to show loading state
        const originalText = downloadBtn.innerHTML;
        downloadBtn.innerHTML = `
            <svg class="spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 1s linear infinite;"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg>
            Generating...
        `;
        
        // Temporarily store the theme so we can force dark mode off for printing
        // (Often, invoices are expected to be white-background in PDF)
        const currentTheme = htmlElement.getAttribute('data-theme');
        if (currentTheme === 'dark') {
            htmlElement.removeAttribute('data-theme');
        }
        
        // Add a specific class to ensure styling holds up in the PDF canvas
        invoicePreview.classList.add('pdf-mode');

        const opt = {
            margin:       [-5, 0, 0, 0], // Top, Left, Bottom, Right
            filename:     'Invoice_INV-2026-049.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true, logging: false },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // Adding CSS animation for spinner via JS snippet for convenience
        const style = document.createElement('style');
        style.innerHTML = `@keyframes spin { 100% { transform: rotate(360deg); } }`;
        document.head.appendChild(style);

        // Generate the PDF
        html2pdf().set(opt).from(invoicePreview).save().then(() => {
            // Restore everything back
            invoicePreview.classList.remove('pdf-mode');
            if (currentTheme === 'dark') {
                htmlElement.setAttribute('data-theme', 'dark');
            }
            downloadBtn.innerHTML = originalText;
            document.head.removeChild(style);
        }).catch(err => {
            console.error("PDF Generation error", err);
            invoicePreview.classList.remove('pdf-mode');
            downloadBtn.innerHTML = originalText;
            alert("An error occurred while generating the PDF.");
        });
    });
});
