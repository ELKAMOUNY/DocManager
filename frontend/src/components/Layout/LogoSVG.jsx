export default function LogoSVG({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="20" fill="#fff"/>
      <circle cx="20" cy="20" r="18" fill="#1E3A6E"/>
      <polygon points="20,9 25,16 20,23 15,16" fill="#fff" opacity="0.9"/>
      <circle cx="20" cy="26" r="5" fill="#1E6FD9"/>
      <circle cx="12" cy="18" r="3" fill="#1E6FD9"/>
      <circle cx="28" cy="18" r="3" fill="#1E6FD9"/>
    </svg>
  )
}
