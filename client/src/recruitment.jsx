import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, getAll, query } from './api.js'
import { useAuth } from './auth.jsx'
import {
  STATUS,
  activeStatuses,
  Badge,
  Empty,
  Header,
  InterviewList,
  ApplicationList,
  Loading,
  Notice,
  OpenBadge,
  Pagination,
  State,
  fmtDate,
  useAction,
  useLoad
} from './ui.jsx'

const notificationLabels = {
  'A new candidate submitted an application': 'Une nouvelle candidature a été déposée.',
  'New interview slots available': 'De nouveaux créneaux d’entretien sont disponibles.',
  'Interview confirmed': 'Votre entretien est confirmé.',
  'Candidate confirmed an interview': 'Le candidat a confirmé son entretien.',
  'Candidate cancelled interview': 'Le candidat a annulé son entretien.',
  'Candidate requests new slots': 'Le candidat a demandé de nouveaux créneaux.',
  'Interview cancelled': 'Votre entretien a été annulé.',
  'Change requested': 'Votre demande de changement a été envoyée.'
}

function notificationText (message) {
  const submitted = 'Application submitted to '
  if (message.startsWith(submitted)) return 'Candidature envoyée à ' + message.slice(submitted.length) + '.'
  const match = message.match(/^(.+?)\s*:\s*([A-Z_]+)$/)
  if (match && STATUS[match[2]]) {
    return (match[1] === 'Application status' ? 'Candidature' : match[1]) + ' : ' + STATUS[match[2]]
  }
  return notificationLabels[message] || message
}

