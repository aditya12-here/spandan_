import { create } from 'zustand'
import { API_URL } from '../../config.js'
import useAuthStore from '../../stores/authStore.js'

const getToken = () => useAuthStore.getState().token

const headers = () => ({
  'Authorization': `Bearer ${getToken()}`,
  'Content-Type': 'application/json'
})

export const useEvaluationProfilesStore = create((set, get) => ({
  profiles: [],
  currentProfile: null,
  isLoading: false,
  error: null,

  fetchProfiles: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_URL}/evaluation-profiles`, {
        headers: headers()
      })
      if (!response.ok) {
        if (response.status === 404) {
          set({ profiles: [], isLoading: false })
          return
        }
        throw new Error('Failed to fetch evaluation profiles')
      }
      const data = await response.json()
      set({ profiles: data.profiles || [], isLoading: false })
    } catch (error) {
      set({ error: error.message, isLoading: false })
    }
  },

  fetchProfile: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_URL}/evaluation-profiles/${id}`, {
        headers: headers()
      })
      if (!response.ok) {
        if (response.status === 404) {
          set({ currentProfile: null, isLoading: false })
          return null
        }
        throw new Error('Failed to fetch evaluation profile')
      }
      const data = await response.json()
      set({ currentProfile: data.profile, isLoading: false })
      return data.profile
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return null
    }
  },

  createProfile: async (profileData) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_URL}/evaluation-profiles`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify(profileData)
      })
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Evaluation profiles are not available on this server')
        }
        const data = await response.json()
        throw new Error(data.error || 'Failed to create evaluation profile')
      }
      const data = await response.json()
      const { profiles } = get()
      set({
        profiles: [data.profile, ...profiles],
        currentProfile: data.profile,
        isLoading: false
      })
      return data.profile
    } catch (error) {
      set({ error: error.message, isLoading: false })
      throw error
    }
  },

  updateProfile: async (id, profileData) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_URL}/evaluation-profiles/${id}`, {
        method: 'PUT',
        headers: headers(),
        body: JSON.stringify(profileData)
      })
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Profile not found or evaluation profiles not available')
        }
        const data = await response.json()
        throw new Error(data.error || 'Failed to update evaluation profile')
      }
      const data = await response.json()
      const { profiles, currentProfile } = get()
      set({
        profiles: profiles.map(p => p._id === id ? data.profile : p),
        currentProfile: currentProfile?._id === id ? data.profile : currentProfile,
        isLoading: false
      })
      return data.profile
    } catch (error) {
      set({ error: error.message, isLoading: false })
      throw error
    }
  },

  deleteProfile: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_URL}/evaluation-profiles/${id}`, {
        method: 'DELETE',
        headers: headers()
      })
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Profile not found or evaluation profiles not available')
        }
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete evaluation profile')
      }
      const { profiles, currentProfile } = get()
      set({
        profiles: profiles.filter(p => p._id !== id),
        currentProfile: currentProfile?._id === id ? null : currentProfile,
        isLoading: false
      })
    } catch (error) {
      set({ error: error.message, isLoading: false })
      throw error
    }
  },

  duplicateProfile: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_URL}/evaluation-profiles/${id}/duplicate`, {
        method: 'POST',
        headers: headers()
      })
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Profile not found or duplicate not available on this server')
        }
        const data = await response.json()
        throw new Error(data.error || 'Failed to duplicate evaluation profile')
      }
      const data = await response.json()
      const { profiles } = get()
      set({
        profiles: [data.profile, ...profiles],
        currentProfile: data.profile,
        isLoading: false
      })
      return data.profile
    } catch (error) {
      set({ error: error.message, isLoading: false })
      throw error
    }
  },

  clearError: () => set({ error: null })
}))

export default useEvaluationProfilesStore
