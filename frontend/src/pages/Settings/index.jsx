import { useState } from 'react'
import toast from 'react-hot-toast'

export default function Settings() {
  const [toggles, setToggles] = useState({
    notif_upload:true, notif_review:true, notif_activity:false,
    notif_weekly:true, notif_storage:false,
    sec_2fa:false, sec_session:true, sec_log:true,
  })
  const toggle = (k) => setToggles(t => ({...t,[k]:!t[k]}))

  return (
    <div className="two-col" style={{alignItems:'start'}}>
      <div>
        <div className="card">
          <div className="card-body">
            <p className="card-title"><i className="ti ti-building" style={{color:'#1E6FD9',marginRight:6}}></i>Paramètres généraux</p>
            <div className="form-group"><label className="form-label">Nom de l'organisation</label>
              <input className="form-input" defaultValue="ISEEM — Institut Spécialisé El Jadida" />
            </div>
            <div className="form-group"><label className="form-label">Langue</label>
              <select className="form-select"><option>Français</option><option>Arabe</option><option>English</option></select>
            </div>
            <div className="form-group"><label className="form-label">Fuseau horaire</label>
              <select className="form-select"><option>Africa/Casablanca (UTC+1)</option></select>
            </div>
            <div className="form-group"><label className="form-label">Format de date</label>
              <select className="form-select"><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option></select>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => toast.success('Paramètres enregistrés!')}>
              <i className="ti ti-device-floppy"></i> Enregistrer
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <p className="card-title"><i className="ti ti-database" style={{color:'#1E6FD9',marginRight:6}}></i>Stockage</p>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:6}}>
              <span>Utilisé : <strong>4.2 Mo</strong></span>
              <span style={{color:'#64748B'}}>Total : 50 Mo</span>
            </div>
            <div className="progress" style={{height:8,marginBottom:10}}>
              <div className="progress-bar" style={{width:'8%'}}></div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,fontSize:10}}>
              {[['ti-file-type-pdf','PDF','2.1 Mo','#FEE2E2','#DC2626'],
                ['ti-file-type-doc','Word','1.2 Mo','#DBEAFE','#1E40AF'],
                ['ti-video','Vidéo','0.9 Mo','#FEF3C7','#92400E']].map(([ic,label,size,bg,c],i) => (
                <div key={i} style={{background:bg,borderRadius:6,padding:8,textAlign:'center'}}>
                  <i className={`ti ${ic}`} style={{color:c,fontSize:16}}></i>
                  <div style={{fontWeight:600,color:'#1A1A2E',marginTop:2}}>{size}</div>
                  <div style={{color:'#94A3B8'}}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="card">
          <div className="card-body">
            <p className="card-title"><i className="ti ti-bell" style={{color:'#1E6FD9',marginRight:6}}></i>Notifications</p>
            {[
              ['notif_upload',   'Nouveaux documents',    'Notifier à chaque import'],
              ['notif_review',   'Révisions en attente',  'Rappel quotidien'],
              ['notif_activity', 'Activité utilisateurs', 'Connexions et actions'],
              ['notif_weekly',   'Rapport hebdomadaire',  'Résumé par email'],
              ['notif_storage',  'Alertes stockage',      'À 80% de capacité'],
            ].map(([k,p,s]) => (
              <div key={k} className="settings-item">
                <div className="settings-info"><p>{p}</p><span>{s}</span></div>
                <button className={`toggle ${toggles[k]?'on':'off'}`} onClick={() => toggle(k)}></button>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <p className="card-title"><i className="ti ti-shield-check" style={{color:'#1E6FD9',marginRight:6}}></i>Sécurité</p>
            {[
              ['sec_2fa',     'Double authentification', 'Sécurité renforcée'],
              ['sec_session', 'Session auto-expiration', 'Déconnexion après 8h'],
              ['sec_log',     'Journal d\'accès',        'Enregistrer toutes les actions'],
            ].map(([k,p,s]) => (
              <div key={k} className="settings-item">
                <div className="settings-info"><p>{p}</p><span>{s}</span></div>
                <button className={`toggle ${toggles[k]?'on':'off'}`} onClick={() => toggle(k)}></button>
              </div>
            ))}
            <div className="settings-item" style={{borderBottom:'none'}}>
              <div className="settings-info"><p>Expiration mot de passe</p><span>Tous les N jours</span></div>
              <select className="form-select" style={{width:'auto',fontSize:11,padding:'4px 8px'}}>
                <option>30 jours</option><option>60 jours</option><option selected>90 jours</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
