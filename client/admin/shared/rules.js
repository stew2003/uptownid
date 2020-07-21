// rules to validate a friendly name
const friendlyNameRules = [(v) => !!v || 'Name is required']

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

export { friendlyNameRules, fileRules, selectRules }
