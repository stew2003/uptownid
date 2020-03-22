<template>
  <v-img :src="path" :contain="contain"></v-img>
</template>

<script>
export default {
  name: 'ServerImage',
  props: {
    src: {
      type: String,
      default: null
    },
    contain: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    path() {
      return this.src
        ? `https://${process.env.BUCKET}.${process.env.CDN}/${this.src}`
        : require('~/assets/error.jpg')
    }
  }
}
</script>
