import React, { useEffect, useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../../stores/authStore.js'
import useEvaluationProfilesStore from './evaluationProfilesStore.js'
import ProfileCard from './ProfileCard.jsx'
import ProfileEditor from './ProfileEditor.jsx'

function EvaluationProfilesPage() {
  const navigate = useNavigate()
  const { user, token } = useAuthStore()
  const {
    profiles, isLoading, error,
    fetchProfiles, createProfile, updateProfile, deleteProfile, duplicateProfile, clearError
  } = useEvaluationProfilesStore()

  const [editorOpen, setEditorOpen] = useState(false)
  const [editingProfile, setEditingProfile] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const createBtnRef = useRef(null)
  const editorOpenRef = useRef(false)
  const deleteOpenRef = useRef(false)
  const deleteTitleId = 'delete-profile-title'

  const initialized = React.useRef(false)

  useEffect(() => {
    if (token && !initialized.current) {
      initialized.current = true
      fetchProfiles()
    }
  }, [token, fetchProfiles])

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [feedback])

  useCallback(() => {
    if (!editorOpen && editorOpenRef.current) {
      editorOpenRef.current = false
      createBtnRef.current?.focus()
    } else if (!deleteConfirm && deleteOpenRef.current) {
      deleteOpenRef.current = false
    }
  })

  const showFeedback = useCallback((message, type = 'success') => {
    setFeedback({ message, type })
  }, [])

  const handleCreate = () => {
    setEditingProfile(null)
    editorOpenRef.current = true
    setEditorOpen(true)
  }

  const handleEdit = (profile) => {
    setEditingProfile(profile)
    editorOpenRef.current = true
    setEditorOpen(true)
  }

  const handleCloseEditor = useCallback(() => {
    setEditorOpen(false)
    setEditingProfile(null)
    editorOpenRef.current = false
    setTimeout(() => createBtnRef.current?.focus(), 0)
  }, [])

  const handleSave = async (data) => {
    setIsSaving(true)
    try {
      if (editingProfile) {
        await updateProfile(editingProfile._id, data)
        showFeedback('Profile updated successfully')
      } else {
        await createProfile(data)
        showFeedback('Profile created successfully')
      }
      setEditorOpen(false)
      setEditingProfile(null)
      editorOpenRef.current = false
      setTimeout(() => createBtnRef.current?.focus(), 0)
    } catch (err) {
      showFeedback(err.message || 'Failed to save profile', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDuplicate = async (profile) => {
    try {
      await duplicateProfile(profile._id)
      showFeedback('Profile duplicated successfully')
    } catch (err) {
      showFeedback(err.message || 'Failed to duplicate profile', 'error')
    }
  }

  const handleDeleteRequest = (profile) => {
    deleteOpenRef.current = true
    setDeleteConfirm(profile)
  }

  const handleDeleteCancel = useCallback(() => {
    setDeleteConfirm(null)
    deleteOpenRef.current = false
  }, [])

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return
    try {
      await deleteProfile(deleteConfirm._id)
      showFeedback('Profile deleted successfully')
      setDeleteConfirm(null)
      deleteOpenRef.current = false
    } catch (err) {
      showFeedback(err.message || 'Failed to delete profile', 'error')
    }
  }

  const handleDeleteKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      handleDeleteCancel()
    }
  }, [handleDeleteCancel])

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif'
    }}>
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        marginLeft: '240px'
      }}>
        <header style={{
          background: 'var(--header-bg)',
          color: 'white',
          padding: '24px 32px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>
                Evaluation Profiles
              </h1>
              <p style={{ margin: '4px 0 0', opacity: 0.9, fontSize: '14px' }}>
                Create and manage evaluation templates for your classroom
              </p>
            </div>
            <button
              ref={createBtnRef}
              onClick={handleCreate}
              style={{
                padding: '12px 24px',
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              + New Profile
            </button>
          </div>
        </header>

        <div style={{ flex: 1, padding: '24px 32px' }}>
          <div aria-live="polite" aria-atomic="true">
            {feedback && (
              <div style={{
                padding: '12px 16px',
                borderRadius: '10px',
                marginBottom: '16px',
                fontSize: '14px',
                fontWeight: '500',
                background: feedback.type === 'error' ? '#fef2f2' : '#ecfdf5',
                color: feedback.type === 'error' ? '#dc2626' : '#059669',
                border: feedback.type === 'error' ? '1px solid #fecaca' : '1px solid #6ee7b7'
              }}>
                {feedback.message}
              </div>
            )}
          </div>

          {error && (
            <div role="alert" style={{
              padding: '12px 16px',
              borderRadius: '10px',
              marginBottom: '16px',
              fontSize: '14px',
              background: '#fff3cd',
              color: '#856404',
              border: '1px solid #ffc107',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>{error}</span>
              <button onClick={clearError} aria-label="Dismiss error" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#856404' }}>✕</button>
            </div>
          )}

          {isLoading && profiles.length === 0 ? (
            <div role="status" style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                border: '4px solid var(--border-color)',
                borderTopColor: '#3b82f6',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto 16px'
              }} />
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Loading profiles...</p>
            </div>
          ) : profiles.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              background: 'var(--bg-card)',
              borderRadius: '16px',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>
                No Evaluation Profiles Yet
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px', maxWidth: '400px', margin: '0 auto 20px' }}>
                Create your first evaluation profile to define how student performance is measured and categorized.
              </p>
              <button
                onClick={handleCreate}
                style={{
                  padding: '12px 24px',
                  background: 'linear-gradient(135deg, #1e40af, #3b82f6)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600'
                }}
              >
                Create Your First Profile
              </button>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '20px'
            }}>
              {profiles.map(profile => (
                <ProfileCard
                  key={profile._id}
                  profile={profile}
                  onEdit={handleEdit}
                  onDuplicate={handleDuplicate}
                  onDelete={handleDeleteRequest}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <ProfileEditor
        isOpen={editorOpen}
        onClose={handleCloseEditor}
        onSave={handleSave}
        profile={editingProfile}
        isSaving={isSaving}
      />

      {deleteConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={deleteTitleId}
          onKeyDown={handleDeleteKeyDown}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
          }}
        >
          <div style={{
            background: 'var(--bg-card)',
            borderRadius: '20px',
            padding: '28px',
            maxWidth: '400px',
            width: '90%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
          }}>
            <div style={{ fontSize: '40px', textAlign: 'center', marginBottom: '16px' }} aria-hidden="true">🗑️</div>
            <h3 id={deleteTitleId} style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', textAlign: 'center', marginBottom: '8px' }}>
              Delete Profile?
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '24px' }}>
              Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={handleDeleteCancel}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EvaluationProfilesPage
