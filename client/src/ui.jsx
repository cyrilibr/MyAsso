import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api.js'
export const STATUS = {
  SUBMITTED: 'Déposée',
  UNDER_REVIEW: 'En cours d’étude',
  FORM_VALIDATED: 'Formulaire validé',
  INTERVIEW_PROPOSED: 'Entretien proposé',
  INTERVIEW_SCHEDULED: 'Entretien planifié',
  ACCEPTED: 'Acceptée',
  WAITLISTED: 'Liste d’attente',
  REJECTED: 'Refusée',
  WITHDRAWN: 'Retirée'
}
const ACTION = {
  SUBMITTED: 'Attendre la prise en charge',
  UNDER_REVIEW: 'Attendre la validation du formulaire',
  FORM_VALIDATED: 'Attendre les créneaux',
  INTERVIEW_PROPOSED: 'Choisir un créneau',
  INTERVIEW_SCHEDULED: 'Consulter son entretien',
  WAITLISTED: 'Attendre la décision',
  ACCEPTED: 'Admission confirmée',
  REJECTED: 'Décision finale',
  WITHDRAWN: 'Candidature retirée'
}
export const activeStatuses = ['SUBMITTED', 'UNDER_REVIEW', 'FORM_VALIDATED', 'INTERVIEW_PROPOSED', 'INTERVIEW_SCHEDULED', 'WAITLISTED']
export const fmtDate = value => value ? new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Paris' }).format(new Date(value)) : 'Non définie'
export function Badge ({ status }) { return <span className={'badge status-' + status.toLowerCase()}>{STATUS[status] || status}</span> }
export function OpenBadge ({ value }) { return <span className={'badge ' + (value ? 'status-accepted' : 'status-withdrawn')}>{value ? 'Recrutement ouvert' : 'Recrutement fermé'}</span> }
export function Empty ({ children = 'Aucun résultat pour le moment.' }) { return <div className='empty'>{children}</div> }
export function Loading () { return <div className='empty' role='status'>Chargement…</div> }
export function Notice ({ error, success }) { return error ? <p className='notice error' role='alert'>{error}</p> : success ? <p className='notice success' role='status'>{success}</p> : null }
export function Header ({ title, subtitle, action }) {
  return <div className='page-heading'><div><p className='eyebrow'>MYASSO</p><h1>{title}</h1>{subtitle && <p className='muted'>{subtitle}</p>}</div>{action}</div>
}
export function useLoad (path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api(path).then(value => { if (live) setData(value) }).catch(err => { if (live) { setData(null); setError(err.message) } }).finally(() => { if (live) setLoading(false) })
    return () => { live = false }
  }, [path, revision])
  return { data, error, loading, refresh: () => setRevision(x => x + 1) }
}
export function useAction () {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  async function run (fn, message = 'Modifications enregistrées.') {
    setBusy(true); setError(''); setSuccess('')
    try { await fn(); setSuccess(message); return true } catch (err) { setError(err.message); return false } finally { setBusy(false) }
  }
  return { busy, error, success, run }
}
export function State ({ resource, children }) {
  if (resource.loading) return <Loading />
  if (resource.error) return <div><Notice error={resource.error} /><button onClick={resource.refresh}>Réessayer</button></div>
  return resource.data == null ? <Empty /> : children(resource.data)
}
export function AssociationLogo ({ association }) {
  const [failed, setFailed] = useState(false)
  const logo = association.logoPath
  return (
    <div className='avatar association-logo'>
      {logo && !failed
        ? <img src={logo} alt={'Logo ' + association.name} onError={() => setFailed(true)} />
        : association.name.slice(0, 2).toUpperCase()}
    </div>
  )
}
export function AssociationCard ({ association }) {
  return <article className='card association-card'>
    <div className='card-top'><AssociationLogo association={association} /><OpenBadge value={association.isRecruiting} /></div>
    <p className='eyebrow'>{association.category}</p><h2>{association.name}</h2><p>{association.shortDescription || association.description}</p>
    <div className='card-bottom'><small className='muted'>Clôture : {fmtDate(association.applicationDeadline)}</small><Link className='text-link' to={'/associations/' + association._id}>Découvrir →</Link></div>
  </article>
}
export function ApplicationList ({ items, recruiter = false }) {
  if (items.length === 0) return <Empty>Aucune candidature.</Empty>
  return <div className='table-wrap'><table><thead><tr><th>{recruiter ? 'Candidat' : 'Association'}</th><th>Statut</th><th>Préférence</th><th>Date</th><th>Entretien</th><th>Prochaine étape</th><th><span className='sr-only'>Détails</span></th></tr></thead>
    <tbody>{items.map(row => <tr key={row._id}><td><strong>{recruiter ? ((row.candidate?.firstName || '') + ' ' + (row.candidate?.lastName || '')).trim() || 'Profil incomplet' : row.association?.name || 'Association'}</strong></td><td><Badge status={row.status} /></td><td>{row.preferenceRank || '—'}</td><td>{fmtDate(row.submittedAt)}</td><td>{row.interview?.status === 'CONFIRMED' ? fmtDate(row.interview.confirmedSlot.start) : '—'}</td><td>{row.status === 'INTERVIEW_SCHEDULED' && row.interview?.status !== 'CONFIRMED' ? (row.interview?.status === 'PROPOSED' ? 'Choisir un nouveau créneau' : 'Attendre de nouveaux créneaux') : ACTION[row.status]}</td><td><Link className='text-link' to={'/applications/' + row._id}>Ouvrir</Link></td></tr>)}</tbody></table></div>
}
export function Pagination ({ page, limit, total, setPage }) {
  return <div className='pagination'><button className='secondary' disabled={page === 1} onClick={() => setPage(page - 1)}>Précédent</button><span>Page {page} / {Math.max(1, Math.ceil(total / limit))}</span><button className='secondary' disabled={page * limit >= total} onClick={() => setPage(page + 1)}>Suivant</button></div>
}
export function InterviewList ({ items }) {
  return items.length ? <div className='stack'>{items.map(row => <article className='card list-card' key={row._id}><div><strong>{row.associationId?.name || 'Entretien'}</strong><p>{row.status === 'CONFIRMED' ? fmtDate(row.confirmedSlot.start) + ' · ' + row.confirmedSlot.duration + ' min' : row.status === 'PROPOSED' ? 'Créneaux proposés' : 'Annulé'}</p>{row.changeRequestedAt && <p className='muted'>Changement demandé</p>}</div><Link className='text-link' to={'/applications/' + row.applicationId}>Consulter →</Link></article>)}</div> : <Empty>Aucun entretien.</Empty>
}
