import { getFileIcon } from '../../utils/helpers'

export default function FileIcon({ type, size = 32 }) {
  const { icon, bg, color } = getFileIcon(type)
  return (
    <div className="file-icon" style={{ width: size, height: size, background: bg }}>
      <i className={`ti ${icon}`} style={{ color, fontSize: size * 0.5 }}></i>
    </div>
  )
}
