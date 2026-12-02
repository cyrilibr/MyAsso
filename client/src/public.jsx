import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from './auth.jsx'
import { api, getAll, query } from './api.js'
import { AssociationCard, AssociationLogo, Empty, Header, Notice, OpenBadge, Pagination, State, fmtDate, useAction, useLoad } from './ui.jsx'

export function Landing () {
  const { user } = useAuth()
  const featured = useLoad(query('/associations', { page: 1, limit: 12 }))
  const items = featured.data?.items || []
  const categories = new Set()
  const byCategory = items.filter(item => {
    if (categories.has(item.category)) return false
    categories.add(item.category)
    return true
  })
  const preview = [...byCategory, ...items.filter(item => !byCategory.includes(item))].slice(0, 3)
  return (
    <>
      <section className='hero'>
        <div className='hero-copy'>
          <p className='eyebrow'>Vie associative · ESILV</p>
          <h1>La vie associative commence ici.</h1>
          <p>Découvrez les associations étudiantes, déposez vos candidatures et retrouvez vos entretiens au même endroit.</p>
          <div className='actions'>
            <Link className='button' to='/associations'>Explorer les associations <span aria-hidden='true'>↗</span></Link>
            <Link className='button secondary' to={user ? '/dashboard' : '/register'}>{user ? 'Ouvrir mon espace' : 'Créer mon compte'}</Link>
          </div>
        </div>
        <figure className='hero-photo'>
          <img src='/images/campus-workshop.webp' alt='Un groupe échange autour d’une table de travail' width='1200' height='950' fetchPriority='high' />
          <figcaption><a href='https://unsplash.com/photos/a-group-of-friends-at-a-coffee-shop--uHVRvDr7pg' target='_blank' rel='noreferrer'>Photo d’illustration · Brooke Cagle</a></figcaption>
        </figure>
      </section>

      <section className='section' aria-labelledby='featured-heading'>
        <div className='section-heading'>
          <div><h2 id='featured-heading'>À découvrir dans l’annuaire</h2><p className='muted'>Les fiches présentent des associations du Pôle Léonard de Vinci.</p></div>
          <Link className='text-link' to='/associations'>Voir l’annuaire <span aria-hidden='true'>→</span></Link>
        </div>
        <State resource={featured}>{() => preview.length
          ? <div className='grid three'>{preview.map(a => <AssociationCard key={a._id} association={a} />)}</div>
          : <Empty>Aucune association à afficher pour le moment.</Empty>}
        </State>
        <p className='demo-caption'>Projet étudiant indépendant. Les recrutements sont simulés.</p>
      </section>

      <section className='section how-it-works' aria-labelledby='steps-heading'>
        <h2 id='steps-heading'>Comment candidater ?</h2>
        <ol className='grid three'>
          <li><h3>Choisir une association</h3><p>Consultez ses activités et les profils recherchés.</p></li>
          <li><h3>Envoyer le formulaire</h3><p>Remplissez le formulaire externe, puis confirmez son envoi sur MyAsso.</p></li>
          <li><h3>Suivre la candidature</h3><p>Retrouvez les réponses, vos préférences et vos créneaux d’entretien.</p></li>
        </ol>
      </section>
    </>
  )
}

