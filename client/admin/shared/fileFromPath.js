// fake a file from a space image path
export default function (path) {
  return {
    // eslint-disable-next-line no-useless-escape
    name: path.replace(/^.*[\\\/]/, ''),
    type: 'image/png',
    isSpacesImage: true,
    src: path,
  }
}
