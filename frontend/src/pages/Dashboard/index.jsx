import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { documentsAPI } from '../../api/endpoints'
import { formatDate, getFileIcon, fileSizeDisplay } from '../../utils/helpers'
import Loading from '../../components/common/Loading'
import FileIcon from '../../components/common/FileIcon'

const CHART_DATA = [
  {m:'Jan',h:45},{m:'Fév',h:62},{m:'Mar',h:38},{m:'Avr',h:75},
  {m:'Mai',h:55},{m:'Jun',h:88},{m:'Jul',h:42},{m:'Aoû',h:67},{m:'Sep',h:50},{m:'Oct',h:30}
]

const ACTIVITY = [
  {icon:'ti-upload',   bg:'#EFF6FF', c:'#1E6FD9', text:'Rapport_Q3_2025.pdf importé',       sub:'Ahmed M. · il y a 12 min'},
  {icon:'ti-edit',     bg:'#F0FDF4', c:'#10B981', text:'Contrat_prestataire.docx modifié',  sub:'Chaïma R. · il y a 35 min'},
  {icon:'ti-download', bg:'#FFF7ED', c:'#F59E0B', text:'Logo_entreprise.jpg téléchargé',    sub:'Driss M. · il y a 1h'},
  {icon:'ti-trash',    bg:'#FEF2F2', c:'#EF4444', text:'Ancien_contrat.pdf supprimé',        sub:'Miloud E. · il y a 3h'},
  {icon:'ti-user-plus',bg:'#F5F3FF', c:'#7C3AED', text:'Nouveau utilisateur ajouté',        sub:'Miloud E. · il y a 5h'},
]

export default function Dashboard() {
  const navigate = useNavigate()
  const { data: stats, isLoading } = useQuery({
    queryKey: ['doc-stats'],
    queryFn: () => documentsAPI.stats().then(r => r.data),
  })
  const { data: docs } = useQuery({
    queryKey: ['recent-docs'],
    queryFn: () => documentsAPI.list({ ordering: '-created_at', page_size: 5 }).then(r => r.data),
  })

  const totalSizeMo = stats ? (stats.total_size / (1024*1024)).toFixed(1) : '0'
  const activeCount = stats?.by_status?.find(s => s.status === 'active')?.count || 0
  const reviewCount = stats?.review_count || 0

  return (
    <div>
      {/* Stats */}
      <div className="stats-grid">
        {[
          { label:'Total documents', value: stats?.total || 0, sub:'+12 ce mois', icon:'ti-files', bg:'#EFF6FF', c:'#1E6FD9' },
          { label:'Stockage utilisé', value:`${totalSizeMo} Mo`, sub:'sur 50 Mo', icon:'ti-database', bg:'#F0FDF4', c:'#10B981', bar: Math.min(100, (stats?.total_size||0)/(50*1024*1024)*100) },
          { label:'Documents actifs', value: activeCount, sub:'tous types', icon:'ti-circle-check', bg:'#FFF7ED', c:'#F59E0B' },
          { label:'En révision', value: reviewCount, sub:'en attente', icon:'ti-clock', bg:'#FEF2F2', c:'#EF4444' },
        ].map((s,i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{background:s.bg}}><i className={`ti ${s.icon}`} style={{color:s.c}}></i></div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
            {s.bar !== undefined && (
              <div className="progress" style={{marginTop:8}}>
                <div className="progress-bar" style={{width:`${s.bar}%`}}></div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="two-col">
        {/* Graphique */}
        <div className="card">
          <div className="card-body">
            <div className="section-hdr">
              <span className="section-title">Documents par mois</span>
              <select className="form-select" style={{width:'auto',padding:'4px 8px',fontSize:11}}>
                <option>2025</option><option>2024</option>
              </select>
            </div>
            <div className="chart">
              {CHART_DATA.map((d,i) => (
                <div key={i} className="chart-bar-wrap">
                  <div className="chart-bar" style={{height:`${d.h}%`, background: d.m==='Jun'?'#0D2137':'#1E6FD9'}}></div>
                  <span className="chart-bar-label">{d.m}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Activité */}
        <div className="card">
          <div className="card-body">
            <div className="section-hdr">
              <span className="section-title">Activité récente</span>
              <a href="/audit" style={{fontSize:11,color:'#1E6FD9'}}>Voir tout</a>
            </div>
            <div className="timeline">
              {ACTIVITY.map((a,i) => (
                <div key={i} className="tl-item">
                  <div className="tl-dot" style={{background:a.bg}}>
                    <i className={`ti ${a.icon}`} style={{color:a.c,fontSize:13}}></i>
                  </div>
                  <div className="tl-content">
                    <div className="tl-title">{a.text}</div>
                    <div className="tl-sub">{a.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Documents récents */}
      <div className="card">
        <div style={{padding:'14px 16px',borderBottom:'1px solid #F1F5F9',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <span className="section-title">Documents récents</span>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/documents')}>
            <i className="ti ti-arrow-right"></i> Voir tous
          </button>
        </div>
        {isLoading ? <Loading /> : (
          <div className="table-wrap">
            <table className="dm-table">
              <thead><tr>
                <th>Type</th><th>Nom</th><th>Dossier</th>
                <th>Statut</th><th>Date</th>
              </tr></thead>
              <tbody>
                {(docs?.results || []).map(doc => (
                  <tr key={doc.id}>
                    <td><FileIcon type={doc.file_type} /></td>
                    <td style={{fontWeight:500,color:'#1A1A2E'}}>{doc.title}</td>
                    <td style={{color:'#64748B'}}>{doc.folder_name || '—'}</td>
                    <td><span className={`badge ${doc.status==='active'?'badge-green':doc.status==='review'?'badge-amber':'badge-gray'}`}>
                      {doc.status==='active'?'Actif':doc.status==='review'?'Révision':'Archivé'}
                    </span></td>
                    <td style={{color:'#64748B'}}>{formatDate(doc.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
