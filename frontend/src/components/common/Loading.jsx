export default function Loading({ text = 'Chargement...' }) {
  return (
    <div className="loading">
      <i className="ti ti-loader-2"></i>
      <span style={{fontSize:13,color:'#64748B'}}>{text}</span>
    </div>
  )
}
