import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Headset, LayoutDashboard, Ticket, PlusCircle, Users, LogOut, CircleHelp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Layout() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const staff = ['agent', 'admin'].includes(user.role);
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><Headset size={21}/></span><span>help<span className="brand-accent">desk</span><small>SUPPORT CENTER</small></span></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        {staff && <NavLink to="/"><LayoutDashboard size={18}/> Overview</NavLink>}
        <NavLink to="/tickets"><Ticket size={18}/> {staff ? 'All tickets' : 'My tickets'}</NavLink>
        {user.role === 'customer' && <NavLink to="/new-ticket"><PlusCircle size={18}/> Create ticket</NavLink>}
        {user.role === 'admin' && <NavLink to="/users"><Users size={18}/> Users</NavLink>}
      </nav>
      <div className="sidebar-bottom"><div className="help-card"><CircleHelp size={18}/><b>Need a hand?</b><span>Our support team is here to help.</span></div><button className="logout" onClick={() => { logout(); navigate('/login'); }}><LogOut size={17}/> Sign out</button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div><span className="breadcrumb">Workspace</span><span className="crumb-sep"> / </span><b>Support portal</b></div><div className="profile"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div><b>{user.name}</b><span>{user.role}</span></div></div></header><section className="content"><Outlet/></section></main>
  </div>;
}
