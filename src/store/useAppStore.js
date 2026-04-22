import { create } from 'zustand'
import { CATEGORIES } from '../data/categories'
import { buildCategory, loadCategories, saveCategories } from '../data/categoryStorage'
import { deleteActivity as deleteStoredActivity, loadActivities, saveActivity as saveStoredActivity } from '../data/storage'

const defaultCategory = null
const now = new Date()

const useAppStore = create((set) => ({
  selectedCategory: defaultCategory,
  activeTab: 'fan',
  activeMonth: { year: now.getFullYear(), month: now.getMonth() + 1 },
  categories: loadCategories(CATEGORIES),
  activities: loadActivities(),
  sheet: null,
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setSheet: (sheet) => set({ sheet }),
  prevMonth: () =>
    set((state) => {
      const { year, month } = state.activeMonth

      return {
        activeMonth: month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 },
      }
    }),
  nextMonth: () =>
    set((state) => {
      const { year, month } = state.activeMonth

      return {
        activeMonth: month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 },
      }
    }),
  saveActivity: (catId, dateISO, data) => {
    saveStoredActivity(catId, dateISO, data)
    set({ activities: loadActivities() })
  },
  addCategory: (name, color) =>
    set((state) => {
      const next = [...state.categories, buildCategory(name, color)]
      saveCategories(next)
      return { categories: next }
    }),
  updateCategory: (id, name, color) =>
    set((state) => {
      const next = state.categories.map((cat) => (cat.id === id ? buildCategory(name, color, id) : cat))
      saveCategories(next)
      return { categories: next }
    }),
  deleteCategory: (id) =>
    set((state) => {
      const next = state.categories.filter((cat) => cat.id !== id)
      saveCategories(next)
      return {
        categories: next,
        selectedCategory: state.selectedCategory === id ? null : state.selectedCategory,
      }
    }),
  reorderCategories: (newOrder) =>
    set(() => {
      saveCategories(newOrder)
      return { categories: newOrder }
    }),
  deleteActivity: (catId, dateISO) => {
    deleteStoredActivity(catId, dateISO)
    set({ activities: loadActivities() })
  },
  clearAllActivities: () => {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      window.localStorage.removeItem('habitos_activities')
    }
    set({ activities: {} })
  },
}))

export default useAppStore
