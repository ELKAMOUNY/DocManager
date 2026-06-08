import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { usersAPI } from '../../api/endpoints'
import Pagination from '../../components/common/Pagination'
import Loading from '../../components/common/Loading'
import Modal from '../../components/common/Modal'

const ROLE_COLORS = { admin:'#7C3AED', manager:'#1E40AF', user:'#475569' }
const ROLE_BG     = { admin:'#EDE9FE', manager:'#DBEAFE', user:'#F1F5F9'  }
const AVATAR_COLORS = ['#7F77DD','#1D9E75','#D85A30','#185FA5','#D4537E','#BA7517','#639922']

export default function Users() {
  const qc = useQueryClient()
  const [page,    setPage]    = useState(1)
  const [search,  setSearch]  = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, search, roleFilter],
    queryFn: () => usersAPI.list({ page, search, role: roleFilter||undefined, page_size: 10 }).then(r => r.data),
  })

  const { data: stats } = useQuery({
    queryKey: ['user-stats'],
    queryFn: () => usersAPI.stats().then(r => r.data),
  })

  const toggleMut = useMutation({
    mutationFn: (id) => usersAPI.toggleActive(id),
    onSuccess: () => { qc.invalidateQueries(['users']); toast.success('Statut mis à jour') },
  })

  const deleteMut = useMutation({
    mutationFn: (id) => usersAPI.delete(id),
    onSuccess: () => { qc.invalidateQueries(['users']); toast.success('Utilisateur supprimé') },
  })

  return (
    <div>
      <div className="three-col" style={{marginBottom:14}}>
        {[
          { label:'Total utilisateurs', value: stats?.total || 0, icon:'ti-users',        bg:'#EFF6FF', c:'#1E6FD9' },
          { label:'Actifs',             value: stats?.actifs || 0, icon:'ti-user-check',   bg:'#F0FDF4', c:'#10B981' },
          { label:'Administrateurs',    value: stats?.by_role?.find(r=>r.role==='admin')?.count||0, icon:'ti-shield-check', bg:'#EDE9FE', c:'#7C3AED' },
        ].map((s,i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{background:s.bg}}><i className={`ti ${s.icon}`} style={{color:s.c}}></i></div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-box">
              <i className="ti ti-search"></i>
              <input placeholder="Chercher un utilisateur..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} />
            </div>
            <select className="filter-btn" value={roleFilter} onChange={e=>{setRoleFilter(e.target.value);setPage(1)}}>
              <option value="">Tous les rôles</option>
              <option value="admin">Administrateur</option>
              <option value="manager">Manager</option>
              <option value="user">Utilisateur</option>
            </select>
          </div>
          <div className="toolbar-right">
            <button className="btn btn-outline btn-sm"><i className="ti ti-download"></i> Exporter</button>
            <button className="btn btn-primary btn-sm" onClick={()=>setShowCreate(true)}>
              <i className="ti ti-user-plus"></i> Ajouter
            </button>
          </div>
        </div>

        {isLoading ? <Loading /> : (
          <>
          <div className="table-wrap">
            <table className="dm-table">
              <thead><tr>
                <th style={{width:40}}><input type="checkbox" style={{accentColor:'#1E6FD9'}} /></th>
                <th>Utilisateur</th><th>Email</th><th>Rôle</th>
                <th>Département</th><th>Statut</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {(data?.results || []).map((u, idx) => (
                  <tr key={u.id}>
                    <td><input type="checkbox" style={{accentColor:'#1E6FD9'}} /></td>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:9}}>
                        <div className="avatar" style={{width:34,height:34,fontSize:11,background:AVATAR_COLORS[idx%7]}}>{u.initials}</div>
                        <div>
                          <div style={{fontWeight:500,fontSize:12,color:'#1A1A2E'}}>{u.full_name}</div>
                          <div style={{fontSize:10,color:'#94A3B8'}}>@{u.username}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{fontSize:11,color:'#64748B'}}>{u.email}</td>
                    <td>
                      <span className="badge" style={{background:ROLE_BG[u.role]||'#F1F5F9',color:ROLE_COLORS[u.role]||'#475569'}}>
                        {u.role==='admin'?'Administrateur':u.role==='manager'?'Manager':'Utilisateur'}
                      </span>
                    </td>
                    <td style={{color:'#64748B',fontSize:11}}>{u.department||'—'}</td>
                    <td>
                      <span className={`badge ${u.is_active?'badge-green':'badge-red'}`}>
                        {u.is_active?'Actif':'Inactif'}
                      </span>
                    </td>
                    <td>
                      <div className="act-btns">
                        <button className="act-btn" title={u.is_active?'Désactiver':'Activer'} onClick={()=>toggleMut.mutate(u.id)}>
                          <i className={`ti ${u.is_active?'ti-user-off':'ti-user-check'}`}></i>
                        </button>
                        <button className="act-btn" title="Modifier"><i className="ti ti-edit"></i></button>
                        <button className="act-btn delete" title="Supprimer" onClick={()=>{if(window.confirm('Supprimer ?'))deleteMut.mutate(u.id)}}>
                          <i className="ti ti-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={data?.total_pages||1} onPage={setPage} />
          </>
        )}
      </div>

      <CreateUserModal open={showCreate} onClose={()=>setShowCreate(false)}
        onSuccess={()=>{setShowCreate(false);qc.invalidateQueries(['users']);toast.success('Utilisateur créé!')}} />
    </div>
  )
}

function CreateUserModal({ open, onClose, onSuccess }) {
  const [form, setForm] = useState({ username:'', first_name:'', last_name:'', email:'', role:'user', department:'', password:'', password2:'' })
  const [loading, setLoading] = useState(false)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const handleSubmit = async () => {
    if (!form.username || !form.password) return toast.error('Champs requis manquants')
    if (form.password !== form.password2) return toast.error('Mots de passe différents')
    setLoading(true)
    try {
      await usersAPI.create(form)
      onSuccess()
      setForm({ username:'', first_name:'', last_name:'', email:'', role:'user', department:'', password:'', password2:'' })
    } catch(e) {
      const msg = Object.values(e.response?.data||{})[0]?.[0] || 'Erreur création'
      toast.error(msg)
    } finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nouvel utilisateur"
      footer={<>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={loading}>
          {loading?'Création...':'Créer'}
        </button>
      </>}>
      <div className="two-col">
        <div className="form-group"><label className="form-label">Prénom</label><input className="form-input" value={form.first_name} onChange={e=>set('first_name',e.target.value)} /></div>
        <div className="form-group"><label className="form-label">Nom</label><input className="form-input" value={form.last_name} onChange={e=>set('last_name',e.target.value)} /></div>
      </div>
      <div className="form-group"><label className="form-label">Nom d'utilisateur *</label><input className="form-input" value={form.username} onChange={e=>set('username',e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={form.email} onChange={e=>set('email',e.target.value)} /></div>
      <div className="two-col">
        <div className="form-group"><label className="form-label">Rôle</label>
          <select className="form-select" value={form.role} onChange={e=>set('role',e.target.value)}>
            <option value="user">Utilisateur</option><option value="manager">Manager</option><option value="admin">Admin</option>
          </select>
        </div>
        <div className="form-group"><label className="form-label">Département</label><input className="form-input" value={form.department} onChange={e=>set('department',e.target.value)} /></div>
      </div>
      <div className="two-col">
        <div className="form-group"><label className="form-label">Mot de passe *</label><input className="form-input" type="password" value={form.password} onChange={e=>set('password',e.target.value)} /></div>
        <div className="form-group"><label className="form-label">Confirmer *</label><input className="form-input" type="password" value={form.password2} onChange={e=>set('password2',e.target.value)} /></div>
      </div>
    </Modal>
  )
}
