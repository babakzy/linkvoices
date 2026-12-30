import test from 'node:test'
import assert from 'node:assert/strict'
import { filterInvoices, invoiceCurrency } from '../utils/invoiceFilters.js'

const invoices = [
    { number: 'AB-12', to_info: { name: 'North Studio' }, to_email: 'studio@example.org', status: 'paid', currency: 'btc' },
    { number: 'AB-11', to_info: { name: 'North Office' }, to: 'office@example.org', status: 'not_paid', currency: 'ethtrc20' },
    { number: 10, to_info: null, to_email: null, status: 'pending', currency: 'usdt' },
    { number: 'AB-9', status: 'draft', currency: 'dai' },
]

function matches(filters) {
    return filterInvoices(invoices, { search: '', status: '', currency: '', ...filters }).map(row => row.number)
}

test('searches client names, current and legacy emails, and invoice numbers', () => {
    assert.deepEqual(matches({ search: '  NORTH ' }), ['AB-12', 'AB-11'])
    assert.deepEqual(matches({ search: 'STUDIO@' }), ['AB-12'])
    assert.deepEqual(matches({ search: 'office@' }), ['AB-11'])
    assert.deepEqual(matches({ search: 'ab-9' }), ['AB-9'])
    assert.deepEqual(matches({ search: '10' }), [10])
    assert.deepEqual(matches({ search: 'null' }), [])
})

test('combines search with status and displayed currency without changing the source order', () => {
    assert.equal(invoiceCurrency('ethtrc20'), 'ETH')
    assert.deepEqual(matches({ search: 'north', status: 'not_paid', currency: 'ETH' }), ['AB-11'])
    assert.deepEqual(matches({ search: 'north', status: 'paid', currency: 'ETH' }), [])
    assert.deepEqual(matches({ currency: 'BTC' }), ['AB-12'])
    assert.deepEqual(matches({ status: 'pending', currency: 'USDT' }), [10])
    assert.deepEqual(matches({ status: 'draft', currency: 'DAI' }), ['AB-9'])
    assert.deepEqual(matches({ search: '   ' }), ['AB-12', 'AB-11', 10, 'AB-9'])
})
