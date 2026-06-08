import api from './axios'

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:          (data) => api.post('/auth/login/', data),
  logout:         (refresh) => api.post('/auth/logout/', { refresh }),
  me:             () => api.get('/auth/me/'),
  updateMe:       (data) => api.patch('/auth/me/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
}

// ── DOCUMENTS ─────────────────────────────────────────────────────────────────
export const documentsAPI = {
  list:           (params) => api.get('/documents/', { params }),
  detail:         (id) => api.get(`/documents/${id}/`),
  upload:         (data) => api.post('/documents/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:         (id, data) => api.patch(`/documents/${id}/`, data),
  delete:         (id) => api.delete(`/documents/${id}/`),
  download:       (id) => api.get(`/documents/${id}/download/`, { responseType: 'blob' }),
  toggleFavorite: (id) => api.patch(`/documents/${id}/toggle_favorite/`),
  changeStatus:   (id, status) => api.patch(`/documents/${id}/change_status/`, { status }),
  share:          (id, data) => api.post(`/documents/${id}/share/`, data),
  newVersion:     (id, data) => api.post(`/documents/${id}/new_version/`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  stats:          () => api.get('/documents/stats/'),
  myDocuments:    (params) => api.get('/documents/my_documents/', { params }),
  favorites:      (params) => api.get('/documents/favorites/', { params }),
  sharedWithMe:   (params) => api.get('/documents/shared_with_me/', { params }),
}

// ── FOLDERS ───────────────────────────────────────────────────────────────────
export const foldersAPI = {
  list:      (params) => api.get('/folders/', { params }),
  tree:      () => api.get('/folders/tree/'),
  detail:    (id) => api.get(`/folders/${id}/`),
  create:    (data) => api.post('/folders/', data),
  update:    (id, data) => api.patch(`/folders/${id}/`, data),
  delete:    (id) => api.delete(`/folders/${id}/`),
  ancestors: (id) => api.get(`/folders/${id}/ancestors/`),
  children:  (id) => api.get(`/folders/${id}/children/`),
  documents: (id, params) => api.get(`/folders/${id}/documents/`, { params }),
}

// ── USERS ─────────────────────────────────────────────────────────────────────
export const usersAPI = {
  list:         (params) => api.get('/users/', { params }),
  detail:       (id) => api.get(`/users/${id}/`),
  create:       (data) => api.post('/users/', data),
  update:       (id, data) => api.patch(`/users/${id}/`, data),
  delete:       (id) => api.delete(`/users/${id}/`),
  stats:        () => api.get('/users/stats/'),
  toggleActive: (id) => api.patch(`/users/${id}/toggle_active/`),
  changeRole:   (id, role) => api.patch(`/users/${id}/change_role/`, { role }),
}

// ── AUDIT ─────────────────────────────────────────────────────────────────────
export const auditAPI = {
  list:    (params) => api.get('/audit/', { params }),
  summary: () => api.get('/audit/summary/'),
}

// ── NOTIFICATIONS ─────────────────────────────────────────────────────────────
export const notificationsAPI = {
  list:        (params) => api.get('/notifications/', { params }),
  markRead:    (id) => api.patch(`/notifications/${id}/mark_read/`),
  markAllRead: () => api.patch('/notifications/mark_all_read/'),
  unreadCount: () => api.get('/notifications/unread_count/'),
  clearAll:    () => api.delete('/notifications/clear_all/'),
}
