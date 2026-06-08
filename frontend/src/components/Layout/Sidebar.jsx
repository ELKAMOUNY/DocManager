import { useNavigate, useLocation } from 'react-router-dom'
import LogoSVG from './LogoSVG'
import { useAuthStore } from '../../store/authStore'

const NAV_ITEMS = [
  { path: '/dashboard',  icon: 'ti-layout-dashboard', label: 'Accueil' },
  { path: '/documents',  icon: 'ti-files',             label: 'Docs'    },
  { path: '/folders',    icon: 'ti-folder',            label: 'Dossiers'},
  { path: '/users',      icon: 'ti-users',             label: 'Users'   },
  { path: '/audit',      icon: 'ti-history',           label: 'Audit'   },
  { path: '/profile',    icon: 'ti-user-circle',       label: 'Profil'  },
  { path: '/settings',   icon: 'ti-settings',          label: 'Config'  },
]

export default function Sidebar() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const logout    = useAuthStore(s => s.logout)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="sidebar">
      <div className="sidebar-logo" onClick={() => navigate('/dashboard')}>
        <LogoSVG size={40} />
      </div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <button
            key={item.path}
            className={`sidebar-btn ${location.pathname === item.path ? 'active' : ''}`}
            title={item.label}
            onClick={() => navigate(item.path)}
          >
            <i className={`ti ${item.icon}`}></i>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-spacer" />
      <button className="sidebar-btn" title="Déconnexion" onClick={handleLogout}>
        <i className="ti ti-logout"></i>
        <span>Sortir</span>
      </button>
    </div>
  )
}
