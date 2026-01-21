
import React, { useState, useEffect, useCallback } from 'react';
import { 
  User, Clinic, ClinicStatus, StripeAccountStatus, 
  AuditLog, Appointment
} from './types';
import { MOCK_ADMIN_EMAIL, MOCK_ADMIN_PASSWORD, APP_NAME } from './constants';
import LoginView from './views/Login';
import DashboardView from './views/Dashboard';
import AdminDashboardView from './views/AdminDashboard';
import AppointmentsView from './views/Appointments';
import FinancialView from './views/Financial';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [adminBalance, setAdminBalance] = useState<number>(0);
  const [view, setView] = useState<'DASHBOARD' | 'FINANCIAL' | 'APPOINTMENTS' | 'ADMIN' | 'LOGS'>('DASHBOARD');

  // Persistence simulation
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedClinics = localStorage.getItem('clinics');
    const savedAdminBalance = localStorage.getItem('adminBalance');
    const savedAppointments = localStorage.getItem('appointments');

    if (savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      if (user.role === 'ADMIN') setView('ADMIN');
    }
    
    if (savedClinics) {
      setClinics(JSON.parse(savedClinics));
    } else {
      setClinics([]);
    }

    if (savedAdminBalance) setAdminBalance(Number(savedAdminBalance));
    if (savedAppointments) setAppointments(JSON.parse(savedAppointments));
  }, []);

  useEffect(() => {
    localStorage.setItem('clinics', JSON.stringify(clinics));
  }, [clinics]);

  useEffect(() => {
    localStorage.setItem('adminBalance', adminBalance.toString());
  }, [adminBalance]);

  useEffect(() => {
    localStorage.setItem('appointments', JSON.stringify(appointments));
  }, [appointments]);

  const addLog = useCallback((action: string, details: string, origin: AuditLog['origin'] = 'SYSTEM') => {
    const newLog: AuditLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || 'system',
      clinicId: currentUser?.clinicId,
      action,
      details,
      origin
    };
    setLogs(prev => [newLog, ...prev]);
  }, [currentUser]);

  const handleSaaSSubscription = (clinicId: string, amount: number) => {
    setClinics(prev => prev.map(c => c.id === clinicId ? { ...c, status: ClinicStatus.ACTIVE } : c));
    setAdminBalance(prev => prev + amount);
    addLog('STRIPE_SaaS_PAYMENT', `Pagamento de assinatura recebido: R$ ${amount.toFixed(2)}. Saldo administrativo atualizado.`, 'STRIPE');
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('user', JSON.stringify(user));
    addLog('LOGIN', `Usuário ${user.email} autenticado`, 'SYSTEM');
    if (user.role === 'ADMIN') setView('ADMIN');
    else setView('DASHBOARD');
  };

  const handleRegister = (name: string, clinicName: string, email: string) => {
    const clinicId = 'c_' + Math.random().toString(36).substr(2, 9);
    const userId = 'u_' + Math.random().toString(36).substr(2, 9);
    
    const newClinic: Clinic = {
      id: clinicId,
      name: clinicName,
      ownerId: userId,
      status: ClinicStatus.PENDING_SUBSCRIPTION,
      stripeAccountStatus: StripeAccountStatus.PENDING,
      availableBalance: 0,
      pendingBalance: 0
    };

    const newUser: User = { id: userId, email, name, role: 'OWNER', clinicId };
    setClinics(prev => [...prev, newClinic]);
    setCurrentUser(newUser);
    localStorage.setItem('user', JSON.stringify(newUser));
    addLog('ACCOUNT_CREATED', `Conta ${clinicName} criada. Aguardando assinatura para ativação.`, 'SYSTEM');
    setView('DASHBOARD');
  };

  const handleLogout = () => {
    addLog('LOGOUT', `Sessão encerrada`, 'SYSTEM');
    setCurrentUser(null);
    localStorage.removeItem('user');
  };

  const currentClinic = clinics.find(c => c.id === currentUser?.clinicId);

  if (!currentUser) return <LoginView onLogin={handleLogin} onRegister={handleRegister} />;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role={currentUser.role} currentView={view} setView={setView} onLogout={handleLogout} />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        <Header user={currentUser} clinic={currentClinic || { name: 'Painel Administrativo', status: 'active' } as any} />
        <div className="mt-8">
          {view === 'DASHBOARD' && currentUser.role !== 'ADMIN' && currentClinic && (
            <DashboardView 
              clinic={currentClinic} 
              appointments={appointments.filter(a => a.clinicId === currentClinic?.id)}
              logs={logs.filter(l => l.clinicId === currentClinic?.id || !l.clinicId)}
              setClinics={setClinics}
              addLog={addLog}
              onSubscribeSuccess={(amt) => handleSaaSSubscription(currentClinic.id, amt)}
            />
          )}

          {view === 'APPOINTMENTS' && currentUser.role !== 'ADMIN' && currentClinic && (
            <AppointmentsView 
              clinic={currentClinic}
              appointments={appointments.filter(a => a.clinicId === currentClinic?.id)}
              setAppointments={setAppointments}
              addLog={addLog}
            />
          )}

          {view === 'FINANCIAL' && currentUser.role !== 'ADMIN' && currentClinic && (
            <FinancialView 
              clinic={currentClinic}
              logs={logs.filter(l => l.clinicId === currentClinic?.id || !l.clinicId)}
            />
          )}

          {view === 'ADMIN' && currentUser.role === 'ADMIN' && (
            <AdminDashboardView 
              clinics={clinics} logs={logs} 
              adminBalance={adminBalance} setAdminBalance={setAdminBalance}
              setClinics={setClinics} addLog={addLog}
            />
          )}

          {view === 'LOGS' && (
             <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
              <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-900 text-white">
                <div>
                  <h3 className="font-bold text-lg">Central de Auditoria</h3>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest">Logs de Plataforma Global</p>
                </div>
              </div>
              <div className="divide-y divide-slate-100 flex-1 max-h-[70vh] overflow-y-auto bg-slate-50/50">
                {logs.length > 0 ? logs.map(log => (
                  <div key={log.id} className="p-4 flex items-start space-x-3 text-sm">
                    <span className="font-mono text-slate-400 shrink-0">{new Date(log.timestamp).toLocaleString()}</span>
                    <span className={`font-black uppercase text-xs w-24 shrink-0 ${log.origin === 'STRIPE' ? 'text-blue-500' : 'text-slate-700'}`}>[{log.origin}]</span>
                    <div>
                      <p className="font-bold text-slate-900">{log.action}</p>
                      <p className="text-slate-500">{log.details}</p>
                    </div>
                  </div>
                )) : (
                  <div className="p-12 text-center text-slate-400 italic">Histórico limpo.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
