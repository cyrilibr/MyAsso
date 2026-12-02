import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, getAll } from './api.js'
import { useAuth } from './auth.jsx'
import { Header, Notice, State, useAction, useLoad } from './ui.jsx'

export function Profile () {
  const resource = useLoad('/profile')
  const [all, setAll] = useState([])
  const [catalogError, setCatalogError] = useState('')
  const action = useAction()

  useEffect(() => {
    getAll('/associations').then(setAll).catch(error => setCatalogError(error.message))
  }, [])

  return (
    <>
      <Header title='Mon profil' subtitle='Présentez votre parcours aux associations auxquelles vous postulez.' />
      <Notice error={catalogError} />
      <State resource={resource}>{data => <ProfileForm key={data.updatedAt} data={data} all={all} action={action} refresh={resource.refresh} />}</State>
    </>
  )
}

function ProfileForm ({ data, all, action, refresh }) {
  const labels = { firstName: 'Prénom', lastName: 'Nom', promotion: 'Promotion / année', specialization: 'Spécialisation', bio: 'Présentation' }
  const [values, setValues] = useState(Object.fromEntries(Object.keys(labels).map(key => [key, data[key] || ''])))
  const [memberships, setMemberships] = useState((data.currentAssociations || []).map(x => typeof x === 'string' ? x : x._id))

  function submit (e) {
    e.preventDefault()
    action.run(async () => {
      await api('/profile', 'PATCH', { ...values, currentAssociations: memberships })
      refresh()
    })
  }

  return (
    <form className='form' onSubmit={submit}>
      <section className='card form'>
        <h2>Informations personnelles</h2>
        <div className='grid two'>{Object.entries(labels).map(([key, title]) => (
          <label key={key} className={key === 'bio' ? 'field-wide' : undefined}>
            {title}
            {key === 'bio'
              ? <textarea value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} maxLength={2000} />
              : <input value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} maxLength={key === 'specialization' ? 150 : 100} />}
          </label>
        ))}</div>
      </section>
      <fieldset className='card'>
        <legend>Associations actuelles</legend>
        <p className='muted'>Visible uniquement pour vous et les associations auprès desquelles vous candidatez.</p>
        <div className='grid two membership-list'>
          {all.map(a => <label className='check' key={a._id}><input type='checkbox' checked={memberships.includes(a._id)} onChange={e => setMemberships(old => e.target.checked ? [...old, a._id] : old.filter(x => x !== a._id))} />{a.name}</label>)}
        </div>
      </fieldset>
      <div className='form-actions'>
        <button disabled={action.busy}>{action.busy ? 'Enregistrement…' : 'Enregistrer mon profil'}</button>
        <Notice error={action.error} success={action.success} />
      </div>
    </form>
  )
}

