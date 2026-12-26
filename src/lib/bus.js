/* React ilə 3D səhnə arasında kiçik hadisə körpüsü */
const map = new Map()
export const on = (name, fn) => {
  if (!map.has(name)) map.set(name, new Set())
  map.get(name).add(fn)
  return () => map.get(name).delete(fn)
}
export const emit = (name, data) => map.get(name)?.forEach((fn) => fn(data))
