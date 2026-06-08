import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../../store/authStore'
import { authAPI } from '../../api/endpoints'
import LogoSVG from '../../components/Layout/LogoSVG'

export default function Profile() {
  const { user, updateUser } = useAuthStore()
  const [form, setForm] = useState({
    first_name: user?.first_name||'', last_name: user?.last_name||'',
    email: user?.email||'', phone: user?.phone||'', department: user?.department||'', bio: user?.bio||''
  })
  const [pwForm, setPwForm] = useState({ old_password:'', new_password:'', new_password2:'' })
  const [saving, setSaving] = useState(false)
  const [savingPw, setSavingPw] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      const { data } = await authAPI.updateMe(form)
      updateUser({...user, ...form})
      toast.success('Profil mis à jour!')
    } catch { toast.error('Erreur mise à jour') }
    finally { setSaving(false) }
  }

  const handleChangePw = async () => {
    if (!pwForm.old_password || !pwForm.new_password) return toast.error('Remplissez tous les champs')
    if (pwForm.new_password !== pwForm.new_password2) return toast.error('Mots de passe différents')
    setSavingPw(true)
    try {
      await authAPI.changePassword(pwForm)
      toast.success('Mot de passe modifié!')
      setPwForm({ old_password:'', new_password:'', new_password2:'' })
    } catch(e) { toast.error(e.response?.data?.old_password?.[0] || 'Erreur') }
    finally { setSavingPw(false) }
  }

  return (
    <div className="two-col" style={{alignItems:'start'}}>
      {/* Carte profil */}
      <div>
        <div className="card" style={{overflow:'hidden'}}>
          <div className="profile-header">
            <div style={{position:'relative'}}>
              <div className="profile-avatar">{user?.initials||'U'}</div>
              <button style={{position:'absolute',bottom:0,right:0,width:22,height:22,borderRadius:'50%',background:'#1E6FD9',border:'2px solid #fff',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <i className="ti ti-camera" style={{fontSize:11,color:'#fff'}}></i>
              </button>
            </div>
            <div>
              <div className="profile-name">{user?.full_name||'Utilisateur'}</div>
              <div className="profile-role">{user?.role==='admin'?'Administrateur':user?.role==='manager'?'Manager':'Utilisateur'} · {user?.department||'—'}</div>
              <div style={{display:'flex',gap:6,marginTop:8}}>
                <span className="badge" style={{background:'rgba(255,255,255,0.15)',color:'#fff',fontSize:9}}>
                  <i className="ti ti-map-pin" style={{fontSize:10}}></i> El Jadida
                </span>
              </div>
            </div>
          </div>
          <div className="card-body">
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:14}}>
              <div style={{background:'#F8FAFC',borderRadius:8,padding:12,textAlign:'center'}}>
                <div style={{fontSize:20,fontWeight:700,color:'#1E6FD9'}}>—</div>
                <div style={{fontSize:10,color:'#94A3B8'}}>Documents</div>
              </div>
              <div style={{background:'#F8FAFC',borderRadius:8,padding:12,textAlign:'center'}}>
                <div style={{fontSize:20,fontWeight:700,color:'#10B981'}}>—</div>
                <div style={{fontSize:10,color:'#94A3B8'}}>Partagés</div>
              </div>
            </div>
            <table style={{width:'100%',fontSize:11,borderCollapse:'collapse'}}>
              {[
                ['ti-mail','Email',user?.email||'—'],
                ['ti-phone','Tél.',user?.phone||'—'],
                ['ti-building','Dept.',user?.department||'—'],
                ['ti-shield','Rôle',user?.role||'—'],
              ].map(([ic,label,val],i) => (
                <tr key={i}>
                  <td style={{padding:'5px 0',color:'#94A3B8',width:80}}>
                    <i className={`ti ${ic}`} style={{fontSize:12,marginRight:4,verticalAlign:-2}}></i>{label}
                  </td>
                  <td style={{color:'#374151',fontWeight:500}}>{val}</td>
                </tr>
              ))}
            </table>
          </div>
        </div>
      </div>

      {/* Formulaires */}
      <div>
        <div className="card">
          <div className="card-body">
            <p className="card-title"><i className="ti ti-user-edit" style={{color:'#1E6FD9',marginRight:6}}></i>Modifier le profil</p>
            <div className="two-col">
              <div className="form-group"><label className="form-label">Prénom</label><input className="form-input" value={form.first_name} onChange={e=>setForm(f=>({...f,first_name:e.target.value}))} /></div>
              <div className="form-group"><label className="form-label">Nom</label><input className="form-input" value={form.last_name} onChange={e=>setForm(f=>({...f,last_name:e.target.value}))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Email</label>
              <div className="input-icon"><i className="ti ti-mail"></i>
                <input className="form-input" type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} />
              </div>
            </div>
            <div className="form-group"><label className="form-label">Téléphone</label>
              <div className="input-icon"><i className="ti ti-phone"></i>
                <input className="form-input" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} />
              </div>
            </div>
            <div className="form-group"><label className="form-label">Département</label>
              <input className="form-input" value={form.department} onChange={e=>setForm(f=>({...f,department:e.target.value}))} />
            </div>
            <div style={{display:'flex',justifyContent:'flex-end',gap:8}}>
              <button className="btn btn-ghost btn-sm">Annuler</button>
              <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                <i className="ti ti-device-floppy"></i> {saving?'Enregistrement...':'Enregistrer'}
              </button>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <p className="card-title"><i className="ti ti-lock" style={{color:'#1E6FD9',marginRight:6}}></i>Changer le mot de passe</p>
            {['old_password','new_password','new_password2'].map((k,i) => (
              <div key={k} className="form-group">
                <label className="form-label">{['Mot de passe actuel','Nouveau mot de passe','Confirmer'][i]}</label>
                <div className="input-icon"><i className="ti ti-lock"></i>
                  <input className="form-input" type="password" placeholder="••••••••" value={pwForm[k]} onChange={e=>setPwForm(f=>({...f,[k]:e.target.value}))} />
                </div>
              </div>
            ))}
            <button className="btn btn-primary btn-sm" onClick={handleChangePw} disabled={savingPw}>
              <i className="ti ti-key"></i> {savingPw?'Mise à jour...':'Mettre à jour'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
