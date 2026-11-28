// Signed out: the homepage. Signed in: pick or create a business, then the app.
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import type { Workspace } from '../shared/types'
import Shell from './components/Shell'
import { authReady, useSession } from './lib/auth'
import { useLoad } from './lib/api'
import { WorkspaceContext, savedWorkspaceId } from './lib/workspace'
import { skippedConnect } from './lib/connect'
import Calendar from './pages/Calendar'
import Home from './pages/Home'
import Connect from './pages/Connect'
import ConnectCallback from './pages/ConnectCallback'
import PostDetail from './pages/PostDetail'
import PostForm from './pages/PostForm'
import Settings from './pages/Settings'
import Setup from './pages/Setup'
import TripDetail from './pages/TripDetail'
import TripNew from './pages/TripNew'
import Trips from './pages/Trips'

export default function App() {
  const { session, ready } = useSession()
  if (!ready) return null
  // Without Supabase settings (local development) the API uses DEV_USER_EMAIL instead of a sign-in.
  if (authReady && !session) return <Home />
  return <BrowserRouter><Signed /></BrowserRouter>
}

function Signed() {
  const { data, error, reload } = useLoad<Workspace[]>('/workspaces')
  if (error) return <div className="center"><p className="error">{error}</p><button className="btn" onClick={reload}>Try again</button></div>
  if (!data) return null
  if (!data.length) return <Setup onDone={reload} />
  const workspace = data.find((w) => w.id === savedWorkspaceId()) ?? data[0]
  return (
    <WorkspaceContext.Provider value={{ workspace, reload }}>
      <Shell>
        <Routes>
          {/* New businesses go to step 2 (connect) first, unless they chose to skip it. */}
          <Route path="/" element={workspace.channels.length || skippedConnect() ? <Calendar /> : <Navigate to="/connect" replace />} />
          <Route path="/connect" element={<Connect />} />
          <Route path="/connect/callback" element={<ConnectCallback />} />
          <Route path="/new" element={<PostForm />} />
          <Route path="/posts/:id" element={<PostDetail />} />
          <Route path="/posts/:id/edit" element={<PostForm />} />
          <Route path="/trips" element={<Trips />} />
          <Route path="/trips/new" element={<TripNew />} />
          <Route path="/trips/:id" element={<TripDetail />} />
          <Route path="/settings" element={<Settings workspaces={data} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </WorkspaceContext.Provider>
  )
}
