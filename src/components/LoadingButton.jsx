export default function LoadingButton({ loading = false, loadingText = 'Working…', children, className = 'btn', disabled, type = 'button', ...props }) {
  return (
    <button {...props} type={type} className={className} disabled={disabled || loading} aria-busy={loading}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {loading ? loadingText : children}
    </button>
  )
}