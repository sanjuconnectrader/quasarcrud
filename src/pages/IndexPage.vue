<template>
  <q-page padding class="crud-page">
    <!-- Header Section -->
    <div class="crud-page__header">
      <div class="header-content">
        <q-avatar size="60px" font-size="32px" color="primary" text-color="white" class="header-avatar">
          <q-icon name="database" />
        </q-avatar>
        <div class="header-text">
          <h1 class="header-title">Data Manager</h1>
          <p class="header-subtitle">Create, read, update, and delete records stored in your browser</p>
        </div>
      </div>
    </div>

    <!-- Main Card -->
    <div class="crud-page__main">
      <q-card class="crud-card" flat>
        <!-- Form Section -->
        <q-card-section class="form-section">
          <div class="section-header">
            <q-icon name="add_circle" color="primary" size="28px" />
            <h2 class="section-title">{{ isEditing ? 'Edit Entry' : 'Add New Entry' }}</h2>
          </div>
          
          <q-form @submit.prevent="onSubmit" class="crud-form">
            <div class="form-grid">
              <div class="form-field">
                <q-input
                  v-model="form.name"
                  label="Name"
                  outlined
                  dense
                  class="custom-input"
                  :rules="[val => !!val || 'Name is required']"
                  placeholder="Enter item name"
                >
                  <template v-slot:prepend>
                    <q-icon name="badge" color="grey-6" />
                  </template>
                </q-input>
              </div>

              <div class="form-field">
                <q-input
                  v-model.number="form.amount"
                  type="number"
                  label="Amount"
                  outlined
                  dense
                  class="custom-input"
                  :rules="[
                    val => val !== null && val !== '' || 'Amount is required',
                    val => val >= 0 || 'Amount must be positive'
                  ]"
                  placeholder="0.00"
                >
                  <template v-slot:prepend>
                    <q-icon name="attach_money" color="grey-6" />
                  </template>
                </q-input>
              </div>

              <div class="form-actions">
                <q-btn
                  type="submit"
                  color="primary"
                  :label="isEditing ? 'Update Entry' : 'Add Entry'"
                  class="submit-btn"
                  :icon="isEditing ? 'check' : 'add'"
                  unelevated
                />
                <q-btn
                  flat
                  color="grey-7"
                  label="Clear"
                  @click="resetForm"
                  class="action-btn"
                  icon="clear"
                />
                <q-btn
                  flat
                  color="negative"
                  label="Clear All"
                  @click="confirmClearAll"
                  class="action-btn"
                  icon="delete_sweep"
                  v-if="entries.length"
                />
              </div>
            </div>
          </q-form>
        </q-card-section>

        <q-separator class="card-separator" />

        <!-- Table Section -->
        <q-card-section class="table-section">
          <div class="section-header">
            <q-icon name="table_chart" color="primary" size="28px" />
            <h2 class="section-title">Records ({{ entries.length }})</h2>
          </div>

          <q-table
            :rows="entries"
            :columns="columns"
            row-key="id"
            flat
            bordered
            class="data-table"
            :pagination="pagination"
            no-data-label="No records found. Add your first entry above!"
            loading-label="Loading..."
            rows-per-page-label="Rows per page:"
          >
            <!-- Enhanced Name Column -->
            <template #body-cell-name="props">
              <q-td :props="props" class="name-cell">
                <div class="name-content">
                  <q-avatar size="32px" color="blue-1" text-color="primary" font-size="16px">
                    {{ props.value.charAt(0).toUpperCase() }}
                  </q-avatar>
                  <span class="name-text">{{ props.value }}</span>
                </div>
              </q-td>
            </template>

            <!-- Enhanced Amount Column -->
            <template #body-cell-amount="props">
              <q-td :props="props" class="amount-cell">
                <div class="amount-content">
                  <q-icon name="attach_money" size="16px" color="green" />
                  <span class="amount-text">{{ props.value }}</span>
                </div>
              </q-td>
            </template>

            <!-- Enhanced Date Column -->
            <template #body-cell-createdAt="props">
              <q-td :props="props" class="date-cell">
                <div class="date-content">
                  <q-icon name="schedule" size="16px" color="grey-6" class="q-mr-xs" />
                  <span>{{ new Date(props.value).toLocaleDateString() }}</span>
                </div>
              </q-td>
            </template>

            <!-- Enhanced Actions Column -->
            <template #body-cell-actions="props">
              <q-td :props="props" class="actions-cell">
                <div class="actions-content">
                  <q-btn
                    flat
                    dense
                    round
                    icon="edit"
                    color="blue-7"
                    class="action-btn--edit"
                    @click="startEdit(props.row)"
                    size="12px"
                  >
                    <q-tooltip>Edit this entry</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    dense
                    round
                    icon="delete"
                    color="red-7"
                    class="action-btn--delete"
                    @click="confirmDelete(props.row)"
                    size="12px"
                  >
                    <q-tooltip>Delete this entry</q-tooltip>
                  </q-btn>
                </div>
              </q-td>
            </template>
          </q-table>
        </q-card-section>
      </q-card>
    </div>

    <!-- Delete Confirmation Dialog -->
    <q-dialog v-model="showDeleteDialog" persistent>
      <q-card class="dialog-card">
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon name="warning" color="negative" size="24px" class="q-mr-sm" />
            Confirm Delete
          </div>
        </q-card-section>

        <q-card-section class="dialog-content">
          Are you sure you want to delete "<strong>{{ selectedEntry?.name }}</strong>"?
          This action cannot be undone.
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn label="Delete" color="negative" @click="confirmDeleteAction" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Clear All Confirmation Dialog -->
    <q-dialog v-model="showClearAllDialog" persistent>
      <q-card class="dialog-card">
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon name="warning" color="negative" size="24px" class="q-mr-sm" />
            Clear All Data
          </div>
        </q-card-section>

        <q-card-section class="dialog-content">
          Are you sure you want to delete all {{ entries.length }} records?
          This action cannot be undone.
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn label="Clear All" color="negative" @click="store.clearAll" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { reactive, computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useEntriesStore } from 'stores/entries-store'

