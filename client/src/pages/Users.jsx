import { useEffect, useState } from 'react';
import api from '../services/api';
export default function Users() {
 const [users,setUsers]=useState([]);const [error,setError]=useState('');
 const load=()=>api.get('/users').then(r=>setUsers(r.data.users)).catch(e=>setError(e.response?.data?.message||'Unable to load users'));
 useEffect(()=>{load()},[]);
 const change=async(id,role)=>{try{await api.patch(`/users/${id}/role`,{role});load()}catch(e){setError(e.response?.data?.message||'Role update failed')}};
 return <><div className="page-heading"><div><p className="eyebrow">ADMINISTRATION</p><h1>User management</h1><p>Manage access roles for your support workspace.</p></div></div>{error&&<div className="alert">{error}</div>}<div className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td><b>{u.name}</b></td><td>{u.email}</td><td><select value={u.role} onChange={e=>change(u.id,e.target.value)}>{['customer','agent','admin'].map(r=><option key={r}>{r}</option>)}</select></td><td>{new Date(u.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div></div></>;
}
