export default function LoadingState({ label = 'Loading your dashboard…' }) {
  return <div className="loading-panel" role="status"><span className="spinner spinner-lg" aria-hidden="true" /><span>{label}</span></div>
}