const groups = {
  'Page publique': { name: 'Nom', category: 'Catégorie', shortDescription: 'Description courte', description: 'Présentation', mission: 'Mission', activities: 'Activités', departments: 'Pôles', contactLinks: 'Liens de contact', socialLinks: 'Réseaux sociaux' },
  Recrutement: { desiredProfiles: 'Profils recherchés', recruitmentInfo: 'Informations de recrutement', applicationFormUrl: 'URL du formulaire externe' }
}
const arrays = ['activities', 'departments', 'desiredProfiles', 'contactLinks', 'socialLinks']
const textAreas = [...arrays, 'description', 'mission', 'recruitmentInfo', 'shortDescription']
const localDate = value => {
  if (!value) return ''
  const time = new Date(value)
  return new Date(time.getTime() - time.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export function AssociationSettings () {
  const resource = useLoad('/associations/mine')
  const action = useAction()
  return (
    <>
      <Header title='Mon association' subtitle='Modifiez votre fiche publique et les paramètres de recrutement.' />
      <State resource={resource}>{data => <AssociationForm key={data.updatedAt} data={data} action={action} refresh={resource.refresh} />}</State>
    </>
  )
}

function AssociationForm ({ data, action, refresh }) {
  const fields = Object.keys({ ...groups['Page publique'], ...groups.Recrutement })
  const [values, setValues] = useState(Object.fromEntries(fields.map(key => [key, arrays.includes(key) ? (data[key] || []).join('\n') : data[key] || ''])))
  const [open, setOpen] = useState(data.recruitmentOpen)
  const [published, setPublished] = useState(data.published)
  const [deadline, setDeadline] = useState(localDate(data.applicationDeadline))

  function submit (e) {
    e.preventDefault()
    action.run(async () => {
      const patch = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, arrays.includes(key) ? value.split('\n').map(x => x.trim()).filter(Boolean) : value]))
      await api('/associations/mine', 'PATCH', { ...patch, published, recruitmentOpen: open, applicationDeadline: deadline ? new Date(deadline).toISOString() : null })
      refresh()
    })
  }

  return (
    <form className='form' onSubmit={submit}>
      {Object.entries(groups).map(([group, labels]) => (
        <fieldset className='card' key={group}>
          <legend>{group}</legend>
          <div className='grid two'>
            {Object.entries(labels).map(([key, title]) => (
              <label key={key} className={['description', 'mission', 'shortDescription', 'recruitmentInfo'].includes(key) ? 'field-wide' : undefined}>
                {title}
                {textAreas.includes(key)
                  ? <textarea value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} placeholder={arrays.includes(key) ? 'Un élément par ligne' : undefined} />
                  : <input type={key === 'applicationFormUrl' ? 'url' : 'text'} required={['name', 'category'].includes(key)} value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} />}
              </label>
            ))}
          </div>
          {group === 'Page publique'
            ? <div className='form-actions'>
              <label className='check'><input type='checkbox' checked={published} onChange={e => setPublished(e.target.checked)} /> Page publiée</label>
              {data.published && <Link className='text-link' to={'/associations/' + data._id}>Voir la fiche publique ↗</Link>}
            </div>
            : <>
              <label className='check'><input type='checkbox' checked={open} onChange={e => setOpen(e.target.checked)} /> Recrutement ouvert</label>
              <label className='date-field'>Date limite (heure locale)<input type='datetime-local' value={deadline} onChange={e => setDeadline(e.target.value)} /></label>
              <small className='muted'>Fermer le recrutement préserve les candidatures existantes.</small>
            </>}
        </fieldset>
      ))}
      <div className='form-actions'>
        <button disabled={action.busy}>{action.busy ? 'Enregistrement…' : 'Enregistrer'}</button>
        <Notice error={action.error} success={action.success} />
      </div>
    </form>
  )
}

export function Account () {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const action = useAction()

  function removeAccount () {
    if (!window.confirm('Supprimer votre compte et retirer vos candidatures actives ?')) return
    action.run(async () => {
      await api('/account', 'DELETE', { confirmed: true })
      window.location.replace('/')
    })
  }

  return (
    <>
      <Header title='Mon compte' subtitle='Consultez les informations de votre compte et gérez votre session.' />
      <div className='stack'>
        <Notice error={action.error} />
        <section className='card form'>
          <div><h2>Votre session</h2><p><strong>{user.email}</strong></p><p className='muted'>{user.role === 'APPLICANT' ? 'Compte étudiant' : 'Compte association'}</p></div>
          <button className='secondary' disabled={action.busy} onClick={() => action.run(async () => { await logout(); navigate('/') })}>Se déconnecter</button>
        </section>
        {user.role === 'APPLICANT' && <section className='card account-danger'>
          <h2>Suppression du compte</h2>
          <p>Votre profil sera anonymisé et vos candidatures actives retirées. L’historique de recrutement est conservé.</p>
          <button className='danger' disabled={action.busy} onClick={removeAccount}>Supprimer mon compte</button>
        </section>}
      </div>
    </>
  )
}
