<template>
  <!-- eslint-disable vue/no-v-html -->
  <span style="width: 100%;" v-html="content" />
</template>

<script>
const { parse, stringify } = require('svgson')

export default {
  props: {
    src: {
      type: String,
      required: true
    },
    id: {
      type: String,
      default: null
    }
  },
  data() {
    return { content: '' }
  },
  watch: {
    src: {
      immediate: true,
      async handler(src) {
        const content = await this.$axios.$get(
          `http://localhost:8080/${this.src.replace('/app/', '')}`
        )
        if (this.id) {
          const parsedSvg = await parse(content)
          if (parsedSvg.children[0].children.length > 1) {
            // loop through each of the "path" elements of the svg
            for (let i = 0; i < parsedSvg.children[0].children.length; i += 1) {
              if (parsedSvg.children[0].children[i].attributes.id === this.id) {
                parsedSvg.children[0].children[i].attributes.stroke = 'blue'
                parsedSvg.children[0].children[i].attributes['stroke-width'] =
                  '2px'
              }
            }
            this.content = stringify(parsedSvg)
          }
        } else {
          this.content = content
        }
      }
    },
    async id(val) {
      if (val) {
        const parsedSvg = await parse(this.content)
        if (parsedSvg.children[0].children.length > 1) {
          // loop through each of the "path" elements of the svg
          for (let i = 0; i < parsedSvg.children[0].children.length; i += 1) {
            if (parsedSvg.children[0].children[i].attributes.id === val) {
              parsedSvg.children[0].children[i].attributes.stroke = 'blue'
              parsedSvg.children[0].children[i].attributes['stroke-width'] =
                '2px'
            }
          }
          this.content = stringify(parsedSvg)
        }
      }
    }
  }
}
</script>
