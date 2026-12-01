import React, { useState } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { useAuth } from './auth.jsx'
import { api, query } from './api.js'
import { AssociationCard, AssociationLogo, Empty, Header, Notice, OpenBadge, Pagination, State, fmtDate, useAction, useLoad } from './ui.jsx'
export function Landing () {
  return <><section className='hero'><div><p className='eyebrow'>LE CAMPUS PREND VIE</p><h1>Trouvez votre place.<br />Créez des liens.</h1><p>Découvrez les associations étudiantes, suivez vos candidatures et organisez vos entretiens sur un espace unique.</p><div className='actions'><Link className='button' to='/associations'>Explorer les associations →</Link><Link className='button secondary' to='/register'>Créer mon compte</Link></div></div><div className='hero-art'><div className='hero-stamp'>M<span>+</span></div><p>Des passions.<br />Des projets.<br />Des rencontres.</p><span className='art-label'>MYASSO / VIE ÉTUDIANTE</span></div></section><section className='section'><h2>Une candidature, trois étapes.</h2><div className='grid three'>{[['01', 'Découvrez', 'Explorez les associations et leurs missions.'], ['02', 'Candidatez', 'Remplissez le formulaire externe et confirmez votre candidature.'], ['03', 'Suivez', 'Classez vos préférences et planifiez vos entretiens.']].map(([n, title, text]) => <article className='card' key={n}><p className='eyebrow'>{n}</p><h3>{title}</h3><p className='muted'>{text}</p></article>)}</div></section></>
}
export function Catalog () {
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [open, setOpen] = useState('')
  const [page, setPage] = useState(1)
  const resource = useLoad(query('/associations', { q, category, open, page, limit: 12 }))
  return <><Header title='Les associations' subtitle='Explorez les projets qui vous ressemblent.' /><p className='notice demo-notice'>Projet étudiant non officiel : les recrutements présentés sont simulés.</p><div className='filters'><label>Rechercher<input value={q} placeholder='Nom, activité, mission…' onChange={e => { setQ(e.target.value); setPage(1) }} /></label><label>Catégorie<input value={category} placeholder='Toutes les catégories' onChange={e => { setCategory(e.target.value); setPage(1) }} /></label><label>Recrutement<select value={open} onChange={e => { setOpen(e.target.value); setPage(1) }}><option value=''>Tous</option><option value='true'>Ouvert</option><option value='false'>Fermé</option></select></label></div><State resource={resource}>{data => <><p className='muted'>{data.total} association(s)</p>{data.items.length ? <div className='grid three'>{data.items.map(a => <AssociationCard key={a._id} association={a} />)}</div> : <Empty>Essayez de modifier vos filtres.</Empty>}<Pagination page={page} limit={12} total={data.total} setPage={setPage} /></>}</State></>
}
export function AssociationDetail () {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const resource = useLoad('/associations/' + id)
  const action = useAction()
  const [confirmed, setConfirmed] = useState(false)
  const [opened, setOpened] = useState(false)
  async function submit () {
    await action.run(async () => { const result = await api('/applications', 'POST', { associationId: id, confirmed }); navigate('/applications/' + result._id) }, 'Candidature enregistrée.')
  }
  return <State resource={resource}>{a => <><Link className='text-link' to='/associations'>← Toutes les associations</Link><AssociationLogo association={a} /><Header title={a.name} subtitle={a.category} action={<OpenBadge value={a.isRecruiting} />} /><div className='detail-grid'><section className='stack'><article className='card'><h2>À propos</h2><p className='preline'>{a.description || a.shortDescription || 'Présentation à venir.'}</p><h3>Mission</h3><p className='preline'>{a.mission || 'Non renseignée.'}</p>{[['Activités', a.activities], ['Pôles', a.departments], ['Profils recherchés', a.desiredProfiles]].map(([label, values]) => <div key={label}><h3>{label}</h3>{values?.length ? <ul>{values.map((v, i) => <li key={i}>{v}</li>)}</ul> : <p className='muted'>Non renseigné.</p>}</div>)}</article><article className='card'><h2>Contacts & réseaux</h2>{[...(a.contactLinks || []), ...(a.socialLinks || [])].map((v, i) => <p key={i}><a className='text-link' href={v} target='_blank' rel='noreferrer'>{v}</a></p>)}</article></section><aside className='card sticky'><h2>Recrutement</h2><p className='notice demo-notice'>Simulation académique, sans candidature réelle auprès de l’association.</p><p>Clôture : {fmtDate(a.applicationDeadline)}</p><p className='preline'>{a.recruitmentInfo}</p><Notice error={action.error} success={action.success} />{a.isRecruiting && a.applicationFormUrl ? <>{user?.role === 'APPLICANT' ? <><a className='button' href={a.applicationFormUrl} target='_blank' rel='noreferrer' onClick={() => setOpened(true)}>Ouvrir le formulaire ↗</a><p className='muted small'>Le formulaire est externe. MyAsso ne vérifie pas automatiquement vos réponses.</p><label className='check'><input type='checkbox' checked={confirmed} disabled={!opened} onChange={e => setConfirmed(e.target.checked)} /> J’ai envoyé le formulaire externe.</label><button disabled={!confirmed || !opened || action.busy} onClick={submit}>Confirmer ma candidature</button></> : !user ? <Link className='button' to='/login' state={{ from: '/associations/' + id }}>Se connecter pour candidater</Link> : <p className='muted'>Vous utilisez un compte association.</p>}</> : <Empty>Les candidatures ne sont pas ouvertes ou le formulaire n’est pas disponible.</Empty>}</aside></div></>}</State>
}
export function AuthPage ({ register = false }) {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const action = useAction()
  const navigate = useNavigate()
  const location = useLocation()
  return <div className='auth-wrap'><form className='card auth-card' onSubmit={e => { e.preventDefault(); action.run(async () => { await signIn({ email, password }, register); const from = location.state?.from; navigate(typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/dashboard', { replace: true }) }) }}><p className='eyebrow'>MYASSO / ESPACE PERSONNEL</p><h1>{register ? 'Rejoignez MyAsso' : 'Bienvenue'}</h1><p className='muted'>{register ? 'Créez votre compte étudiant avec votre adresse ESILV.' : 'Connectez-vous à votre espace étudiant ou association.'}</p><Notice error={action.error} /><label>Adresse e-mail<input type='email' required autoComplete='email' value={email} onChange={e => setEmail(e.target.value)} placeholder={register ? 'prenom.nom@edu.devinci.fr' : 'Adresse e-mail'} /></label><label>Mot de passe<input type='password' required minLength={register ? 12 : undefined} autoComplete={register ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} /></label>{register && <small className='muted'>12 caractères minimum. Votre adresse doit appartenir au domaine edu.devinci.fr.</small>}<button disabled={action.busy}>{action.busy ? 'Connexion…' : register ? 'Créer mon compte' : 'Se connecter'}</button><p className='muted'>{register ? 'Déjà inscrit ? ' : 'Nouveau sur MyAsso ? '}<Link className='text-link' to={register ? '/login' : '/register'}>{register ? 'Se connecter' : 'Créer un compte'}</Link></p></form></div>
}
