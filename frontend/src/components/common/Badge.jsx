export default function Badge({ label, className = 'badge-gray' }) {
  return <span className={`badge ${className}`}>{label}</span>
}
