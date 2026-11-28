// Laptop: a sidebar. Phone: bottom tabs and a big + button for a new post.
import { CalendarDays, Plane, Plus, Settings } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useWorkspace } from '../lib/workspace'
import Logo from './Logo'

const LINKS = [
  { to: '/', label: 'Calendar', Icon: CalendarDays },
  { to: '/new', label: 'New post', Icon: Plus },
  { to: '/trips', label: 'Trips', Icon: Plane },
  { to: '/settings', label: 'Settings', Icon: Settings },
]

export default function Shell({ children }: { children: ReactNode }) {
  const { workspace } = useWorkspace()
  const { pathname } = useLocation()
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'on' : '')
  const ig = workspace.channels.find((c) => c.kind === 'instagram')
  return (
    <div className="shell">
      <aside className="side" aria-label="Main">
        <div className="brand"><Logo />Muhurat</div>
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} className={(a) => `nav ${cls(a)}`}><Icon size={18} aria-hidden />{label}</NavLink>
        ))}
        <div className="acct"><b>{workspace.name}</b><small>{ig ? ig.name : 'Instagram not connected yet'}</small></div>
      </aside>
      <main className="main">{children}</main>
      <nav className="tabbar" aria-label="Main">
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} className={cls}><Icon size={20} aria-hidden />{label}</NavLink>
        ))}
      </nav>
      {pathname === '/' && <NavLink to="/new" className="fab" aria-label="New post"><Plus size={26} aria-hidden /></NavLink>}
    </div>
  )
}
