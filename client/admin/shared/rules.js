// rules to validate a friendly name
export const friendlyNameRules = [(v) => !!v || 'Name is required']

// rules to validate an email
export const emailRules = [
  (v) => !!v || 'Email required',
  (v) => /\S+@\S+\.\S+/.test(v) || 'Email must be valid',
]

// the rules to validate a file
export const fileRules = (mimetype) => {
  return [
    (v) =>
      (v !== null && v !== undefined && v.type === mimetype) ||
      'Incorrect file type',
  ]
}

// rules for asset select
export const selectRules = [(v) => !!v || 'Selection required']


