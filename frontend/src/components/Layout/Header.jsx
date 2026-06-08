import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

export default function Header({ title }) {
  const navigate = useNavigate()
  const user     = useAuthStore(s => s.user)

  return (
    <div className="header">
      <h1 className="header-title">{title}</h1>
      <div className="header-actions">
        <button className="header-btn" title="Aide"><i className="ti ti-help"></i></button>
        <button className="header-btn" title="Notifications"><i className="ti ti-bell"></i></button>
        <div className="header-user" onClick={() => navigate('/profile')}>
          <div className="header-avatar">{user?.initials || 'U'}</div>
          <div>
            <div style={{fontSize:12,fontWeight:500,color:'#1A1A2E'}}>{user?.full_name || 'Utilisateur'}</div>
            <div style={{fontSize:10,color:'#64748B'}}>{user?.role === 'admin' ? 'Administrateur' : user?.role === 'manager' ? 'Manager' : 'Utilisateur'}</div>
          </div>
          <i className="ti ti-chevron-down" style={{fontSize:12,color:'#64748B'}}></i>
        </div>
      </div>
    </div>
  )
}
