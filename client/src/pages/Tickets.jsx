import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { TicketTable } from './Dashboard';
export default function Tickets() {
 const {user}=useAuth(); const [params]=useSearchParams(); const [tickets,setTickets]=useState([]); const [status,setStatus]=useState(''); const [priority,setPriority]=useState(params.get('priority')||''); const [search,setSearch]=useState(''); const [error,setError]=useState('');
 const load=()=>api.get('/tickets',{params:{status,priority,search}}).then(r=>setTickets(r.data.tickets)).catch(e=>setError(e.response?.data?.message||'Could not load tickets'));
 useEffect(()=>{load()},[status,priority]);
 const submitSearch=e=>{e.preventDefault();load()};
 return <><div className="page-heading"><div><p className="eyebrow">SUPPORT QUEUE</p><h1>{user.role==='customer'?'My tickets':'All tickets'}</h1><p>Track and manage support requests in one place.</p></div>{user.role==='customer'&&<Link className="primary-btn compact" to="/new-ticket"><Plus size={17}/> New ticket</Link>}</div>{error&&<div className="alert">{error}</div>}
 <div className="filter-bar"><form className="search-box" onSubmit={submitSearch}><Search size={17}/><input placeholder="Search tickets…" value={search} onChange={e=>setSearch(e.target.value)}/><button>Search</button></form><div className="filter-select"><SlidersHorizontal size={16}/><select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['Open','In Progress','Resolved','Closed'].map(x=><option key={x}>{x}</option>)}</select></div><div className="filter-select"><select value={priority} onChange={e=>setPriority(e.target.value)}><option value="">All priorities</option>{['Low','Medium','High','Critical'].map(x=><option key={x}>{x}</option>)}</select></div></div>
 <div className="panel table-panel"><TicketTable tickets={tickets}/></div></>;
}
