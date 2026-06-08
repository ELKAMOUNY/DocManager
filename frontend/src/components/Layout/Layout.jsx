import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

const PAGE_TITLES = {
  '/dashboard':  'Tableau de bord',
  '/documents':  'Gestion des Documents',
  '/folders':    'Gestion des Dossiers',
  '/users':      'Gestion des Utilisateurs',
  '/audit':      'Journal d\'Activité',
  '/profile':    'Mon Profil',
  '/settings':   'Paramètres',
}

export default function Layout() {
  const location = useLocation()
  const title    = PAGE_TITLES[location.pathname] || 'DocManager'

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <Header title={title} />
        <div className="main-content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