const $q = useQuasar()
const store = useEntriesStore()

const entries = computed(() => store.entries)

const columns = [
  {
    name: 'name',
    label: 'Item Name',
    align: 'left',
    field: 'name',
    sortable: true,
    classes: 'column-name'
  },
  {
    name: 'amount',
    label: 'Amount',
    align: 'right',
    field: 'amount',
    sortable: true,
    format: val =>
      new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2
      }).format(val || 0),
    classes: 'column-amount'
  },
  {
    name: 'createdAt',
    label: 'Date Created',
    align: 'left',
    field: 'createdAt',
    sortable: true,
    format: val => new Date(val).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    classes: 'column-date'
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center',
    field: 'actions',
    classes: 'column-actions'
  }
]

const pagination = {
  sortBy: 'createdAt',
  descending: true,
  rowsPerPage: 10
}

const form = reactive({
  id: null,
  name: '',
  amount: null
})

const showDeleteDialog = ref(false)
const showClearAllDialog = ref(false)
const selectedEntry = ref(null)

const isEditing = computed(() => form.id !== null)

function onSubmit() {
  if (!form.name || form.amount === null || form.amount === '') {
    $q.notify({
      message: 'Please fill in all required fields',
      color: 'negative',
      icon: 'warning',
      position: 'top'
    })
    return
  }

  if (isEditing.value) {
    store.updateEntry({ ...form })
    $q.notify({
      message: 'Entry updated successfully',
      color: 'positive',
      icon: 'check_circle',
      position: 'top'
    })
  } else {
    store.addEntry({
      name: form.name,
      amount: form.amount
    })
    $q.notify({
      message: 'Entry added successfully',
      color: 'positive',
      icon: 'check_circle',
      position: 'top'
    })
  }

  resetForm()
}

function startEdit(entry) {
  form.id = entry.id
  form.name = entry.name
  form.amount = entry.amount
  
  // Scroll to form
  const formElement = document.querySelector('.form-section')
  formElement?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function confirmDelete(entry) {
  selectedEntry.value = entry
  showDeleteDialog.value = true
}

function confirmDeleteAction() {
  if (selectedEntry.value) {
    store.deleteEntry(selectedEntry.value.id)
    if (form.id === selectedEntry.value.id) resetForm()
    
    $q.notify({
      message: 'Entry deleted successfully',
      color: 'positive',
      icon: 'check_circle',
      position: 'top'
    })
  }
}

function confirmClearAll() {
  showClearAllDialog.value = true
}

function resetForm() {
  form.id = null
  form.name = ''
  form.amount = null
}
</script>