export function Dashboard () {
  const { user } = useAuth()
  const recruiter = user.role === 'ASSOCIATION'
  const resource = useLoad('/dashboard')
  return (
    <>
      <Header
        title={recruiter ? 'Espace recrutement' : 'Mon tableau de bord'}
        subtitle={
          recruiter
            ? 'Gérez les candidatures et les entretiens de votre association.'
            : 'Retrouvez vos candidatures, préférences et rendez-vous.'
        }
        action={
          <Link className='button' to={recruiter ? '/association/settings' : '/associations'}>
            {recruiter ? 'Gérer mon association' : 'Découvrir les associations'}
          </Link>
        }
      />
      <State resource={resource}>
        {(data) => (
          <div className='stack dashboard'>
            <div className='grid four'>
              {[
                ['Candidatures', data.total, '/applications'],
                ['Candidatures actives', data.active],
                ['Entretiens à venir', data.upcoming.length, '/interviews'],
                ['Notifications non lues', data.unread, '/notifications']
              ].map(([label, value, to]) => {
                const content = (
                  <>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </>
                )
                return to
                  ? (
                  <Link className='card metric' key={label} to={to}>
                    {content}
                  </Link>
                    )
                  : (
                  <div className='card metric' key={label}>
                    {content}
                  </div>
                    )
              })}
            </div>
            {recruiter && (
              <section className='card'>
                <div className='section-heading'>
                  <h2>Campagne de recrutement</h2>
                  <Link className='text-link' to='/association/settings'>
                    Modifier les paramètres
                  </Link>
                </div>
                <p className='workflow-status'>
                  <OpenBadge value={data.recruitment?.open} /> Clôture : {fmtDate(data.recruitment?.deadline)}
                </p>
                <div className='grid three status-counts'>
                  {Object.entries(data.counts).map(([status, count]) => (
                    <div className='list-card' key={status}>
                      <Badge status={status} />
                      <strong>{count}</strong>
                    </div>
                  ))}
                </div>
              </section>
            )}
            <section>
              <div className='section-heading'>
                <h2>{recruiter ? 'Derniers candidats' : 'Dernières candidatures'}</h2>
                <Link className='text-link' to='/applications'>
                  Tout afficher
                </Link>
              </div>
              <ApplicationList items={data.recent} recruiter={recruiter} />
            </section>
            <section>
              <div className='section-heading'>
                <h2>Prochains entretiens</h2>
                <Link className='text-link' to='/interviews'>
                  Tous les entretiens
                </Link>
              </div>
              <InterviewList items={data.upcoming} />
            </section>
            <section className='card'>
              <div className='section-heading'>
                <h2>Notifications récentes</h2>
                <Link className='text-link' to='/notifications'>
                  Toutes les notifications
                </Link>
              </div>
              {data.recentNotifications?.length
                ? (
                <ul className='dashboard-list'>
                  {data.recentNotifications.map((n) => (
                    <li key={n._id}>
                      {notificationText(n.message)}
                      <small className='muted'>{fmtDate(n.createdAt)}</small>
                    </li>
                  ))}
                </ul>
                  )
                : (
                <p className='muted'>Aucune notification.</p>
                  )}
            </section>
            {!recruiter && (
              <div className='grid two'>
                <section className='card'>
                  <div className='section-heading'>
                    <h2>Mes préférences</h2>
                    <Link className='text-link' to='/preferences'>
                      Réorganiser
                    </Link>
                  </div>
                  {data.preferences.length
                    ? (
                    <ol>
                      {data.preferences.map((row) => (
                        <li key={row._id} value={row.preferenceRank}>
                          {row.association?.name}
                        </li>
                      ))}
                    </ol>
                      )
                    : (
                    <p className='muted'>Aucune préférence.</p>
                      )}
                </section>
                <section className='card'>
                  <div className='section-heading'>
                    <h2>Associations qui recrutent</h2>
                    <Link className='text-link' to='/associations'>
                      Voir l’annuaire
                    </Link>
                  </div>
                  {data.recruitingAssociations.length
                    ? (
                    <ul className='dashboard-list'>
                      {data.recruitingAssociations.map((a) => (
                        <li key={a._id}>
                          <Link className='text-link' to={'/associations/' + a._id}>
                            {a.name}
                          </Link>
                          <small className='muted'>{fmtDate(a.applicationDeadline)}</small>
                        </li>
                      ))}
                    </ul>
                      )
                    : (
                    <p className='muted'>Aucun recrutement ouvert pour le moment.</p>
                      )}
                </section>
              </div>
            )}
          </div>
        )}
      </State>
    </>
  )
}
export function Applications () {
  const { user } = useAuth()
  const recruiter = user.role === 'ASSOCIATION'
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('date')
  const [page, setPage] = useState(1)
  const resource = useLoad(query('/applications', { q, status, sort, page, limit: 20 }))
  return (
    <>
      <Header
        title={recruiter ? 'Candidats' : 'Mes candidatures'}
        subtitle={
          recruiter
            ? 'Recherchez un candidat et suivez sa progression.'
            : 'Suivez vos candidatures et leurs prochaines étapes.'
        }
      />
      <div className='filters'>
        <label>
          Recherche
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
            placeholder={recruiter ? 'Nom du candidat' : 'Association'}
          />
        </label>
        <label>
          Statut
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
          >
            <option value=''>Tous</option>
            {Object.entries(STATUS).map(([key, text]) => (
              <option key={key} value={key}>
                {text}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tri
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value)
              setPage(1)
            }}
          >
            <option value='date'>Date</option>
            <option value='rank'>Préférence</option>
            <option value='status'>Statut</option>
          </select>
        </label>
      </div>
      <State resource={resource}>
        {(data) => (
          <>
            <ApplicationList items={data.items} recruiter={recruiter} />
            <Pagination page={page} total={data.total} limit={20} setPage={setPage} />
          </>
        )}
      </State>
    </>
  )
}
const transitions = {
  SUBMITTED: ['UNDER_REVIEW'],
  UNDER_REVIEW: ['FORM_VALIDATED', 'REJECTED'],
  INTERVIEW_SCHEDULED: ['ACCEPTED', 'WAITLISTED', 'REJECTED'],
  WAITLISTED: ['ACCEPTED', 'REJECTED']
}
const transitionLabels = {
  UNDER_REVIEW: 'Prendre en charge',
  FORM_VALIDATED: 'Valider le formulaire',
  ACCEPTED: 'Accepter',
  WAITLISTED: 'Mettre en liste d’attente',
  REJECTED: 'Refuser'
}
const blankSlot = () => ({
  start: '',
  duration: 30,
  location: '',
  room: '',
  meetingUrl: '',
  instructions: ''
})
function SlotForm ({ application, refresh }) {
  const [slots, setSlots] = useState([blankSlot()])
  const [allowed, setAllowed] = useState(true)
  const action = useAction()
  return (
    <form
      className='card form'
      onSubmit={(e) => {
        e.preventDefault()
        action.run(async () => {
          await api('/interviews/' + application + '/propose', 'POST', {
            slots: slots.map((s) => ({
              ...s,
              start: new Date(s.start).toISOString(),
              duration: Number(s.duration)
            })),
            changesAllowed: allowed
          })
          refresh()
        }, 'Créneaux proposés.')
      }}
    >
      <h2>Proposer des créneaux</h2>
      <Notice error={action.error} success={action.success} />
      {slots.map((slot, index) => (
        <fieldset key={index}>
          <legend>Créneau {index + 1}</legend>
          <div className='grid two'>
            {Object.entries({
              start: 'Date et heure locales',
              duration: 'Durée (min)',
              location: 'Lieu',
              room: 'Salle',
              meetingUrl: 'Lien de réunion',
              instructions: 'Instructions'
            }).map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  required={['start', 'duration'].includes(key)}
                  type={
                    key === 'start'
                      ? 'datetime-local'
                      : key === 'duration'
                        ? 'number'
                        : key === 'meetingUrl'
                          ? 'url'
                          : 'text'
                  }
                  min={key === 'duration' ? 5 : undefined}
                  max={key === 'duration' ? 240 : undefined}
                  value={slot[key]}
                  onChange={(e) =>
                    setSlots((old) => old.map((s, i) => (i === index ? { ...s, [key]: e.target.value } : s)))
                  }
                />
              </label>
            ))}
          </div>
          {slots.length > 1 && (
            <button
              type='button'
              className='secondary'
              onClick={() => setSlots((old) => old.filter((_, i) => i !== index))}
            >
              Retirer ce créneau
            </button>
          )}
        </fieldset>
      ))}
      <label className='check'>
        <input type='checkbox' checked={allowed} onChange={(e) => setAllowed(e.target.checked)} /> Autoriser
        les demandes de changement et annulations
      </label>
      <div className='actions'>
        <button
          type='button'
          className='secondary'
          disabled={slots.length >= 20}
          onClick={() => setSlots((old) => [...old, blankSlot()])}
        >
          Ajouter un créneau
        </button>
        <button disabled={action.busy}>{action.busy ? 'Envoi…' : 'Envoyer les propositions'}</button>
      </div>
    </form>
  )
}
export function ApplicationDetail () {
  const { id } = useParams()
  const { user } = useAuth()
  const recruiter = user.role === 'ASSOCIATION'
  const resource = useLoad('/applications/' + id)
  const action = useAction()
  const [verified, setVerified] = useState(false)
  const perform = (path, method, data, message) =>
    action.run(async () => {
      await api(path, method, data)
      resource.refresh()
    }, message)
  return (
    <State resource={resource}>
      {(row) => (
        <>
          <Link className='text-link back-link' to='/applications'>
            ← {recruiter ? 'Candidats' : 'Mes candidatures'}
          </Link>
          <Header
            title={
              recruiter
                ? ((row.candidate?.firstName || '') + ' ' + (row.candidate?.lastName || '')).trim() ||
                  'Candidat'
                : row.association?.name || 'Candidature'
            }
            subtitle={'Déposée le ' + fmtDate(row.submittedAt)}
            action={<Badge status={row.status} />}
          />
          <Notice error={action.error} success={action.success} />
          <div className='detail-grid'>
            <div className='stack'>
              {recruiter && row.candidate && (
                <article className='card'>
                  <h2>Profil du candidat</h2>
                  <p>Promotion : {row.candidate.promotion || 'Non renseignée'}</p>
                  <p>Spécialisation : {row.candidate.specialization || 'Non renseignée'}</p>
                  <p>{row.candidate.bio}</p>
                  <h3>Associations actuelles</h3>
                  <p>
                    {row.candidate.currentAssociations?.map((a) => a.name).join(', ') || 'Aucune déclarée'}
                  </p>
                  <p>
                    Rang pour votre association : <strong>{row.preferenceRank || '—'}</strong>
                  </p>
                </article>
              )}
              <article className='card'>
                <h2>Historique</h2>
                <ol className='timeline'>
                  {row.statusHistory.map((event, i) => (
                    <li key={i}>
                      <Badge status={event.status} />
                      <p className='muted small'>{fmtDate(event.changedAt)}</p>
                    </li>
                  ))}
                </ol>
              </article>
              {row.interview && (
                <article className='card form'>
                  <h2>Entretien</h2>
                  {row.interview.status === 'CONFIRMED'
                    ? (
                    <>
                      <strong>
                        {fmtDate(row.interview.confirmedSlot.start)} · {row.interview.confirmedSlot.duration}{' '}
                        min
                      </strong>
                      <p>
                        {row.interview.confirmedSlot.location} {row.interview.confirmedSlot.room}
                      </p>
                      {row.interview.confirmedSlot.meetingUrl && (
                        <a
                          className='text-link'
                          href={row.interview.confirmedSlot.meetingUrl}
                          target='_blank'
                          rel='noreferrer'
                        >
                          Rejoindre la réunion ↗
                        </a>
                      )}
                      <p>{row.interview.confirmedSlot.instructions}</p>
                      {row.interview.changeRequestedAt && (
                        <Notice success='Demande de changement en attente.' />
                      )}
                      {!recruiter &&
                        row.status === 'INTERVIEW_SCHEDULED' &&
                        row.interview.changesAllowed &&
                        new Date(row.interview.confirmedSlot.start) > new Date() && (
                          <div className='actions'>
                            <button
                              className='secondary'
                              disabled={action.busy || !!row.interview.changeRequestedAt}
                              onClick={() =>
                                perform('/interviews/' + id + '/change', 'POST', {}, 'Demande envoyée.')
                              }
                            >
                              Demander un changement
                            </button>
                            <button
                              className='danger'
                              disabled={action.busy}
                              onClick={() => {
                                if (window.confirm('Annuler cet entretien ?')) { perform('/interviews/' + id + '/cancel', 'POST', {}, 'Entretien annulé.') }
                              }}
                            >
                              Annuler
                            </button>
                          </div>
                      )}
                    </>
                      )
                    : row.interview.status === 'PROPOSED'
                      ? (
                    <div className='stack'>
                      {row.interview.proposedSlots
                        .filter((slot) => recruiter || new Date(slot.start) > new Date())
                        .map((slot) => (
                          <div className='list-card' key={slot._id}>
                            <div>
                              <strong>{fmtDate(slot.start)}</strong>
                              <p>
                                {slot.duration} min · {slot.location} {slot.room}
                              </p>
                              {slot.instructions && <p>{slot.instructions}</p>}
                            </div>
                            {!recruiter && (
                              <button
                                disabled={action.busy}
                                onClick={() =>
                                  perform(
                                    '/interviews/' + id + '/confirm',
                                    'POST',
                                    { slotId: slot._id },
                                    'Entretien confirmé.'
                                  )
                                }
                              >
                                Confirmer
                              </button>
                            )}
                          </div>
                        ))}
                    </div>
                        )
                      : (
                    <p>Entretien annulé. En attente de nouvelles propositions.</p>
                        )}
                </article>
              )}
              {recruiter &&
                (row.status === 'FORM_VALIDATED' ||
                  row.status === 'INTERVIEW_PROPOSED' ||
                  (row.status === 'INTERVIEW_SCHEDULED' && row.interview?.status !== 'CONFIRMED') ||
                  (row.status === 'INTERVIEW_SCHEDULED' && row.interview?.changeRequestedAt)) && (
                  <SlotForm application={id} refresh={resource.refresh} />
              )}
            </div>
            <aside className='card sticky'>
              <h2>{recruiter ? 'Actions de recrutement' : 'Ma candidature'}</h2>
              <p>Préférence : {row.preferenceRank || '—'}</p>
              {recruiter
                ? (
                <>
                  {row.status === 'UNDER_REVIEW' && (
                    <label className='check'>
                      <input
                        type='checkbox'
                        checked={verified}
                        onChange={(e) => setVerified(e.target.checked)}
                      />{' '}
                      J’ai vérifié manuellement le formulaire externe du candidat.
                    </label>
                  )}
                  {(transitions[row.status] || []).map((status) => (
                    <button
                      key={status}
                      className={status === 'REJECTED' ? 'danger' : 'secondary'}
                      disabled={action.busy || (status === 'FORM_VALIDATED' && !verified)}
                      onClick={() => {
                        if (
                          ['ACCEPTED', 'REJECTED', 'WAITLISTED'].includes(status) &&
                          !window.confirm('Confirmer la décision : « ' + transitionLabels[status] + ' » ?')
                        ) { return }
                        perform(
                          '/applications/' + id + '/status',
                          'PATCH',
                          { status, externalVerified: status === 'FORM_VALIDATED' ? verified : undefined },
                          'Statut mis à jour.'
                        )
                      }}
                    >
                      {transitionLabels[status]}
                    </button>
                  ))}
                </>
                  )
                : (
                <>
                  {activeStatuses.includes(row.status) && (
                    <button
                      className='danger'
                      disabled={action.busy}
                      onClick={() => {
                        if (window.confirm('Retirer cette candidature ?')) { perform('/applications/' + id + '/withdraw', 'POST', {}, 'Candidature retirée.') }
                      }}
                    >
                      Retirer ma candidature
                    </button>
                  )}
                  <Link className='text-link' to='/preferences'>
                    Mes préférences
                  </Link>
                </>
                  )}
            </aside>
          </div>
        </>
      )}
    </State>
  )
}
export function Preferences () {
  const [rows, setRows] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [revision, setRevision] = useState(0)
  const action = useAction()
  useEffect(() => {
    let live = true
    setLoadError('')
    getAll('/applications')
      .then((items) => {
        if (live) {
          setRows(
            items
              .filter((x) => activeStatuses.includes(x.status))
              .sort((a, b) => a.preferenceRank - b.preferenceRank)
          )
        }
      })
      .catch((err) => {
        if (live) setLoadError(err.message)
      })
    return () => {
      live = false
    }
  }, [revision])
  function move (index, offset) {
    setRows((old) => {
      const copy = [...old]
      ;[copy[index], copy[index + offset]] = [copy[index + offset], copy[index]]
      return copy
    })
  }
  return (
    <>
      <Header
        title='Mes préférences'
        subtitle='Classez vos candidatures actives. Les associations ne voient que leur propre rang.'
      />
      <Notice error={loadError || action.error} success={action.success} />
      {loadError
        ? (
        <button onClick={() => setRevision((x) => x + 1)}>Réessayer</button>
          )
        : rows == null
          ? (
        <Loading />
            )
          : rows.length
            ? (
        <div className='stack'>
          {rows.map((row, i) => (
            <article className='card rank-row' key={row._id}>
              <span className='rank-number'>{i + 1}</span>
              <div>
                <strong>{row.association?.name}</strong>
                <p>
                  <Badge status={row.status} />
                </p>
              </div>
              <div className='actions'>
                <button
                  className='secondary'
                  aria-label={'Monter ' + row.association?.name}
                  disabled={i === 0 || action.busy}
                  onClick={() => move(i, -1)}
                >
                  ↑
                </button>
                <button
                  className='secondary'
                  aria-label={'Descendre ' + row.association?.name}
                  disabled={i === rows.length - 1 || action.busy}
                  onClick={() => move(i, 1)}
                >
                  ↓
                </button>
              </div>
            </article>
          ))}
          <div className='actions'>
            <button
              disabled={action.busy}
              onClick={() =>
                action.run(async () => {
                  await api('/applications/preferences', 'PUT', { order: rows.map((x) => x._id) })
                  setRevision((x) => x + 1)
                })
              }
            >
              Enregistrer le classement
            </button>
            <button className='secondary' disabled={action.busy} onClick={() => setRevision((x) => x + 1)}>
              Réinitialiser
            </button>
          </div>
        </div>
              )
            : (
        <Empty>
          <strong>Aucune candidature à classer.</strong>
          <p>Vos candidatures actives apparaîtront ici.</p>
          <Link to='/associations'>Explorer l’annuaire</Link>
        </Empty>
              )}
    </>
  )
}
export function Interviews () {
  const resource = useLoad('/interviews')
  const [filter, setFilter] = useState('upcoming')
  return (
    <>
      <Header title='Entretiens' subtitle='Vos rendez-vous et propositions de créneaux (heure de Paris).' />
      <label className='filter-single'>
        Afficher
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value='upcoming'>À venir</option>
          <option value='all'>Tous les entretiens</option>
          <option value='proposed'>Propositions</option>
        </select>
      </label>
      <State resource={resource}>
        {(data) => (
          <InterviewList
            items={data.filter(
              (row) =>
                filter === 'all' ||
                (filter === 'proposed'
                  ? row.status === 'PROPOSED'
                  : row.status === 'CONFIRMED' && new Date(row.confirmedSlot.start) >= new Date())
            )}
          />
        )}
      </State>
    </>
  )
}
export function Notifications () {
  const [page, setPage] = useState(1)
  const resource = useLoad(query('/notifications', { page, limit: 20 }))
  const action = useAction()
  const mark = (path) =>
    action.run(async () => {
      await api(path, 'PATCH', {})
      resource.refresh()
    })
  return (
    <>
      <Header
        title='Notifications'
        subtitle='Suivez les changements de vos candidatures et entretiens.'
        action={
          <button
            className='secondary'
            disabled={action.busy}
            onClick={() => mark('/notifications/read-all')}
          >
            Tout marquer comme lu
          </button>
        }
      />
      <Notice error={action.error} success={action.success} />
      <State resource={resource}>
        {(data) => (
          <>
            <p className='muted notification-count' role='status'>
              {data.unread === 1 ? '1 notification non lue' : data.unread + ' notifications non lues'}
            </p>
            {data.items.length
              ? (
              <div className='stack'>
                {data.items.map((row) => (
                  <article className={row.readAt ? 'card list-card' : 'card list-card unread'} key={row._id}>
                    <div>
                      <strong>{notificationText(row.message)}</strong>
                      <p className='muted small'>
                        {fmtDate(row.createdAt)} · {row.readAt ? 'Lue' : 'Non lue'}
                      </p>
                      {row.applicationId && (
                        <Link className='text-link' to={'/applications/' + row.applicationId}>
                          Voir la candidature
                        </Link>
                      )}
                    </div>
                    {!row.readAt && (
                      <button
                        className='secondary'
                        disabled={action.busy}
                        onClick={() => mark('/notifications/' + row._id + '/read')}
                      >
                        Marquer comme lu
                      </button>
                    )}
                  </article>
                ))}
              </div>
                )
              : (
              <Empty>Aucune notification.</Empty>
                )}
            <Pagination page={page} limit={20} total={data.total} setPage={setPage} />
          </>
        )}
      </State>
    </>
  )
}
