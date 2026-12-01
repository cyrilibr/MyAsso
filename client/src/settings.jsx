import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, getAll } from './api.js'
import { useAuth } from './auth.jsx'
import { Header, Notice, State, useAction, useLoad } from './ui.jsx'
export function Profile () {
  const resource = useLoad('/profile')
  const [all, setAll] = useState([])
  const [catalogError, setCatalogError] = useState('')
  useEffect(() => { getAll('/associations').then(setAll).catch(error => setCatalogError(error.message)) }, [])
  return <><Header title='Mon profil' subtitle='Présentez votre parcours aux associations auxquelles vous postulez.' /><Notice error={catalogError} /><State resource={resource}>{data => <ProfileForm key={data.updatedAt} data={data} all={all} refresh={resource.refresh} />}</State></>
}
function ProfileForm ({ data, all, refresh }) {
  const labels = { firstName: 'Prénom', lastName: 'Nom', promotion: 'Promotion / année', specialization: 'Spécialisation', bio: 'Présentation' }
  const [values, setValues] = useState(Object.fromEntries(Object.keys(labels).map(key => [key, data[key] || ''])))
  const [memberships, setMemberships] = useState((data.currentAssociations || []).map(x => typeof x === 'string' ? x : x._id))
  const action = useAction()
  return <form className='card form' onSubmit={e => { e.preventDefault(); action.run(async () => { await api('/profile', 'PATCH', { ...values, currentAssociations: memberships }); refresh() }) }}><Notice error={action.error} success={action.success} /><div className='grid two'>{Object.entries(labels).map(([key, title]) => <label key={key}>{title}{key === 'bio' ? <textarea value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} maxLength={2000} /> : <input value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} maxLength={key === 'specialization' ? 150 : 100} />}</label>)}</div><fieldset><legend>Associations actuelles</legend><p className='muted'>Visible uniquement pour vous et les associations auprès desquelles vous candidatez.</p>{all.map(a => <label className='check' key={a._id}><input type='checkbox' checked={memberships.includes(a._id)} onChange={e => setMemberships(old => e.target.checked ? [...old, a._id] : old.filter(x => x !== a._id))} />{a.name}</label>)}</fieldset><button disabled={action.busy}>Enregistrer mon profil</button></form>
}
const assocFields = { name: 'Nom', category: 'Catégorie', shortDescription: 'Description courte', description: 'Présentation', mission: 'Mission', recruitmentInfo: 'Informations de recrutement', applicationFormUrl: 'URL du formulaire externe', activities: 'Activités', departments: 'Pôles', desiredProfiles: 'Profils recherchés', contactLinks: 'Liens de contact', socialLinks: 'Réseaux sociaux' }
const arrays = ['activities', 'departments', 'desiredProfiles', 'contactLinks', 'socialLinks']
const localDate = value => {
  if (!value) return ''
  const parts = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(value))
  return parts.replace(' ', 'T')
}
export function AssociationSettings () {
  const resource = useLoad('/associations/mine')
  return <><Header title='Mon association' subtitle='Gérez votre page publique et les paramètres de recrutement.' /><State resource={resource}>{data => <AssociationForm key={data.updatedAt} data={data} refresh={resource.refresh} />}</State></>
}
function AssociationForm ({ data, refresh }) {
  const [values, setValues] = useState(Object.fromEntries(Object.keys(assocFields).map(key => [key, arrays.includes(key) ? (data[key] || []).join('\n') : data[key] || ''])))
  const [open, setOpen] = useState(data.recruitmentOpen)
  const [published, setPublished] = useState(data.published)
  const [deadline, setDeadline] = useState(localDate(data.applicationDeadline))
  const action = useAction()
  return <form className='card form' onSubmit={e => { e.preventDefault(); action.run(async () => { const patch = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, arrays.includes(key) ? value.split('\n').map(x => x.trim()).filter(Boolean) : value])); await api('/associations/mine', 'PATCH', { ...patch, published, recruitmentOpen: open, applicationDeadline: deadline ? new Date(deadline).toISOString() : null }); refresh() }) }}><Notice error={action.error} success={action.success} /><div className='grid two'>{Object.entries(assocFields).map(([key, title]) => <label key={key}>{title}{arrays.includes(key) || ['description', 'mission', 'recruitmentInfo', 'shortDescription'].includes(key) ? <textarea value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} placeholder={arrays.includes(key) ? 'Un élément par ligne' : undefined} /> : <input type={key === 'applicationFormUrl' ? 'url' : 'text'} required={['name', 'category'].includes(key)} value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} />}</label>)}</div><fieldset><legend>Recrutement</legend><label className='check'><input type='checkbox' checked={published} onChange={e => setPublished(e.target.checked)} /> Page publiée</label><label className='check'><input type='checkbox' checked={open} onChange={e => setOpen(e.target.checked)} /> Recrutement ouvert</label><label>Date limite (heure locale)<input type='datetime-local' value={deadline} onChange={e => setDeadline(e.target.value)} /></label><small className='muted'>Fermer le recrutement préserve les candidatures existantes.</small></fieldset><button disabled={action.busy}>Enregistrer</button></form>
}
export function Account () {
  const { user, logout, clear } = useAuth()
  const navigate = useNavigate()
  const action = useAction()
  return <><Header title='Mon compte' subtitle='Paramètres de votre session.' /><article className='card form'><p><strong>{user.email}</strong></p><p className='muted'>{user.role === 'APPLICANT' ? 'Compte étudiant' : 'Compte association'}</p><Notice error={action.error} success={action.success} /><button className='secondary' disabled={action.busy} onClick={() => action.run(async () => { await logout(); navigate('/') })}>Se déconnecter</button>{user.role === 'APPLICANT' && <><h2>Suppression du compte</h2><p>Votre profil sera anonymisé et vos candidatures actives retirées. L’historique de recrutement est conservé.</p><button className='danger' disabled={action.busy} onClick={() => { if (window.confirm('Anonymiser définitivement votre compte ?')) action.run(async () => { await api('/account', 'DELETE', { confirmed: true }); clear(); navigate('/') }) }}>Supprimer mon compte</button></>}</article></>
}
