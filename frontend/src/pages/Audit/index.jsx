import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { auditAPI } from '../../api/endpoints'
import Pagination from '../../components/common/Pagination'
import Loading from '../../components/common/Loading'
import { formatDate } from '../../utils/helpers'

const ACTION_BADGES = {
  login:          { label:'Connexion',       cls:'badge-blue'   },
  logout:         { label:'Déconnexion',     cls:'badge-gray'   },
  upload:         { label:'Import',          cls:'badge-blue'   },
  download:       { label:'Téléchargement',  cls:'badge-green'  },
  view:           { label:'Consultation',    cls:'badge-gray'   },
  edit:           { label:'Modification',    cls:'badge-amber'  },
  delete:         { label:'Suppression',     cls:'badge-red'    },
  share:          { label:'Partage',         cls:'badge-purple' },
  folder_create:  { label:'Dossier créé',    cls:'badge-green'  },
  user_create:    { label:'User créé',       cls:'badge-purple' },
  password_change:{ label:'Mot de passe',    cls:'badge-amber'  },
}
const ACTION_ICONS = {
  login:'ti-login', logout:'ti-logout', upload:'ti-upload', download:'ti-download',
  view:'ti-eye', edit:'ti-edit', delete:'ti-trash', share:'ti-share',
  folder_create:'ti-folder-plus', user_create:'ti-user-plus', password_change:'ti-key',
}

const AVATAR_COLORS = ['#7F77DD','#1D9E75','#D85A30','#185FA5','#D4537E','#BA7517']

export default function Audit() {
  const [page,       setPage]       = useState(1)
  const [action,     setAction]     = useState('')
  const [search,     setSearch]     = useState('')
  const [dateFrom,   setDateFrom]   = useState('')
  const [dateTo,     setDateTo]     = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['audit', page, action, search, dateFrom, dateTo],
    queryFn: () => auditAPI.list({ page, action:action||undefined, search, date_from:dateFrom||undefined, date_to:dateTo||undefined, page_size:15 }).then(r => r.data),
  })

  const { data: summary } = useQuery({
    queryKey: ['audit-summary'],
    queryFn: () => auditAPI.summary().then(r => r.data),
  })

  return (
    <div>
      <div className="three-col" style={{marginBottom:14}}>
        {[
          { label:'Total actions', value: summary?.total||0, icon:'ti-activity',  bg:'#EFF6FF', c:'#1E6FD9' },
          { label:'Imports',       value: summary?.by_action?.find(a=>a.action==='upload')?.count||0, icon:'ti-upload', bg:'#F0FDF4', c:'#10B981' },
          { label:'Suppressions',  value: summary?.by_action?.find(a=>a.action==='delete')?.count||0, icon:'ti-trash',  bg:'#FEF2F2', c:'#EF4444' },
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
              <input placeholder="Chercher dans les logs..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} />
            </div>
            <select className="filter-btn" value={action} onChange={e=>{setAction(e.target.value);setPage(1)}}>
              <option value="">Toutes les actions</option>
              {Object.entries(ACTION_BADGES).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div className="toolbar-right">
            <input type="date" className="filter-btn" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} style={{cursor:'pointer'}} />
            <input type="date" className="filter-btn" value={dateTo}   onChange={e=>setDateTo(e.target.value)}   style={{cursor:'pointer'}} />
            <button className="btn btn-outline btn-sm"><i className="ti ti-file-export"></i> CSV</button>
          </div>
        </div>

        {isLoading ? <Loading /> : (
          <>
          <div className="table-wrap">
            <table className="dm-table">
              <thead><tr>
                <th>ID</th><th>Utilisateur</th><th>Action</th>
                <th>Document</th><th>Détails</th><th>IP</th><th>Date & Heure</th>
              </tr></thead>
              <tbody>
                {(data?.results||[]).map((log,i) => {
                  const badge = ACTION_BADGES[log.action] || { label:log.action, cls:'badge-gray' }
                  const icon  = ACTION_ICONS[log.action]  || 'ti-activity'
                  return (
                    <tr key={log.id}>
                      <td style={{color:'#94A3B8',fontSize:11,fontFamily:'monospace'}}>#{log.id}</td>
                      <td>
                        {log.user ? (
                          <div style={{display:'flex',alignItems:'center',gap:7}}>
                            <div className="avatar" style={{width:26,height:26,fontSize:9,background:AVATAR_COLORS[i%6]}}>
                              {log.user.initials}
                            </div>
                            <span style={{fontSize:11,fontWeight:500}}>{log.user.full_name}</span>
                          </div>
                        ) : <span style={{color:'#94A3B8',fontSize:11}}>—</span>}
                      </td>
                      <td>
                        <span className={`badge ${badge.cls}`}>
                          <i className={`ti ${icon}`} style={{fontSize:11}}></i> {badge.label}
                        </span>
                      </td>
                      <td style={{fontSize:11,maxWidth:160,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',color:'#374151'}}>
                        {log.document_title || '—'}
                      </td>
                      <td style={{fontSize:11,color:'#64748B',maxWidth:140,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                        {log.details||'—'}
                      </td>
                      <td style={{fontSize:10,color:'#94A3B8',fontFamily:'monospace'}}>{log.ip_address||'—'}</td>
                      <td style={{fontSize:11,color:'#64748B',whiteSpace:'nowrap'}}>{log.timestamp?.slice(0,16).replace('T',' ')}</td>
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
    </div>
  )
}
