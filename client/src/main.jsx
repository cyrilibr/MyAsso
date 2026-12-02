import React, { useEffect, useRef, useState } from 'react'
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
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const [menuOpen, setMenuOpen] = useState(false)
  const recruiter = user?.role === 'ASSOCIATION'
  const nav = [
    ['/dashboard', 'Tableau de bord'],
    [recruiter ? '/association/settings' : '/associations', recruiter ? 'Mon association' : 'Associations'],
    ['/applications', recruiter ? 'Candidats' : 'Candidatures'],
    ...(!recruiter ? [['/preferences', 'Préférences']] : []),
    ['/interviews', 'Entretiens'], ['/notifications', 'Notifications'],
    ...(!recruiter ? [['/profile', 'Profil']] : []),
    ['/account', 'Compte']
  ]

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    setMenuOpen(false)
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className='site'>
      <a className='skip' href='#main'>Aller au contenu</a>
      <header className='topbar'>
        <div className='site-width topbar-inner'>
          <Link className='brand' to='/'><img className='brand-icon' src='/images/esilv-logo.png' alt='ESILV' width='48' height='48' />MyAsso</Link>
          <nav className='public-nav' aria-label='Navigation publique'>
            <NavLink to='/associations'>Associations</NavLink>
          </nav>
          <div className='topbar-actions'>
            {user
              ? <Link className='button compact secondary workspace-link' to='/dashboard'>Mon espace <span aria-hidden='true'>↗</span></Link>
              : <><NavLink className='sign-in-link' to='/login'>Connexion</NavLink><Link className='button compact' to='/register'>S’inscrire</Link></>}
          </div>
        </div>
      </header>
      <div className={'site-width page-layout' + (user ? ' workspace' : '')}>
        {user && <aside className='workspace-sidebar' onKeyDown={e => {
          if (e.key === 'Escape' && menuOpen) {
            setMenuOpen(false)
            document.getElementById('workspace-menu')?.focus()
          }
        }}>
          <p className='workspace-title'>{recruiter ? 'Espace association' : 'Espace étudiant'}</p>
          <button id='workspace-menu' className='secondary workspace-toggle' aria-expanded={menuOpen} aria-controls='workspace-navigation' onClick={() => setMenuOpen(!menuOpen)}>{recruiter ? 'Espace association' : 'Espace étudiant'} <span aria-hidden='true'>{menuOpen ? '−' : '+'}</span></button>
          <nav id='workspace-navigation' className={menuOpen ? 'is-open' : ''} aria-label='Navigation de mon espace'>
            {nav.map(([url, name]) => <NavLink key={url} to={url} onClick={() => setMenuOpen(false)}>{name}</NavLink>)}
          </nav>
        </aside>}
        <main id='main' className='container' tabIndex={-1}><Outlet /></main>
      </div>
      <footer>
        <div className='site-width footer-inner'><strong>MyAsso</strong><span>Projet étudiant ESILV · Plateforme de démonstration</span><Link to='/associations'>Annuaire des associations</Link></div>
      </footer>
    </div>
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

            <Route element={<Protected />}>
              <Route path='dashboard' element={<Dashboard />} />
              <Route path='applications' element={<Applications />} />
              <Route path='applications/:id' element={<ApplicationDetail />} />
              <Route path='interviews' element={<Interviews />} />
              <Route path='notifications' element={<Notifications />} />
              <Route path='account' element={<Account />} />
            </Route>

            <Route element={<Protected role='APPLICANT' />}>
              <Route path='preferences' element={<Preferences />} />
              <Route path='profile' element={<Profile />} />
            </Route>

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
