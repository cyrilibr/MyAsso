import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Outlet, Navigate, Link, NavLink, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth.jsx'
import { Landing, Catalog, AssociationDetail, AuthPage } from './public.jsx'
import { Dashboard, Applications, ApplicationDetail, Preferences, Interviews, Notifications } from './recruitment.jsx'
import { Profile, AssociationSettings, Account } from './settings.jsx'
import { Loading } from './ui.jsx'
import './styles.css'
function Shell () {
  const { user } = useAuth()
  let nav = [['/associations', 'Associations'], ['/login', 'Connexion']]
  if (user?.role === 'APPLICANT') nav = [['/dashboard', 'Tableau de bord'], ['/associations', 'Associations'], ['/applications', 'Candidatures'], ['/preferences', 'Préférences'], ['/interviews', 'Entretiens'], ['/notifications', 'Notifications'], ['/profile', 'Profil'], ['/account', 'Compte']]
  if (user?.role === 'ASSOCIATION') nav = [['/dashboard', 'Tableau de bord'], ['/applications', 'Candidats'], ['/association/settings', 'Mon association'], ['/interviews', 'Entretiens'], ['/notifications', 'Notifications'], ['/account', 'Compte']]
  return (
    <>
      <a className='skip' href='#main'>Aller au contenu</a>
      <header className='topbar'>
        <Link className='brand' to='/'>
          <span className='brand-icon'>M+</span>MyAsso<span className='brand-dot'>.</span>
        </Link>
        <nav aria-label='Navigation principale'>
          {nav.map(([url, name]) => <NavLink key={url} to={url}>{name}</NavLink>)}
        </nav>
        {!user && <Link className='button compact' to='/register'>S’inscrire</Link>}
      </header>
      <main id='main' className='container'>
        <Outlet />
      </main>
      <footer>
        <span>MyAsso © {new Date().getFullYear()}</span>
        <span>Projet académique indépendant · Vie associative étudiante</span>
      </footer>
    </>
  )
}
function Protected ({ role }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (!user) return <Navigate to='/login' replace state={{ from: location.pathname }} />
  if (role && user.role !== role) return <div className='empty'><h1>Accès réservé</h1><Link to='/dashboard'>Retour au tableau de bord</Link></div>
  return <Outlet />
}
function App () {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<Landing />} />
            <Route path='associations' element={<Catalog />} />
            <Route path='associations/:id' element={<AssociationDetail />} />
            <Route path='login' element={<AuthPage />} />
            <Route path='register' element={<AuthPage register />} />

            {/* Pages available to both authenticated roles. */}
            <Route element={<Protected />}>
              <Route path='dashboard' element={<Dashboard />} />
              <Route path='applications' element={<Applications />} />
              <Route path='applications/:id' element={<ApplicationDetail />} />
              <Route path='interviews' element={<Interviews />} />
              <Route path='notifications' element={<Notifications />} />
              <Route path='account' element={<Account />} />
            </Route>

            {/* Pages reserved for applicants. */}
            <Route element={<Protected role='APPLICANT' />}>
              <Route path='preferences' element={<Preferences />} />
              <Route path='profile' element={<Profile />} />
            </Route>

            {/* Pages reserved for association accounts. */}
            <Route element={<Protected role='ASSOCIATION' />}>
              <Route path='association/settings' element={<AssociationSettings />} />
            </Route>

            <Route path='*' element={
              <div className='empty'>
                <h1>Page introuvable</h1>
                <Link to='/'>Retour à l’accueil</Link>
              </div>
            } />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)
