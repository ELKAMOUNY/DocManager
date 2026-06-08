import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import { documentsAPI, foldersAPI } from '../../api/endpoints'
import { formatDate, getStatusBadge, downloadBlob } from '../../utils/helpers'
import Pagination from '../../components/common/Pagination'
import Loading from '../../components/common/Loading'
import Modal from '../../components/common/Modal'
import FileIcon from '../../components/common/FileIcon'
import api from '../../api/axios'

export default function Documents() {
  const qc = useQueryClient()
  const [page,        setPage]        = useState(1)
  const [search,      setSearch]      = useState('')
  const [status,      setStatus]      = useState('')
  const [fileType,    setFileType]    = useState('')
  const [showUpload,  setShowUpload]  = useState(false)
  const [showRequest, setShowRequest] = useState(false)
  const [showURL,     setShowURL]     = useState(false)
  const [previewDoc,  setPreviewDoc]  = useState(null)
  const [editDoc,     setEditDoc]     = useState(null)
  const [shareDoc,    setShareDoc]    = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['documents', page, search, status, fileType],
    queryFn:  () => documentsAPI.list({ page, search, status: status||undefined, file_type: fileType||undefined, page_size: 10 }).then(r => r.data),
    keepPreviousData: true,
  })

  const deleteMut = useMutation({
    mutationFn: (id) => documentsAPI.delete(id),
    onSuccess:  () => { qc.invalidateQueries(['documents']); toast.success('Document supprimé') },
  })

  const favMut = useMutation({
    mutationFn: (id) => documentsAPI.toggleFavorite(id),
    onSuccess:  () => qc.invalidateQueries(['documents']),
  })

  const handleDownload = async (doc) => {
    try {
      const { data } = await documentsAPI.download(doc.id)
      downloadBlob(data, doc.file_name)
      toast.success('Téléchargement démarré')
    } catch { toast.error('Erreur téléchargement') }
  }

  const onSuccess = () => { qc.invalidateQueries(['documents']); setShowUpload(false); setShowURL(false) }

  return (
    <div>
      <div className="card" style={{ borderRadius: 12, marginBottom: 0 }}>
        <div className="toolbar">
          <div className="toolbar-left">
            <button className="btn btn-outline btn-pill btn-sm" onClick={() => setShowUpload(true)}>
              <i className="ti ti-folder-plus"></i> Nouveau dossier
            </button>
            <button className="btn btn-ghost btn-pill btn-sm" onClick={() => setShowURL(true)}>
              <i className="ti ti-link"></i> Ajouter URL
            </button>
          </div>
          <div className="toolbar-right">
            <div className="search-box">
              <i className="ti ti-search"></i>
              <input placeholder="Rechercher..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
              {search && <i className="ti ti-x" style={{ cursor:'pointer' }} onClick={() => setSearch('')}></i>}
            </div>
          </div>
        </div>

        <div className="filters-bar">
          <select className="filter-btn" value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}
            style={{ borderColor:status?'#1E6FD9':'#D1D5DB', background:status?'#EFF6FF':'#fff', color:status?'#1E6FD9':'#374151' }}>
            <option value="">Tous les statuts</option>
            <option value="active">Actif</option>
            <option value="review">En révision</option>
            <option value="archived">Archivé</option>
          </select>
          <select className="filter-btn" value={fileType} onChange={e => { setFileType(e.target.value); setPage(1) }}
            style={{ borderColor:fileType?'#1E6FD9':'#D1D5DB', background:fileType?'#EFF6FF':'#fff', color:fileType?'#1E6FD9':'#374151' }}>
            <option value="">Tous les types</option>
            <option value="pdf">PDF</option>
            <option value="docx">Word</option>
            <option value="xlsx">Excel</option>
            <option value="jpg">Image</option>
            <option value="mp4">Vidéo</option>
          </select>
          <div style={{ marginLeft:'auto' }}>
            <button className="btn btn-primary btn-pill btn-sm" onClick={() => setShowRequest(true)}>
              <i className="ti ti-file-plus"></i> Document demander
            </button>
          </div>
        </div>

        {isLoading ? <Loading /> : (
          <>
            <div className="table-wrap">
              <table className="dm-table">
                <thead><tr>
                  <th style={{width:40}}><input type="checkbox" style={{accentColor:'#1E6FD9'}} /></th>
                  <th>Type</th><th>Nom</th><th>Utilisateur</th>
                  <th>Dossier parent</th><th>Taille</th><th>Statut</th><th>Date d'import</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {(data?.results||[]).length===0 ? (
                    <tr><td colSpan={9}><div className="empty-state">
                      <i className="ti ti-files"></i><p>Aucun document trouvé</p>
                      <button className="btn btn-primary btn-sm" onClick={() => setShowUpload(true)}>
                        <i className="ti ti-upload"></i> Importer</button>
                    </div></td></tr>
                  ) : (data?.results||[]).map(doc => {
                    const st = getStatusBadge(doc.status)
                    return (
                      <tr key={doc.id}>
                        <td><input type="checkbox" style={{accentColor:'#1E6FD9'}} /></td>
                        <td><FileIcon type={doc.file_type} /></td>
                        <td style={{fontWeight:500,color:'#1A1A2E',maxWidth:180,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{doc.title}</td>
                        <td>{doc.uploaded_by && <div className="avatar" style={{width:28,height:28,fontSize:10,background:'#1E6FD9'}}>{doc.uploaded_by.initials}</div>}</td>
                        <td style={{color:'#64748B'}}>{doc.folder_name||'—'}</td>
                        <td style={{color:'#64748B',whiteSpace:'nowrap'}}>{doc.size_display}</td>
                        <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                        <td style={{color:'#64748B',whiteSpace:'nowrap'}}>{formatDate(doc.created_at)}</td>
                        <td>
                          <div className="act-btns">
                            <button className="act-btn" title="Prévisualiser" onClick={() => setPreviewDoc(doc)}>
                              <i className="ti ti-eye" style={{color:'#1E6FD9'}}></i></button>
                            <button className="act-btn" title="Modifier" onClick={() => setEditDoc(doc)}>
                              <i className="ti ti-edit" style={{color:'#10B981'}}></i></button>
                            <button className="act-btn" title="Partager" onClick={() => setShareDoc(doc)}>
                              <i className="ti ti-share" style={{color:'#7C3AED'}}></i></button>
                            <button className="act-btn" title="Télécharger" onClick={() => handleDownload(doc)}>
                              <i className="ti ti-download"></i></button>
                            <button className="act-btn" title="Favori" onClick={() => favMut.mutate(doc.id)}>
                              <i className={`ti ${doc.is_favorite?'ti-star-filled':'ti-star'}`} style={{color:doc.is_favorite?'#F59E0B':undefined}}></i></button>
                            <button className="act-btn delete" title="Supprimer"
                              onClick={() => { if(window.confirm('Supprimer ?')) deleteMut.mutate(doc.id) }}>
                              <i className="ti ti-trash"></i></button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={data?.total_pages||1} onPage={setPage} />
          </>
        )}
      </div>

      <UploadModal  open={showUpload}  onClose={() => setShowUpload(false)}  onSuccess={onSuccess} />
      <RequestModal open={showRequest} onClose={() => setShowRequest(false)} />
      <AddURLModal  open={showURL}     onClose={() => setShowURL(false)}     onSuccess={onSuccess} />
      <PreviewModal doc={previewDoc}   onClose={() => setPreviewDoc(null)} />
      <EditModal    doc={editDoc}      onClose={() => setEditDoc(null)}
        onSuccess={() => { setEditDoc(null); qc.invalidateQueries(['documents']); toast.success('Document modifié!') }} />
      <ShareModal   doc={shareDoc}     onClose={() => setShareDoc(null)} />
    </div>
  )
}

/* ── PREVIEW ─────────────────────────────────────────────────────────────── */
function PreviewModal({ doc, onClose }) {
  const [blobUrl, setBlobUrl] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(false)
  const urlRef = useRef(null)

  useEffect(() => {
    if (!doc) return
    setBlobUrl(null); setError(false); setLoading(true)
    if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = null }

    api.get(`/documents/${doc.id}/download/`, { responseType: 'blob' })
      .then(res => {
        const u = URL.createObjectURL(res.data)
        urlRef.current = u; setBlobUrl(u)
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))

    return () => { if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = null } }
  }, [doc?.id])

  if (!doc) return null

  const isImage = ['jpg','jpeg','png','gif','webp'].includes(doc.file_type)
  const isPDF   = doc.file_type === 'pdf'
  const isVideo = ['mp4','avi','mov','mkv'].includes(doc.file_type)

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div style={{background:'#fff',borderRadius:12,width:'90vw',maxWidth:1000,maxHeight:'92vh',display:'flex',flexDirection:'column',overflow:'hidden',boxShadow:'0 24px 48px rgba(0,0,0,0.2)'}}>
        <div style={{padding:'14px 20px',borderBottom:'1px solid #E8E8E8',display:'flex',alignItems:'center',gap:12,flexShrink:0}}>
          <FileIcon type={doc.file_type} />
          <div style={{flex:1}}>
            <div style={{fontWeight:600,color:'#1A1A2E',fontSize:14}}>{doc.title}</div>
            <div style={{fontSize:11,color:'#94A3B8'}}>{doc.size_display} · {doc.file_type?.toUpperCase()}</div>
          </div>
          <button className="btn btn-ghost btn-sm" disabled={!blobUrl}
            onClick={() => { if(blobUrl){const a=document.createElement('a');a.href=blobUrl;a.download=doc.file_name;a.click()} }}>
            <i className="ti ti-download"></i> Télécharger
          </button>
          <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',fontSize:20,color:'#64748B'}}>
            <i className="ti ti-x"></i>
          </button>
        </div>

        <div style={{flex:1,overflow:'auto',background:'#F0F2F5',display:'flex',alignItems:'center',justifyContent:'center',minHeight:500}}>
          {loading && (
            <div style={{textAlign:'center',color:'#64748B'}}>
              <i className="ti ti-loader-2" style={{fontSize:48,display:'block',marginBottom:12,color:'#1E6FD9',animation:'spin 1s linear infinite'}}></i>
              <p style={{fontSize:13}}>Chargement du fichier...</p>
            </div>
          )}
          {error && !loading && (
            <div style={{textAlign:'center',color:'#94A3B8',padding:40}}>
              <i className="ti ti-file-off" style={{fontSize:56,display:'block',marginBottom:16,opacity:.4}}></i>
              <p style={{fontSize:14,marginBottom:16}}>Impossible de charger ce fichier</p>
              <button className="btn btn-primary btn-sm" onClick={() => {
                setError(false); setLoading(true)
                api.get(`/documents/${doc.id}/download/`, {responseType:'blob'})
                  .then(res => { const u=URL.createObjectURL(res.data); urlRef.current=u; setBlobUrl(u) })
                  .catch(() => setError(true)).finally(() => setLoading(false))
              }}><i className="ti ti-refresh"></i> Réessayer</button>
            </div>
          )}
          {!loading && !error && blobUrl && isPDF && (
            <iframe src={blobUrl} style={{width:'100%',height:'75vh',border:'none'}} title={doc.title} />
          )}
          {!loading && !error && blobUrl && isImage && (
            <div style={{padding:20,textAlign:'center'}}>
              <img src={blobUrl} alt={doc.title} style={{maxWidth:'100%',maxHeight:'72vh',objectFit:'contain',borderRadius:8,boxShadow:'0 4px 16px rgba(0,0,0,0.12)'}} />
            </div>
          )}
          {!loading && !error && blobUrl && isVideo && (
            <video controls style={{maxWidth:'100%',maxHeight:'72vh',borderRadius:8}}>
              <source src={blobUrl} />
            </video>
          )}
          {!loading && !error && blobUrl && !isPDF && !isImage && !isVideo && (
            <div style={{textAlign:'center',padding:60,color:'#94A3B8'}}>
              <i className="ti ti-file-description" style={{fontSize:64,display:'block',marginBottom:16,opacity:.4}}></i>
              <p style={{fontSize:14,marginBottom:20}}>{doc.file_name}</p>
              <button className="btn btn-primary" onClick={() => {const a=document.createElement('a');a.href=blobUrl;a.download=doc.file_name;a.click()}}>
                <i className="ti ti-download"></i> Télécharger</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── EDIT ─────────────────────────────────────────────────────────────────── */
function EditModal({ doc, onClose, onSuccess }) {
  const [form, setForm] = useState({ title:'', status:'active', folder:'' })
  const [loading, setLoading] = useState(false)
  const { data: folders } = useQuery({ queryKey:['folders-list'], queryFn:() => foldersAPI.list({}).then(r => r.data?.results||r.data||[]) })

  useEffect(() => {
    if (doc) setForm({ title:doc.title||'', status:doc.status||'active', folder:doc.folder?.id||doc.folder||'' })
  }, [doc?.id])

  if (!doc) return null

  const handleSave = async () => {
    if (!form.title.trim()) return toast.error('Le titre est requis')
    setLoading(true)
    try {
      await api.patch(`/documents/${doc.id}/`, {
        title:           form.title,
        status:          form.status,
        folder_id_write: form.folder ? parseInt(form.folder) : null,
      })
      onSuccess()
    } catch { toast.error('Erreur lors de la modification') }
    finally { setLoading(false) }
  }

  return (
    <Modal open={!!doc} onClose={onClose} title="Modifier le document"
      footer={<>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={loading}>
          <i className="ti ti-device-floppy"></i> {loading?'Enregistrement...':'Enregistrer'}</button>
      </>}>
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:16,padding:12,background:'#F8FAFC',borderRadius:8,border:'1px solid #E8E8E8'}}>
        <FileIcon type={doc.file_type} />
        <div>
          <div style={{fontSize:12,fontWeight:500,color:'#374151'}}>{doc.file_name}</div>
          <div style={{fontSize:11,color:'#94A3B8'}}>{doc.size_display}</div>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Titre du document</label>
        <input className="form-input" value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} />
      </div>
      <div className="two-col">
        <div className="form-group">
          <label className="form-label">Dossier</label>
          <select className="form-select" value={form.folder} onChange={e => setForm(f=>({...f,folder:e.target.value}))}>
            <option value="">Aucun dossier</option>
            {(Array.isArray(folders)?folders:folders?.results||[]).map(f=><option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Statut</label>
          <select className="form-select" value={form.status} onChange={e => setForm(f=>({...f,status:e.target.value}))}>
            <option value="active">Actif</option>
            <option value="review">En révision</option>
            <option value="archived">Archivé</option>
            <option value="draft">Brouillon</option>
          </select>
        </div>
      </div>
    </Modal>
  )
}

/* ── SHARE ────────────────────────────────────────────────────────────────── */
function ShareModal({ doc, onClose }) {
  const [tab,     setTab]     = useState('users')
  const [selUser, setSelUser] = useState('')
  const [perm,    setPerm]    = useState('read')
  const [loading, setLoading] = useState(false)

  const { data: users } = useQuery({
    queryKey: ['users-min'],
    queryFn:  () => api.get('/users/').then(r => r.data?.results||r.data||[]),
    enabled: !!doc,
  })

  if (!doc) return null
  const fileUrl   = doc.file_url || `http://localhost:8000/media/${doc.file}`
  const shareText = `📄 ${doc.title} — DocManager ISEEM`

  const handleShareUser = async () => {
    if (!selUser) return toast.error('Sélectionnez un utilisateur')
    setLoading(true)
    try {
      await documentsAPI.share(doc.id, { user_id:selUser, permission:perm })
      toast.success('Document partagé!'); setSelUser('')
    } catch { toast.error('Erreur lors du partage') }
    finally { setLoading(false) }
  }

  const T = (t) => ({ flex:1,padding:'8px 0',border:'none',cursor:'pointer',fontSize:12,fontWeight:500,
    borderBottom:`2px solid ${tab===t?'#1E6FD9':'transparent'}`,color:tab===t?'#1E6FD9':'#64748B',background:'transparent' })

  return (
    <Modal open={!!doc} onClose={onClose} title="Partager le document">
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:16,padding:12,background:'#F8FAFC',borderRadius:8,border:'1px solid #E8E8E8'}}>
        <FileIcon type={doc.file_type} />
        <div style={{flex:1}}>
          <div style={{fontWeight:600,fontSize:13,color:'#1A1A2E'}}>{doc.title}</div>
          <div style={{fontSize:11,color:'#94A3B8'}}>{doc.size_display}</div>
        </div>
      </div>
      <div style={{display:'flex',borderBottom:'1px solid #E8E8E8',marginBottom:16}}>
        <button style={T('users')}  onClick={() => setTab('users')}><i className="ti ti-users" style={{marginRight:5}}></i> Utilisateurs</button>
        <button style={T('email')}  onClick={() => setTab('email')}><i className="ti ti-mail" style={{marginRight:5}}></i> Email / Gmail</button>
        <button style={T('social')} onClick={() => setTab('social')}><i className="ti ti-share" style={{marginRight:5}}></i> Réseaux</button>
      </div>

      {tab === 'users' && (
        <div>
          <div className="form-group">
            <label className="form-label">Sélectionner un utilisateur</label>
            <select className="form-select" value={selUser} onChange={e => setSelUser(e.target.value)}>
              <option value="">-- Choisir un utilisateur --</option>
              {(Array.isArray(users)?users:users?.results||[]).map(u=>(
                <option key={u.id} value={u.id}>{u.full_name} ({u.email||u.username})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Permission</label>
            <div style={{display:'flex',gap:8}}>
              {[['read','Lecture','#1E6FD9'],['edit','Modification','#10B981'],['admin','Complet','#7C3AED']].map(([v,l,c])=>(
                <button key={v} onClick={() => setPerm(v)} style={{flex:1,padding:'7px 0',border:`2px solid ${perm===v?c:'#E2E8F0'}`,borderRadius:8,cursor:'pointer',fontSize:12,fontWeight:500,background:perm===v?c:'#fff',color:perm===v?'#fff':'#374151'}}>{l}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={handleShareUser} disabled={loading}>
            <i className="ti ti-send"></i> {loading?'Partage...':'Partager'}
          </button>
        </div>
      )}

      {tab === 'email' && <EmailTab doc={doc} shareText={shareText} />}

      {tab === 'social' && (
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {[
            {label:'WhatsApp',sub:'Partager via WhatsApp',bg:'#25D366',icon:'ti-brand-whatsapp',hover:'#F0FDF4',action:()=>window.open(`https://wa.me/?text=${encodeURIComponent(shareText+'\n'+fileUrl)}`,'_blank')},
            {label:'Gmail',sub:'Partager via Gmail',bg:'#EA4335',icon:'ti-brand-google',hover:'#FEF2F2',action:()=>window.open(`https://mail.google.com/mail/?view=cm&su=${encodeURIComponent(shareText)}&body=${encodeURIComponent(fileUrl)}`,'_blank')},
            {label:'Copier le lien',sub:"Copier l'URL",bg:'#1E6FD9',icon:'ti-link',hover:'#F8FAFC',action:()=>{navigator.clipboard.writeText(fileUrl);toast.success('Lien copié!')}},
          ].map(item=>(
            <button key={item.label} onClick={item.action}
              style={{display:'flex',alignItems:'center',gap:12,padding:'12px 16px',border:'1px solid #E8E8E8',borderRadius:10,cursor:'pointer',background:'#fff',width:'100%',transition:'.15s'}}
              onMouseEnter={e=>e.currentTarget.style.background=item.hover}
              onMouseLeave={e=>e.currentTarget.style.background='#fff'}>
              <div style={{width:36,height:36,borderRadius:'50%',background:item.bg,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                <i className={`ti ${item.icon}`} style={{color:'#fff',fontSize:20}}></i>
              </div>
              <div style={{flex:1,textAlign:'left'}}>
                <div style={{fontWeight:600,fontSize:13}}>{item.label}</div>
                <div style={{fontSize:11,color:'#94A3B8'}}>{item.sub}</div>
              </div>
              <i className="ti ti-chevron-right" style={{color:'#CBD5E1'}}></i>
            </button>
          ))}
        </div>
      )}
    </Modal>
  )
}

/* ── EMAIL TAB ────────────────────────────────────────────────────────────── */
function EmailTab({ doc, shareText }) {
  const [email,   setEmail]   = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const fileUrl = doc.file_url || `http://localhost:8000/media/${doc.file}`

  const handleSend = async () => {
    if (!email) return toast.error('Entrez une adresse email')
    setLoading(true)
    try {
      await api.post('/documents/send-email/', {
        to_email:  email,
        subject:   shareText,
        message:   message || `Je vous partage le document : ${doc.title}`,
        doc_title: doc.title,
        file_url:  fileUrl,
      })
      toast.success(`Email envoyé à ${email} !`)
      setEmail(''); setMessage('')
    } catch(e) {
      toast.error(e.response?.data?.detail || 'Erreur envoi email')
    } finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-group">
        <label className="form-label">Adresse email du destinataire</label>
        <div className="input-icon">
          <i className="ti ti-mail"></i>
          <input className="form-input" type="email" placeholder="exemple@gmail.com"
            value={email} onChange={e => setEmail(e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Message (optionnel)</label>
        <textarea className="form-input" rows={3} placeholder="Je vous partage ce document..."
          value={message} onChange={e => setMessage(e.target.value)} />
      </div>
      <div style={{display:'flex',gap:8}}>
        <button className="btn btn-primary" style={{flex:1,justifyContent:'center'}}
          onClick={handleSend} disabled={loading}>
          <i className="ti ti-send"></i> {loading?'Envoi...':'Envoyer l\'email'}
        </button>
        <button className="btn" style={{flex:1,justifyContent:'center',background:'#EA4335',color:'#fff',border:'none'}}
          onClick={() => window.open(`https://mail.google.com/mail/?view=cm&to=${email}&su=${encodeURIComponent(shareText)}`,'_blank')}>
          <i className="ti ti-brand-google"></i> Gmail
        </button>
      </div>
    </div>
  )
}

/* ── UPLOAD ───────────────────────────────────────────────────────────────── */
function UploadModal({ open, onClose, onSuccess }) {
  const { data: folders } = useQuery({ queryKey:['folders-list'], queryFn:() => foldersAPI.list({}).then(r=>r.data?.results||r.data||[]) })
  const [folderId, setFolderId] = useState('')
  const [fileType, setFileType] = useState('Document')
  const [files,    setFiles]    = useState([])
  const [loading,  setLoading]  = useState(false)
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop: accepted => setFiles(accepted), multiple:false })

  const handleUpload = async () => {
    if (!files[0]) return toast.error('Sélectionnez un fichier')
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('file', files[0]); fd.append('title', files[0].name.split('.')[0])
      if (folderId) fd.append('folder', folderId)
      await documentsAPI.upload(fd)
      onSuccess(); toast.success('Document importé!'); setFiles([]); setFolderId('')
    } catch { toast.error("Erreur lors de l'import") }
    finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nouveau dossier"
      footer={<>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary btn-sm" onClick={handleUpload} disabled={loading}>
          <i className="ti ti-upload"></i> {loading?'Import...':'Importer'}</button>
      </>}>
      <div className="two-col" style={{marginBottom:14}}>
        <div className="form-group" style={{marginBottom:0}}>
          <label className="form-label">Nom du dossier</label>
          <select className="form-select" value={folderId} onChange={e=>setFolderId(e.target.value)} style={{background:'#1E6FD9',color:'#fff',borderRadius:20}}>
            <option value="">Aucun</option>
            {(Array.isArray(folders)?folders:[]).map(f=><option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>
        <div className="form-group" style={{marginBottom:0}}>
          <label className="form-label">Type du fichier</label>
          <div style={{display:'flex',gap:5}}>
            {['Image','Vidéo','Document'].map(t=>(
              <button key={t} onClick={()=>setFileType(t)} className={`btn btn-sm ${fileType===t?'btn-primary':'btn-ghost'}`} style={{borderRadius:20,flex:1,fontSize:11}}>{t}</button>
            ))}
          </div>
        </div>
      </div>
      {files[0] ? (
        <div style={{border:'1px solid #E2E8F0',borderRadius:8,padding:'10px 14px',display:'flex',alignItems:'center',gap:10,background:'#F8FAFC'}}>
          <i className="ti ti-file" style={{fontSize:20,color:'#1E6FD9'}}></i>
          <div style={{flex:1}}>
            <div style={{fontSize:12,fontWeight:500}}>{files[0].name}</div>
            <div style={{fontSize:10,color:'#94A3B8'}}>{(files[0].size/(1024*1024)).toFixed(1)} MB</div>
          </div>
          <i className="ti ti-circle-check-filled" style={{color:'#10B981',fontSize:20}}></i>
          <span style={{fontSize:11,color:'#1E6FD9',cursor:'pointer'}} onClick={()=>setFiles([])}>Recharger</span>
        </div>
      ) : (
        <div {...getRootProps()} style={{border:`2px dashed ${isDragActive?'#1E6FD9':'#CBD5E1'}`,borderRadius:8,padding:32,textAlign:'center',cursor:'pointer',background:isDragActive?'#EFF6FF':'#F8FAFC'}}>
          <input {...getInputProps()} />
          <i className="ti ti-cloud-upload" style={{fontSize:36,color:'#94A3B8',display:'block',marginBottom:8}}></i>
          <p style={{fontSize:13,color:'#1E6FD9'}}>Glissez-Déposez ou <span style={{textDecoration:'underline'}}>parcourez</span></p>
        </div>
      )}
    </Modal>
  )
}

/* ── REQUEST ──────────────────────────────────────────────────────────────── */
function RequestModal({ open, onClose }) {
  const { data: folders } = useQuery({ queryKey:['folders-list'], queryFn:() => foldersAPI.list({}).then(r=>r.data?.results||r.data||[]) })
  const [form, setForm] = useState({ owner:'', folder:'', due_days:0, due_unit:'Jours', tags:'', note:'' })
  const [loading, setLoading] = useState(false)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const handleSubmit = async () => {
    setLoading(true)
    try {
      await api.post('/document-requests/', { owner:form.owner||null, folder:form.folder||null, due_days:form.due_days, tags:form.tags, note:form.note })
      toast.success('Requête envoyée!'); onClose()
      setForm({ owner:'', folder:'', due_days:0, due_unit:'Jours', tags:'', note:'' })
    } catch { toast.error('Erreur') }
    finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Demander un document"
      footer={<>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={loading}>Requête</button>
      </>}>
      <div className="two-col" style={{marginBottom:14}}>
        <div className="form-group" style={{marginBottom:0}}>
          <label className="form-label" style={{color:'#1E6FD9',fontWeight:600}}>Propriétaire</label>
          <input className="form-input" placeholder="Nom du propriétaire" value={form.owner} onChange={e=>set('owner',e.target.value)} />
        </div>
        <div className="form-group" style={{marginBottom:0}}>
          <label className="form-label" style={{color:'#1E6FD9',fontWeight:600}}>Dossier</label>
          <select className="form-select" value={form.folder} onChange={e=>set('folder',e.target.value)} style={{background:form.folder?'#1E6FD9':'#fff',color:form.folder?'#fff':'#374151',borderRadius:20}}>
            <option value="">Sélectionner</option>
            {(Array.isArray(folders)?folders:[]).map(f=><option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>
      </div>
      <div className="two-col" style={{marginBottom:14}}>
        <div className="form-group" style={{marginBottom:0}}>
          <label className="form-label" style={{color:'#1E6FD9',fontWeight:600}}>Date d'échéance</label>
          <div style={{display:'flex',gap:6}}>
            <input type="number" className="form-input" style={{width:70}} value={form.due_days} onChange={e=>set('due_days',e.target.value)} min={0} />
            <select className="form-select" value={form.due_unit} onChange={e=>set('due_unit',e.target.value)}>
              <option>Jours</option><option>Semaines</option><option>Mois</option>
            </select>
          </div>
        </div>
        <div className="form-group" style={{marginBottom:0}}>
          <label className="form-label" style={{color:'#1E6FD9',fontWeight:600}}>Étiquettes</label>
          <input className="form-input" placeholder="tag1, tag2..." value={form.tags} onChange={e=>set('tags',e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label" style={{color:'#1E6FD9',fontWeight:600}}>Note</label>
        <textarea className="form-input" rows={4} style={{resize:'vertical'}} value={form.note} onChange={e=>set('note',e.target.value)} />
      </div>
    </Modal>
  )
}

/* ── ADD URL ──────────────────────────────────────────────────────────────── */
function AddURLModal({ open, onClose, onSuccess }) {
  const { data: folders } = useQuery({ queryKey:['folders-list'], queryFn:() => foldersAPI.list({}).then(r=>r.data?.results||r.data||[]) })
  const [form, setForm] = useState({ url:'', file_name:'', folder:'', file_type:'Document' })
  const [loading, setLoading] = useState(false)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const handleSubmit = async () => {
    if (!form.url) return toast.error('URL requise')
    if (!form.file_name) return toast.error('Nom du fichier requis')
    setLoading(true)
    try {
      await api.post('/documents/', {
        title:      form.file_name,
        source_url: form.url,
        folder:     form.folder ? parseInt(form.folder) : null,
        status:     'active',
      })
      toast.success('URL ajoutée!'); onSuccess()
      setForm({ url:'', file_name:'', folder:'', file_type:'Document' })
    } catch(e) {
      toast.error(e.response?.data?.detail || "Erreur lors de l'ajout")
    } finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Ajouter URL"
      footer={<>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={loading}>Ajouter</button>
      </>}>
      <div className="two-col" style={{marginBottom:14}}>
        <div className="form-group" style={{marginBottom:0}}>
          <label className="form-label" style={{color:'#1E6FD9',fontWeight:600}}>URL</label>
          <input className="form-input" placeholder="https://..." value={form.url} onChange={e=>set('url',e.target.value)} />
        </div>
        <div className="form-group" style={{marginBottom:0}}>
          <label className="form-label" style={{color:'#1E6FD9',fontWeight:600}}>Nom du fichier</label>
          <input className="form-input" placeholder="nom_fichier.pdf" value={form.file_name} onChange={e=>set('file_name',e.target.value)} />
        </div>
      </div>
      <div className="two-col">
        <div className="form-group" style={{marginBottom:0}}>
          <label className="form-label" style={{color:'#1E6FD9',fontWeight:600}}>Dossier</label>
          <select className="form-select" value={form.folder} onChange={e=>set('folder',e.target.value)} style={{background:form.folder?'#1E6FD9':'#fff',color:form.folder?'#fff':'#374151',borderRadius:20}}>
            <option value="">Sélectionner</option>
            {(Array.isArray(folders)?folders:[]).map(f=><option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>
        <div className="form-group" style={{marginBottom:0}}>
          <label className="form-label" style={{color:'#1E6FD9',fontWeight:600}}>Type</label>
          <div style={{display:'flex',gap:5}}>
            {['Image','Vidéo','Document'].map(t=>(
              <button key={t} onClick={()=>set('file_type',t)} className={`btn btn-sm ${form.file_type===t?'btn-primary':'btn-ghost'}`} style={{borderRadius:20,flex:1,fontSize:11}}>{t}</button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}
