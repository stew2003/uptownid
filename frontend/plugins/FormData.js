export default (object) => {
  const data = new FormData()
  Object.keys(object).forEach((key) => {
    data.append(key, object[key])
  })
  return data
}
