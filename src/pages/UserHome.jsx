import { useEffect, useState } from 'react'
import Shell from '../components/Shell'
import Tabs from '../components/Tabs'
import IssueCard, { Stats } from '../components/IssueCard'
import IssueForm from '../components/IssueForm'
import Empty from '../components/Empty'
import LoadingState from '../components/LoadingState'
import { useAuth } from '../context/AuthContext'
import { listIssues, upvote } from '../api/issues'
import { listCategories } from '../api/admin'
export default function UserHome() {
  const { user } = useAuth(), [tab, setTab] = useState('report'), [all, setAll] = useState([]), [cats, setCats] = useState([]), [err, setErr] = useState(''), [loading, setLoading] = useState(true)
  const load = async () => { setLoading(true); try { setErr(''); setAll(await listIssues(user.id)) } catch (e) { setErr(e.message) } finally { setLoading(false) } }
  useEffect(() => { load(); listCategories().then(setCats).catch((e) => setErr(e.message)) }, [user.id])
  const list = all
  return (
    <Shell title="Welcome 👋">
      <Tabs value={tab} onChange={setTab} tabs={[['report', '📝 Report issue'], ['my', '📋 My reports']]} />
      {err && <p className="mb-2 font-semibold text-red-600">{err}</p>}
      {tab === 'report' ? <IssueForm cats={cats} uid={user.id} onDone={() => { load(); setTab('my') }} /> : loading ? <LoadingState label="Loading your reports…" /> : <><Stats list={list} />{list.map((x, i) => <IssueCard key={x.id} i={i} x={x} onUp={async (id) => { await upvote(id); await load() }} />)}{!list.length && <Empty icon="🕊️" text="You have not reported anything yet." />}</>}
    </Shell>
  )
}