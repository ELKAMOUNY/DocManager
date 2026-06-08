import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuthStore } from '../../store/authStore'
import LogoSVG from '../../components/Layout/LogoSVG'

export default function Login() {
  const navigate  = useNavigate()
  const login     = useAuthStore(s => s.login)
  const [form, setForm]     = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.username || !form.password) return toast.error('Remplissez tous les champs.')
    setLoading(true)
    try {
      await login(form.username, form.password)
      toast.success('Connexion réussie!')
      navigate('/dashboard')
    } catch {
      toast.error('Identifiants incorrects.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo"><LogoSVG size={64} /></div>
        <h2 className="login-title">Bienvenue</h2>
        <p className="login-sub">Connectez-vous à votre espace DocManager</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nom d'utilisateur</label>
            <div className="input-icon">
              <i className="ti ti-user"></i>
              <input className="form-input" type="text" placeholder="ex: admin"
                value={form.username} onChange={e => setForm(f => ({...f, username: e.target.value}))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <div className="input-icon" style={{position:'relative'}}>
              <i className="ti ti-lock"></i>
              <input className="form-input" type={showPass ? 'text' : 'password'}
                placeholder="••••••••" value={form.password}
                onChange={e => setForm(f => ({...f, password: e.target.value}))} />
              <button type="button" onClick={() => setShowPass(v=>!v)}
                style={{position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',color:'#94A3B8'}}>
                <i className={`ti ${showPass ? 'ti-eye-off' : 'ti-eye'}`}></i>
              </button>
            </div>
          </div>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
            <label style={{display:'flex',alignItems:'center',gap:6,fontSize:12,color:'#64748B',cursor:'pointer'}}>
              <input type="checkbox" style={{accentColor:'#1E6FD9'}} /> Se souvenir de moi
            </label>
            <a href="#" style={{fontSize:12,color:'#1E6FD9'}}>Mot de passe oublié ?</a>
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}
            style={{width:'100%',justifyContent:'center',padding:'11px',fontSize:14}}>
            {loading ? <><i className="ti ti-loader-2" style={{animation:'spin 1s linear infinite'}}></i> Connexion...</>
                     : <><i className="ti ti-login"></i> Se connecter</>}
          </button>
        </form>
        <div className="login-footer" style={{marginTop:20}}>
          Problème ? <a href="#">Contacter l'administrateur</a>
        </div>
      </div>
    </div>
  )
}
