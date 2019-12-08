<template>
  <v-img :src="path" :contain="contain"></v-img>
</template>

<script>
export default {
  name: 'ServerImage',
  props: {
    src: {
      type: String,
      required: true
    },
    contain: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    path() {
      return `http://localhost/api/v1/${this.src.replace('/app/', '')}`
    }
  }
}
</script>
