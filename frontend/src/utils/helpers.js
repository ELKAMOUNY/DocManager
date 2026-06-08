export function fileSizeDisplay(bytes) {
  if (!bytes) return '0 o'
  const units = ['o', 'Ko', 'Mo', 'Go']
  let size = bytes
  for (const unit of units) {
    if (size < 1024) return `${size.toFixed(1)} ${unit}`
    size /= 1024
  }
  return `${size.toFixed(1)} To`
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  try {
    // Handle format dd/mm/yyyy HH:MM from Django
    if (typeof dateStr === 'string' && dateStr.includes('/')) {
      const [datePart] = dateStr.split(' ')
      const [day, month, year] = datePart.split('/')
      return `${day}/${month}/${year}`
    }
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  } catch { return dateStr }
}
export function getFileIcon(type) {
  const map = {
    pdf:  { icon: 'ti-file-type-pdf',  bg: '#FEE2E2', color: '#DC2626' },
    docx: { icon: 'ti-file-type-doc',  bg: '#DBEAFE', color: '#1E40AF' },
    xlsx: { icon: 'ti-file-spreadsheet',bg: '#D1FAE5', color: '#065F46' },
    pptx: { icon: 'ti-presentation',   bg: '#FEF3C7', color: '#92400E' },
    jpg:  { icon: 'ti-photo',          bg: '#EDE9FE', color: '#6D28D9' },
    png:  { icon: 'ti-photo',          bg: '#EDE9FE', color: '#6D28D9' },
    mp4:  { icon: 'ti-video',          bg: '#FEF3C7', color: '#92400E' },
    zip:  { icon: 'ti-file-zip',       bg: '#F1F5F9', color: '#475569' },
  }
  return map[type] || { icon: 'ti-file', bg: '#F1F5F9', color: '#475569' }
}

export function getStatusBadge(status) {
  const map = {
    active:   { label: 'Actif',       cls: 'badge-green' },
    review:   { label: 'En révision', cls: 'badge-amber' },
    archived: { label: 'Archivé',     cls: 'badge-gray' },
    draft:    { label: 'Brouillon',   cls: 'badge-blue' },
  }
  return map[status] || { label: status, cls: 'badge-gray' }
}

export function downloadBlob(data, filename) {
  const url  = window.URL.createObjectURL(new Blob([data]))
  const link = document.createElement('a')
  link.href  = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}
