// rules to validate a friendly name
const friendlyNameRules = [(v) => !!v || 'Name is required']

// rules to validate an email
const emailRules = [
  (v) => !!v || 'Email required',
  (v) => /\S+@\S+\.\S+/.test(v) || 'Email must be valid',
]

// the rules to validate a file
const fileRules = (mimetype) => {
  return [
    (v) =>
      (v !== null && v !== undefined && v.type === mimetype) ||
      'Incorrect file type',
  ]
}

// rules for asset select
const selectRules = [(v) => !!v || 'Selection required']

export { friendlyNameRules, emailRules, fileRules, selectRules }
