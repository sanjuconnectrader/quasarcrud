// src/stores/entries-store.js
import { defineStore } from 'pinia'
import { useQuasar } from 'quasar'

const STORAGE_KEY = 'crud-quasar-entries-v2'

function loadInitial() {
  if (typeof localStorage === 'undefined') {
    return []
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      // Validate data structure
      return Array.isArray(data) ? data : []
    }
    return []
  } catch (e) {
    console.error('Failed to read from localStorage', e)
    return []
  }
}

function saveToStorage(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch (e) {
    console.error('Failed to write to localStorage', e)
    const $q = useQuasar()
    $q.notify({
      message: 'Failed to save data to storage',
      color: 'negative',
      icon: 'error',
      position: 'top'
    })
  }
}

export const useEntriesStore = defineStore('entries', {
  state: () => ({
    entries: loadInitial()
  }),

  getters: {
    totalEntries: (state) => state.entries.length,
    totalAmount: (state) => state.entries.reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0),
    recentEntries: (state) => state.entries.slice(0, 5)
  },

  actions: {
    addEntry(payload) {
      const newEntry = {
        id: Date.now() + Math.random(), // More unique id
        name: payload.name.trim(),
        amount: Number(payload.amount),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      this.entries.unshift(newEntry)
      saveToStorage(this.entries)
      
      return newEntry
    },

    updateEntry(payload) {
      const idx = this.entries.findIndex(e => e.id === payload.id)
      if (idx === -1) {
        throw new Error('Entry not found')
      }

      this.entries[idx] = {
        ...this.entries[idx],
        name: payload.name.trim(),
        amount: Number(payload.amount),
        updatedAt: new Date().toISOString()
      }

      saveToStorage(this.entries)
      return this.entries[idx]
    },

    deleteEntry(id) {
      const initialLength = this.entries.length
      this.entries = this.entries.filter(e => e.id !== id)
      
      if (this.entries.length !== initialLength) {
        saveToStorage(this.entries)
        return true
      }
      return false
    },

    clearAll() {
      const initialLength = this.entries.length
      this.entries = []
      saveToStorage(this.entries)
      
      const $q = useQuasar()
      $q.notify({
        message: `Cleared ${initialLength} records`,
        color: 'positive',
        icon: 'check_circle',
        position: 'top'
      })
    },

    // Additional utility methods
    getEntryById(id) {
      return this.entries.find(e => e.id === id)
    },

    searchEntries(searchTerm) {
      const term = searchTerm.toLowerCase().trim()
      if (!term) return this.entries
        
      return this.entries.filter(entry => 
        entry.name.toLowerCase().includes(term) ||
        entry.amount.toString().includes(term)
      )
    },

    // Import/Export functionality
    exportData() {
      return {
        entries: this.entries,
        exportDate: new Date().toISOString(),
        totalEntries: this.entries.length,
        totalAmount: this.totalAmount
      }
    },

    importData(data) {
      if (data && Array.isArray(data.entries)) {
        this.entries = data.entries
        saveToStorage(this.entries)
        return true
      }
      return false
    }
  }
})