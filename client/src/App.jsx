import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Tickets from './pages/Tickets';
import NewTicket from './pages/NewTicket';
import TicketDetail from './pages/TicketDetail';
import Users from './pages/Users';
function Home() { const {user}=useAuth(); return user && ['agent','admin'].includes(user.role)?<Dashboard/>:<Navigate to="/tickets" replace/>; }
export default function App() {
 const {loading}=useAuth();
 if(loading)return <div className="loading">Loading HelpDesk…</div>;
 return <Routes><Route path="/login" element={<Auth mode="login"/>}/><Route path="/register" element={<Auth mode="register"/>}/>
 <Route element={<ProtectedRoute><Layout/></ProtectedRoute>}><Route path="/" element={<Home/>}/><Route path="/tickets" element={<Tickets/>}/><Route path="/tickets/:id" element={<TicketDetail/>}/><Route path="/new-ticket" element={<ProtectedRoute roles={['customer']}><NewTicket/></ProtectedRoute>}/><Route path="/users" element={<ProtectedRoute roles={['admin']}><Users/></ProtectedRoute>}/></Route>
 <Route path="*" element={<Navigate to="/" replace/>}/></Routes>;
}
