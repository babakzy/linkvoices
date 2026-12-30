<template>
    <div>
        <div v-if="loadStatus === 'idle' || loadStatus === 'pending'" class="flex justify-center py-8">
            <UiSpinner label="Loading invoices" />
        </div>
        <div v-else-if="loadStatus === 'error'" class="flex flex-wrap items-center justify-center gap-3 py-8">
            <p role="alert">Could not load invoices.</p>
            <UiButton variant="secondary" @click="refresh()">Try again</UiButton>
        </div>
        <div v-else-if="currentUserInvoices.length">
            <div class="grid grid-cols-2 items-end gap-3 mb-4 lg:grid-cols-[2fr_1fr_1fr_auto]">
                <UiInput v-model="filters.search" type="search" label="Search invoices"
                    placeholder="Client, email or number" class="col-span-2 min-w-0 lg:col-span-1" />
                <UiSelect v-model="filters.status" label="Status" :options="statusOptions" class="min-w-0" />
                <UiSelect v-model="filters.currency" label="Currency" :options="currencyOptions" class="min-w-0" />
                <UiButton variant="secondary" class="col-span-2 lg:col-span-1" @click="clearFilters">
                    Clear filters
                </UiButton>
            </div>
            
            <!-- Table -->
            <p v-if="!filteredInvoices.length" role="status" class="border-t border-neutral-200 py-8 text-center text-ink">
                No matching invoices
            </p>
            <div v-else class="@container border-t border-neutral-200">
                <table class="block w-full @4xl:table">
                    <thead class="sr-only bg-gray-50 @4xl:not-sr-only">
                        <tr class="whitespace-nowrap text-left text-xs text-gray-600 uppercase tracking-wider [&_th]:p-3 [&_th]:font-medium">
                            <th scope="col">Invoice #</th>
                            <th scope="col">Date</th>
                            <th scope="col">From</th>
                            <th scope="col">To</th>
                            <th scope="col">Amount</th>
                            <th scope="col">Status</th>
                            <th scope="col">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="block divide-y divide-gray-200 @4xl:table-row-group @4xl:[&_td]:p-3">
                        <tr v-for="invoiceItem in filteredInvoices" :key="invoiceItem.invoice_uuid"
                            class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-4 text-sm text-ink wrap-anywhere hover:bg-gray-50 @4xl:table-row">
                            <td class="font-medium font-mono">
                                {{ invoiceItem.number }}
                            </td>
                            <td class="whitespace-nowrap text-right text-gray-600 @4xl:text-left">
                                {{ convertToSimpleDate(invoiceItem.created_at) }}
                            </td>
                            <td class="col-span-2">
                                <span aria-hidden="true" class="text-gray-600 @4xl:hidden">From </span>
                                {{ invoiceItem.from_email ?? invoiceItem.from }}
                            </td>
                            <td class="col-span-2">
                                <span aria-hidden="true" class="text-gray-600 @4xl:hidden">To </span>
                                <span v-if="invoiceItem.to_info?.name" class="font-medium">{{ invoiceItem.to_info.name }}</span>
                                <span :class="{ block: invoiceItem.to_info?.name }">{{ invoiceItem.to_email ?? invoiceItem.to }}</span>
                                <span v-if="!invoiceItem.to_info?.name && !invoiceItem.to_email && !invoiceItem.to">—</span>
                            </td>
                            <td>
                                <div class="flex flex-wrap items-center">
                                    <span class="font-medium tabular-nums @4xl:whitespace-nowrap">{{ invoiceItem.total || '0' }}</span>
                                    <span class="ml-1 text-xs text-gray-500">{{ invoiceCurrency(invoiceItem.currency) }}</span>
                                </div>
                            </td>
                            <td class="text-right @4xl:text-left">
                                <span 
                                    :class="{
                                        'bg-green-100 text-green-800': invoiceItem.status === 'paid',
                                        'bg-yellow-100 text-yellow-800': invoiceItem.status === 'pending',
                                        'bg-red-100 text-red-800': invoiceItem.status === 'not_paid',
                                        'bg-gray-100 text-gray-800': invoiceItem.status === 'draft'
                                    }"
                                    class="inline-flex px-2 py-1 text-xs font-medium rounded-full">
                                    {{ statusLabels[invoiceItem.status] || invoiceItem.status }}
                                </span>
                            </td>
                            <td class="col-span-2">
                                <div class="flex items-center gap-5 [&_button]:min-h-9 @4xl:gap-2">
                                    <button 
                                        @click="viewInvoice(invoiceItem.invoice_uuid)"
                                        class="text-blue-600 hover:text-blue-800 font-medium">
                                        View
                                    </button>
                                    <button 
                                        @click="editInvoice(invoiceItem.invoice_uuid)"
                                        class="text-gray-600 hover:text-gray-800 font-medium">
                                        Edit
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        
        <!-- Empty State -->
        <div v-else class="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <div class="flex flex-col items-center">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <span class="material-symbols-outlined text-gray-400 text-2xl">receipt_long</span>
                </div>
                <h3 class="text-lg font-medium text-gray-900 mb-2">No invoices yet</h3>
                <p class="text-gray-600 mb-6">Get started by creating your first crypto invoice</p>
                <NuxtLink 
                    to="/dashboard/createInvoice" 
                    class="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200">
                    <span class="material-symbols-outlined mr-2 text-sm">add</span>
                    Create Invoice
                </NuxtLink>
            </div>
        </div>
    </div>
</template>

<script setup>
import convertToSimpleDate from '~/utils';
import { filterInvoices, invoiceCurrency } from '~/utils/invoiceFilters'

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const router = useRouter()
const runtimeConfig = useRuntimeConfig()

const userId = computed(() => user.value?.sub ?? user.value?.id)
const { data: currentUserInvoices, status: loadStatus, refresh } = useAsyncData(
    () => `invoices-${userId.value}`,
    async () => {
        if (!userId.value) return []
        const { data, error } = await supabase
            .from('invoices')
            .select('*')
            .eq('user_id', userId.value)
            .order('created_at', { ascending: false, nullsFirst: false })
        if (error) throw error
        return data
    },
    { server: false, default: () => [] }
)

const statusLabels = { paid: 'Paid', pending: 'Pending', not_paid: 'Unpaid', draft: 'Draft' }
const statusOptions = [
    { value: '', label: 'All' },
    ...Object.entries(statusLabels).map(([value, label]) => ({ value, label }))
]
const currencyOptions = [
    { value: '', label: 'All' },
    ...['BTC', 'ETH', 'USDT', 'DAI'].map(value => ({ value, label: value }))
]
const filters = ref({ search: '', status: '', currency: '' })
const filteredInvoices = computed(() => filterInvoices(currentUserInvoices.value, filters.value))

function clearFilters() {
    filters.value = { search: '', status: '', currency: '' }
}

function viewInvoice(invoiceUuid) {
    window.open(`${runtimeConfig.public.baseURL}invoice/${invoiceUuid}`, '_blank')
}

function editInvoice(invoiceUuid) {
    router.push(`/dashboard/createInvoice?edit=${invoiceUuid}`)
}

</script>

<style scoped></style>