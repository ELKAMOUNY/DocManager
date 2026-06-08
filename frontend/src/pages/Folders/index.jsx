import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import { foldersAPI, documentsAPI } from '../../api/endpoints'
import { formatDate } from '../../utils/helpers'
import Modal from '../../components/common/Modal'
import Loading from '../../components/common/Loading'
import FileIcon from '../../components/common/FileIcon'
import api from '../../api/axios'

export default function Folders() {
  const qc = useQueryClient()
  const [selected,    setSelected]    = useState(null)
  const [showNew,     setShowNew]     = useState(false)
  const [newParent,   setNewParent]   = useState(null)
  const [newName,     setNewName]     = useState('')
  const [newColor,    setNewColor]    = useState('#F59E0B')
  const [editFolder,  setEditFolder]  = useState(null)
  const [moveDoc,     setMoveDoc]     = useState(null)
  const [showImport,  setShowImport]  = useState(false)

  const { data: tree, isLoading } = useQuery({
    queryKey: ['folders-tree'],
    queryFn:  () => foldersAPI.tree().then(r => r.data),
  })

  const { data: docs } = useQuery({
    queryKey: ['folder-docs', selected?.id],
    queryFn:  () => foldersAPI.documents(selected.id).then(r => r.data),
    enabled:  !!selected,
  })

  const createMut = useMutation({
    mutationFn: (data) => foldersAPI.create(data),
    onSuccess:  () => {
      qc.invalidateQueries(['folders-tree'])
      setShowNew(false); setNewName(''); setNewParent(null)
      toast.success('Dossier créé!')
    },
  })

  const deleteMut = useMutation({
    mutationFn: (id) => foldersAPI.delete(id),
    onSuccess:  () => {
      qc.invalidateQueries(['folders-tree'])
      setSelected(null)
      toast.success('Dossier supprimé')
    },
  })

  const renameMut = useMutation({
    mutationFn: ({ id, name, color }) => foldersAPI.update(id, { name, color }),
    onSuccess:  () => {
      qc.invalidateQueries(['folders-tree'])
      setEditFolder(null)
      toast.success('Dossier modifié!')
    },
  })

  const moveMut = useMutation({
    mutationFn: ({ docId, folderId }) => api.patch(`/documents/${docId}/`, {
      folder_id_write: folderId ? parseInt(folderId) : null
    }),
    onSuccess: () => {
      qc.invalidateQueries(['folder-docs', selected?.id])
      qc.invalidateQueries(['folders-tree'])
      setMoveDoc(null)
      toast.success('Document déplacé!')
    },
  })

  const COLORS = ['#F59E0B','#1E6FD9','#10B981','#EF4444','#7C3AED','#F97316','#06B6D4','#EC4899']

  if (isLoading) return <Loading />

  return (
    <div style={{ display:'grid', gridTemplateColumns:'340px 1fr', gap:16, alignItems:'start' }}>

      {/* ── Arborescence ── */}
      <div className="card">
        <div style={{ padding:'12px 16px', borderBottom:'1px solid #F1F5F9',
          display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <span style={{ fontWeight:600, fontSize:14 }}>
            <i className="ti ti-sitemap" style={{ color:'#1E6FD9', marginRight:6 }}></i>
            Arborescence
          </span>
          <button className="btn btn-primary btn-sm" onClick={() => { setNewParent(null); setShowNew(true) }}>
            <i className="ti ti-plus"></i> Nouveau
          </button>
        </div>
        <div style={{ padding:'8px 4px', maxHeight:'70vh', overflowY:'auto' }}>
          {(tree || []).length === 0 ? (
            <div style={{ textAlign:'center', padding:32, color:'#94A3B8', fontSize:12 }}>
              Aucun dossier — créez-en un !
            </div>
          ) : (tree || []).map(folder => (
            <FolderTreeItem key={folder.id} folder={folder}
              selected={selected} onSelect={setSelected}
              onDelete={(f) => { if(window.confirm(`Supprimer "${f.name}" ?`)) deleteMut.mutate(f.id) }}
              onEdit={setEditFolder}
              onNewSub={(f) => { setNewParent(f); setShowNew(true) }}
            />
          ))}
        </div>
      </div>

      {/* ── Contenu dossier ── */}
      <div className="card">
        {!selected ? (
          <div style={{ padding:60, textAlign:'center', color:'#94A3B8' }}>
            <i className="ti ti-folder-open" style={{ fontSize:56, display:'block', marginBottom:12, opacity:.4 }}></i>
            <p style={{ fontSize:13 }}>Sélectionnez un dossier pour voir son contenu</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{ padding:'16px 20px', borderBottom:'1px solid #F1F5F9',
              display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
              <i className="ti ti-folder-filled" style={{ fontSize:28, color: selected.color || '#F59E0B' }}></i>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:16, color:'#1A1A2E' }}>{selected.name}</div>
                <div style={{ fontSize:11, color:'#94A3B8' }}>
                  {docs?.count || 0} document{docs?.count !== 1 ? 's' : ''}
                </div>
              </div>
              <button className="btn btn-primary btn-sm"
                onClick={() => { setNewParent(selected); setShowNew(true) }}>
                <i className="ti ti-folder-plus"></i> Nouveau dossier
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => setShowImport(true)}>
                <i className="ti ti-upload"></i> Importer
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditFolder(selected)}>
                <i className="ti ti-edit"></i> Modifier
              </button>
            </div>

            {/* Documents */}
            <table className="dm-table">
              <thead><tr>
                <th>Type</th><th>Nom</th><th>Taille</th><th>Date</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {(docs?.results || []).length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign:'center', padding:32, color:'#94A3B8', fontSize:12 }}>
                    Aucun document dans ce dossier
                  </td></tr>
                ) : (docs?.results || []).map(doc => (
                  <tr key={doc.id}>
                    <td><FileIcon type={doc.file_type} /></td>
                    <td style={{ fontWeight:500, color:'#1A1A2E' }}>{doc.title}</td>
                    <td style={{ color:'#64748B', fontSize:11 }}>{doc.size_display}</td>
                    <td style={{ color:'#64748B', fontSize:11 }}>{formatDate(doc.created_at)}</td>
                    <td>
                      <div className="act-btns">
                        <button className="act-btn" title="Déplacer vers..." onClick={() => setMoveDoc(doc)}>
                          <i className="ti ti-folder-symlink" style={{ color:'#1E6FD9' }}></i>
                        </button>
                        <button className="act-btn" title="Télécharger"
                          onClick={() => documentsAPI.download(doc.id).then(r => {
                            const a = document.createElement('a')
                            a.href = URL.createObjectURL(r.data)
                            a.download = doc.file_name; a.click()
                          })}>
                          <i className="ti ti-download"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>

      {/* ── Modal Nouveau dossier ── */}
      <Modal open={showNew} onClose={() => { setShowNew(false); setNewName(''); setNewParent(null) }}
        title={newParent ? `Nouveau sous-dossier dans "${newParent.name}"` : 'Nouveau dossier'}
        footer={<>
          <button className="btn btn-ghost btn-sm" onClick={() => { setShowNew(false); setNewName('') }}>Annuler</button>
          <button className="btn btn-primary btn-sm"
            onClick={() => createMut.mutate({ name: newName, parent: newParent?.id || null, color: newColor })}
            disabled={!newName.trim() || createMut.isPending}>
            <i className="ti ti-folder-plus"></i> Créer
          </button>
        </>}>
        {newParent && (
          <div style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 12px',
            background:'#EFF6FF', borderRadius:8, marginBottom:14, fontSize:12, color:'#1E6FD9' }}>
            <i className="ti ti-folder-filled" style={{ color: newParent.color || '#F59E0B' }}></i>
            Parent : <strong>{newParent.name}</strong>
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Nom du dossier</label>
          <input className="form-input" placeholder="ex: Factures 2025"
            value={newName} onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && newName.trim() &&
              createMut.mutate({ name: newName, parent: newParent?.id || null, color: newColor })} />
        </div>
        <div className="form-group">
          <label className="form-label">Couleur</label>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {COLORS.map(c => (
              <button key={c} onClick={() => setNewColor(c)}
                style={{ width:28, height:28, borderRadius:'50%', background:c,
                  border:`3px solid ${newColor===c?'#1A1A2E':'transparent'}`, cursor:'pointer' }} />
            ))}
          </div>
        </div>
      </Modal>

      {/* ── Modal Modifier dossier ── */}
      <Modal open={!!editFolder} onClose={() => setEditFolder(null)}
        title="Modifier le dossier"
        footer={<>
          <button className="btn btn-ghost btn-sm" onClick={() => setEditFolder(null)}>Annuler</button>
          <button className="btn btn-primary btn-sm"
            onClick={() => renameMut.mutate({ id: editFolder.id, name: editFolder.name, color: editFolder.color })}
            disabled={renameMut.isPending}>
            <i className="ti ti-device-floppy"></i> Enregistrer
          </button>
        </>}>
        {editFolder && (
          <>
            <div className="form-group">
              <label className="form-label">Nom du dossier</label>
              <input className="form-input" value={editFolder.name}
                onChange={e => setEditFolder(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Couleur</label>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {COLORS.map(c => (
                  <button key={c} onClick={() => setEditFolder(f => ({ ...f, color: c }))}
                    style={{ width:28, height:28, borderRadius:'50%', background:c,
                      border:`3px solid ${editFolder.color===c?'#1A1A2E':'transparent'}`, cursor:'pointer' }} />
                ))}
              </div>
            </div>
          </>
        )}
      </Modal>

      {/* ── Modal Importer document ── */}
      <ImportDocModal
        open={showImport}
        onClose={() => setShowImport(false)}
        folder={selected}
        onSuccess={() => {
          setShowImport(false)
          qc.invalidateQueries(['folder-docs', selected?.id])
          qc.invalidateQueries(['folders-tree'])
          toast.success('Document importé!')
        }}
      />

      {/* ── Modal Déplacer document ── */}
      <MoveDocModal
        doc={moveDoc}
        tree={tree}
        onClose={() => setMoveDoc(null)}
        onMove={(folderId) => moveMut.mutate({ docId: moveDoc.id, folderId })}
        loading={moveMut.isPending}
      />
    </div>
  )
}

/* ── FolderTreeItem ───────────────────────────────────────────────────────── */
function FolderTreeItem({ folder, selected, onSelect, onDelete, onEdit, onNewSub, level = 0 }) {
  const [open, setOpen] = useState(level === 0)
  const isSelected  = selected?.id === folder.id
  const hasChildren = folder.children?.length > 0

  return (
    <div>
      <div
        style={{
          display:'flex', alignItems:'center', gap:5,
          padding:'6px 8px', paddingLeft: 8 + level * 18,
          borderRadius:7, cursor:'pointer', userSelect:'none',
          background: isSelected ? '#EFF6FF' : 'transparent',
          color: isSelected ? '#1E6FD9' : '#374151',
        }}
        onClick={() => { onSelect(folder); if(hasChildren) setOpen(v => !v) }}
      >
        <i className={`ti ${hasChildren ? (open ? 'ti-chevron-down' : 'ti-chevron-right') : 'ti-minus'}`}
          style={{ fontSize:11, color:'#CBD5E1', flexShrink:0 }}
          onClick={e => { e.stopPropagation(); setOpen(v => !v) }}></i>

        <i className={`ti ${open && hasChildren ? 'ti-folder-open' : 'ti-folder-filled'}`}
          style={{ color: folder.color || '#F59E0B', fontSize:16 }}></i>

        <span style={{ flex:1, fontSize:12, fontWeight: isSelected ? 600 : 400,
          overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          {folder.name}
        </span>

        <span style={{ fontSize:10, background: isSelected?'#DBEAFE':'#F1F5F9',
          color: isSelected?'#1E40AF':'#64748B', padding:'1px 6px', borderRadius:10, flexShrink:0 }}>
          {folder.document_count || 0}
        </span>

        <div className="act-btns" style={{ opacity:0.7 }} onClick={e => e.stopPropagation()}>
          <button className="act-btn" style={{ width:22, height:22 }} title="Nouveau sous-dossier"
            onClick={() => onNewSub(folder)}>
            <i className="ti ti-folder-plus" style={{ fontSize:11, color:'#1E6FD9' }}></i>
          </button>
          <button className="act-btn" style={{ width:22, height:22 }} title="Modifier"
            onClick={() => onEdit(folder)}>
            <i className="ti ti-edit" style={{ fontSize:11, color:'#10B981' }}></i>
          </button>
          <button className="act-btn delete" style={{ width:22, height:22 }} title="Supprimer"
            onClick={() => onDelete(folder)}>
            <i className="ti ti-trash" style={{ fontSize:11 }}></i>
          </button>
        </div>
      </div>

      {open && hasChildren && (
        <div style={{ borderLeft:`2px solid ${folder.color||'#F59E0B'}30`, marginLeft: 16 + level * 18 }}>
          {folder.children.map(child => (
            <FolderTreeItem key={child.id} folder={child}
              selected={selected} onSelect={onSelect}
              onDelete={onDelete} onEdit={onEdit} onNewSub={onNewSub}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/* ── ImportDocModal ───────────────────────────────────────────────────────── */
function ImportDocModal({ open, onClose, folder, onSuccess }) {
  const [files,   setFiles]   = useState([])
  const [loading, setLoading] = useState(false)
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: accepted => setFiles(accepted), multiple: false,
  })

  const handleUpload = async () => {
    if (!files[0]) return toast.error('Sélectionnez un fichier')
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('file',   files[0])
      fd.append('title',  files[0].name.split('.')[0])
      fd.append('folder', folder.id)
      await documentsAPI.upload(fd)
      onSuccess(); setFiles([])
    } catch { toast.error("Erreur lors de l'import") }
    finally  { setLoading(false) }
  }

  if (!folder) return null

  return (
    <Modal open={open} onClose={onClose}
      title={`Importer dans "${folder.name}"`}
      footer={<>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary btn-sm" onClick={handleUpload} disabled={loading}>
          <i className="ti ti-upload"></i> {loading ? 'Import...' : 'Importer'}
        </button>
      </>}>
      <div style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 12px',
        background:'#FFF7ED', borderRadius:8, marginBottom:14, fontSize:12, color:'#92400E' }}>
        <i className="ti ti-folder-filled" style={{ color: folder.color || '#F59E0B' }}></i>
        Dossier : <strong>{folder.name}</strong>
      </div>
      {files[0] ? (
        <div style={{ border:'1px solid #E2E8F0', borderRadius:8, padding:'12px 16px',
          display:'flex', alignItems:'center', gap:10, background:'#F8FAFC' }}>
          <i className="ti ti-file" style={{ fontSize:22, color:'#1E6FD9' }}></i>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:13, fontWeight:500 }}>{files[0].name}</div>
            <div style={{ fontSize:11, color:'#94A3B8' }}>{(files[0].size/(1024*1024)).toFixed(1)} MB</div>
          </div>
          <i className="ti ti-circle-check-filled" style={{ color:'#10B981', fontSize:22 }}></i>
          <span style={{ fontSize:11, color:'#1E6FD9', cursor:'pointer' }}
            onClick={() => setFiles([])}>Changer</span>
        </div>
      ) : (
        <div {...getRootProps()} style={{ border:`2px dashed ${isDragActive?'#1E6FD9':'#CBD5E1'}`,
          borderRadius:10, padding:40, textAlign:'center', cursor:'pointer',
          background:isDragActive?'#EFF6FF':'#F8FAFC', transition:'.2s' }}>
          <input {...getInputProps()} />
          <i className="ti ti-cloud-upload" style={{ fontSize:42, color:'#94A3B8', display:'block', marginBottom:10 }}></i>
          <p style={{ fontSize:13, color:'#1E6FD9' }}>
            Glissez-déposez ou <span style={{ textDecoration:'underline' }}>parcourez</span>
          </p>
          <span style={{ fontSize:11, color:'#94A3B8' }}>PDF, Word, Excel, Image, Vidéo...</span>
        </div>
      )}
    </Modal>
  )
}

/* ── MoveDocModal ─────────────────────────────────────────────────────────── */
function MoveDocModal({ doc, tree, onClose, onMove, loading }) {
  const [targetFolder, setTargetFolder] = useState('')

  const flattenTree = (folders, depth = 0) => {
    let result = []
    for (const f of (folders || [])) {
      result.push({ ...f, depth })
      if (f.children?.length) result = result.concat(flattenTree(f.children, depth + 1))
    }
    return result
  }

  if (!doc) return null

  return (
    <Modal open={!!doc} onClose={onClose} title="Déplacer le document"
      footer={<>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary btn-sm"
          onClick={() => onMove(targetFolder || null)} disabled={loading}>
          <i className="ti ti-folder-symlink"></i> {loading ? 'Déplacement...' : 'Déplacer'}
        </button>
      </>}>
      <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 14px',
        background:'#F8FAFC', borderRadius:8, marginBottom:16, border:'1px solid #E8E8E8' }}>
        <i className="ti ti-file" style={{ color:'#1E6FD9', fontSize:18 }}></i>
        <span style={{ fontSize:13, fontWeight:500, color:'#1A1A2E' }}>{doc.title}</span>
      </div>
      <div className="form-group">
        <label className="form-label">Dossier de destination</label>
        <select className="form-select" value={targetFolder}
          onChange={e => setTargetFolder(e.target.value)}>
          <option value="">— Racine (aucun dossier) —</option>
          {flattenTree(tree).map(f => (
            <option key={f.id} value={f.id}>
              {'  '.repeat(f.depth)}{f.depth > 0 ? '└─ ' : ''}{f.name}
            </option>
          ))}
        </select>
      </div>
    </Modal>
  )
}
