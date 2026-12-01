export const associations = ['Robotique', 'Solidarité', 'Culture', 'Sport', 'Environnement']
export function addAssociation (name) { associations.push(name) }
export function findAssociation (name) { return associations.includes(name) ? 'Association found' : 'Association not found' }
