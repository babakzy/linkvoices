export function invoiceCurrency(currency) {
    return currency === 'ethtrc20' ? 'ETH' : currency?.toUpperCase()
}

export function filterInvoices(invoices, { search, status, currency }) {
    const query = search.trim().toLowerCase()
    return invoices.filter(invoice => {
        if (status && invoice.status !== status) return false
        if (currency && invoiceCurrency(invoice.currency) !== currency) return false
        if (!query) return true

        return [invoice.number, invoice.to_info?.name, invoice.to_email ?? invoice.to]
            .some(value => String(value ?? '').toLowerCase().includes(query))
    })
}
