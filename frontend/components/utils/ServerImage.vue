<template>
  <v-img
    :src="path"
    :contain="contain"
    :lazy-src="placeholder"
    @load="$emit('loaded')"
  >
    <template v-if="placeholder" v-slot:placeholder>
      <v-row class="fill-height ma-0" align="center" justify="center">
        <v-progress-circular
          indeterminate
          color="grey lighten-5"
        ></v-progress-circular>
      </v-row>
    </template>
  </v-img>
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
    },
    placeholder: {
      type: String,
      default: null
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