export function Catalog () {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const open = params.get('open') || ''
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
  const resource = useLoad(query('/associations', { q, category, open, page, limit: 12 }))
  const hasFilters = Boolean(q || category || open)
  const [categories, setCategories] = useState([])

  useEffect(() => {
    let active = true
    getAll('/associations').then(items => {
      if (active) setCategories([...new Set(items.map(item => item.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')))
    }).catch(() => {
      // The text filter remains available if suggestions cannot load.
    })
    return () => { active = false }
  }, [])

  function setFilter (name, value) {
    const next = new URLSearchParams(params)
    next.delete('page')
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  return (
    <>
      <Header title='Annuaire des associations' subtitle='Parcourez les activités et consultez les modalités de recrutement.' />
      <p className='notice demo-notice'>Les associations sont réelles. Les recrutements présentés sont simulés.</p>
      <div className='filters' role='search' aria-label='Filtrer les associations'>
        <label>Rechercher<input type='search' value={q} maxLength={100} placeholder='Nom, activité, mission…' onChange={e => setFilter('q', e.target.value)} /></label>
        <label>Catégorie<input list='association-categories' value={category} maxLength={100} placeholder='Toutes les catégories' onChange={e => setFilter('category', e.target.value)} /></label>
        <datalist id='association-categories'>{categories.map(name => <option key={name} value={name} />)}</datalist>
        <div className='field'><label htmlFor='recruitment-filter'>Recrutement</label><select id='recruitment-filter' value={open} onChange={e => setFilter('open', e.target.value)}><option value=''>Tous</option><option value='true'>Ouvert</option><option value='false'>Fermé</option></select></div>
      </div>
      <div className='results-bar'>
        <p role='status'>{!resource.loading && resource.data && `${resource.data.total} association${resource.data.total === 1 ? '' : 's'}`}</p>
        {hasFilters && <button className='secondary' onClick={() => setParams({}, { replace: true })}>Réinitialiser les filtres</button>}
      </div>
      <State resource={resource}>{data => (
        <>
          {data.items.length
            ? <div className='grid three'>{data.items.map(a => <AssociationCard key={a._id} association={a} />)}</div>
            : <Empty><strong>Aucune association trouvée.</strong><p>Essayez un autre mot-clé ou modifiez vos filtres.</p></Empty>}
          {data.total > 12 && <Pagination page={page} limit={12} total={data.total} setPage={value => {
            const next = new URLSearchParams(params)
            next.set('page', value)
            setParams(next)
          }} />}
        </>
      )}
      </State>
    </>
  )
}

export function AssociationDetail () {
  const { id } = useParams()
  return <AssociationPage key={id} id={id} />
}

function AssociationPage ({ id }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const resource = useLoad('/associations/' + id)
  const action = useAction()
  const [confirmed, setConfirmed] = useState(false)
  const [opened, setOpened] = useState(false)

  async function submit () {
    await action.run(async () => {
      const result = await api('/applications', 'POST', { associationId: id, confirmed })
      navigate('/applications/' + result._id)
    }, 'Candidature enregistrée.')
  }

  return (
    <>
      <Link className='text-link back-link' to='/associations'>← Annuaire des associations</Link>
      <State resource={resource}>{a => (
        <>
          <div className='association-banner'>
            <AssociationLogo key={a.logoPath} association={a} />
            <Header title={a.name} subtitle={a.category} action={<OpenBadge value={a.isRecruiting} />} />
          </div>
          <div className='detail-grid'>
            <section className='stack' aria-label='Présentation de l’association'>
              <article className='card'>
                <h2>À propos</h2>
                <p className='preline'>{a.description || a.shortDescription || 'Présentation à venir.'}</p>
                {a.mission && a.mission !== (a.description || a.shortDescription) && <><h3>Mission</h3><p className='preline'>{a.mission}</p></>}
                {[['Activités', a.activities], ['Pôles', a.departments], ['Profils recherchés', a.desiredProfiles]].map(([label, values]) => values?.length > 0 &&
                  <div key={label}><h3>{label}</h3><ul>{values.map((v, i) => <li key={i}>{v}</li>)}</ul></div>)}
              </article>
              <article className='card'>
                <h2>Contacts et réseaux</h2>
                {[...(a.contactLinks || []), ...(a.socialLinks || [])].length
                  ? <ul className='contact-links'>{[...(a.contactLinks || []), ...(a.socialLinks || [])].map((v, i) => <li key={i}><a className='text-link' href={v} target='_blank' rel='noreferrer'>{v} <span aria-hidden='true'>↗</span></a></li>)}</ul>
                  : <p className='muted'>Aucun lien renseigné.</p>}
              </article>
            </section>
            <aside className='card sticky'>
              <h2>Recrutement</h2>
              <p className='notice demo-notice'>Candidature de démonstration.</p>
              <p><strong>Date limite</strong><br />{fmtDate(a.applicationDeadline)}</p>
              {a.recruitmentInfo && <p className='preline'>{a.recruitmentInfo}</p>}
              <Notice error={action.error} success={action.success} />
              {a.isRecruiting && a.applicationFormUrl
                ? user?.role === 'APPLICANT'
                  ? <>
                    <a className='button' href={a.applicationFormUrl} target='_blank' rel='noreferrer' onClick={() => setOpened(true)}>Ouvrir le formulaire ↗</a>
                    <p className='muted small'>Envoyez le formulaire externe avant de confirmer ici.</p>
                    <label className='check'><input type='checkbox' checked={confirmed} disabled={!opened} onChange={e => setConfirmed(e.target.checked)} /> J’ai envoyé le formulaire externe.</label>
                    <button disabled={!confirmed || !opened || action.busy} onClick={submit}>{action.busy ? 'Enregistrement…' : 'Confirmer ma candidature'}</button>
                  </>
                  : !user
                      ? <Link className='button' to='/login' state={{ from: '/associations/' + id }}>Se connecter pour candidater</Link>
                      : <p className='muted'>Vous utilisez un compte association.</p>
                : <Empty>Les candidatures ne sont pas ouvertes ou le formulaire n’est pas disponible.</Empty>}
            </aside>
          </div>
        </>
      )}
      </State>
    </>
  )
}

export function AuthPage ({ register = false }) {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const action = useAction()
  const navigate = useNavigate()
  const location = useLocation()

  function submit (e) {
    e.preventDefault()
    action.run(async () => {
      await signIn({ email, password }, register)
      const from = location.state?.from
      navigate(typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/dashboard', { replace: true })
    })
  }

  return (
    <div className='auth-wrap'>
      <form className='card form auth-card' onSubmit={submit}>
        <div><h1>{register ? 'Créer un compte étudiant' : 'Se connecter'}</h1>
          <p className='muted'>{register ? 'Utilisez votre adresse étudiante ESILV.' : 'Accédez à votre espace étudiant ou association.'}</p>
        </div>
        <Notice error={action.error} />
        <label>Adresse e-mail<input type='email' required autoComplete='email' value={email} onChange={e => setEmail(e.target.value)} placeholder={register ? 'prenom.nom@edu.devinci.fr' : undefined} aria-describedby={register ? 'email-hint' : undefined} />
          {register && <small id='email-hint'>Domaine requis : edu.devinci.fr.</small>}
        </label>
        <label>Mot de passe<input type='password' required minLength={register ? 12 : undefined} autoComplete={register ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} aria-describedby={register ? 'password-hint' : undefined} />
          {register && <small id='password-hint'>12 caractères minimum.</small>}
        </label>
        <button disabled={action.busy}>{register ? (action.busy ? 'Création…' : 'Créer mon compte') : (action.busy ? 'Connexion…' : 'Se connecter')}</button>
        <p className='muted'>{register ? 'Déjà inscrit ? ' : 'Nouveau sur MyAsso ? '}<Link className='text-link' state={location.state} to={register ? '/login' : '/register'}>{register ? 'Se connecter' : 'Créer un compte'}</Link></p>
      </form>
      <div className='auth-intro'>
        <p className='eyebrow'>MyAsso · Vie associative</p>
        <h2>Vos candidatures et vos entretiens au même endroit.</h2>
        <Link className='text-link' to='/associations'>Consulter l’annuaire <span aria-hidden='true'>→</span></Link>
      </div>
    </div>
  )
}
