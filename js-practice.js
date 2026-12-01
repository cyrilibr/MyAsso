// Lab 5 — independent JavaScript practice with fictional data.
import { associations, addAssociation, findAssociation } from './scripts/associationData.js'
const platform = 'MyAsso'
let count = associations.length
let open = true
console.log('Welcome to ' + platform + ': ' + count + ' associations')
open = false
if (!open) console.log('Recruitment is closed')
for (const [index, name] of associations.entries()) console.log('Association #' + (index + 1) + ': ' + name)
addAssociation('Finance')
count = associations.length
console.log(count, findAssociation('Sport'))
const applicant = { name: 'Camille Demo', year: 4, memberships: ['Sport'], profile: { promotion: 'A4', specialization: 'Data' } }
console.log(applicant.profile.promotion, applicant.memberships.length)
applicant.memberships.push('Culture')
console.log(applicant)
const candidates = [{ id: 1, name: 'Alex', year: 3 }, { id: 2, name: 'Camille', year: 4 }, { id: 3, name: 'Sam', year: 5 }]
const filterByYear = min => candidates.filter(x => x.year > min)
const addCandidate = (name, year) => candidates.push({ id: candidates.length + 1, name, year })
console.log(filterByYear(3))
addCandidate('Robin', 2)
console.log(candidates)
function createInterview (candidate, association, date) {
  if (!candidate || !association || !date) throw new Error('Missing required fields')
  return { candidate, association, date }
}
try {
  console.log(createInterview('Alex', 'Sport', '2027-01-10'))
  console.log(createInterview('Alex'))
} catch (error) { console.log(error.message) }
const getData = async () => ({ name: platform, associations: count })
console.log(await getData())
