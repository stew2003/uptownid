const AWS = require('aws-sdk')
const Errors = require('../utils/errors')
const config = require('../utils/config')

// Configure client for use with Spaces
const endpoint = new AWS.Endpoint(config.aws.endpoint)
const s3 = new AWS.S3({
  endpoint,
  accessKeyId: config.aws.key,
  secretAccessKey: config.aws.secret
})

module.exports = {
  // upload a file to the bucket
  upload: async (file, path) => {
    try {
      await s3
        .putObject({
          Body: file.data,
          Bucket: config.aws.bucket,
          Key: path,
          ACL: 'public-read',
          ContentType: file.mimetype
        })
        .promise()
      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // move a file in the system
  move: async (oldPath, newPath) => {
    try {
      // if they are the same then you don't have to do anything
      if (oldPath === newPath) {
        return
      }

      // move the file to a new upload location
      await s3
        .copyObject({
          Bucket: config.aws.bucket,
          CopySource: `${config.aws.bucket}/${oldPath}`,
          Key: newPath,
          ACL: 'public-read'
        })
        .promise()

      // delete the old object
      await s3
        .deleteObject({ Bucket: config.aws.bucket, Key: oldPath })
        .promise()

      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  },

  // delete a file in the system
  delete: async (path) => {
    try {
      await s3.deleteObject({ Bucket: config.aws.bucket, Key: path }).promise()
      return
    } catch (err) {
      throw new Errors.InternalServerError(err.message)
    }
  }
}
