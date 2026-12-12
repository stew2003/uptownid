export default defineEventHandler(async (event) => {
  await deleteVariants([await routeId(event)])
  setResponseStatus(event, 204)
})
