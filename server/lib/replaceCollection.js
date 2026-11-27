import mongoose from 'mongoose'

export function replaceCollection(Model, documents, updateRelatedContent) {
  return mongoose.connection.transaction(async (session) => {
    await Model.deleteMany({}, { session })
    await Model.insertMany(documents, { session })
    if (updateRelatedContent) await updateRelatedContent(session)
  })
}
