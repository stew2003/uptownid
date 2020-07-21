<template>
  <!-- this component renders an image found on the DO space from a relative path -->
  <v-img
    :src="src"
    :contain="contain"
    :lazy-src="lazySrc"
    @load="$emit('loaded')"
  >
    <!-- circular loading while waiting to load -->
    <template v-slot:placeholder>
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
  name: 'SpacesImage',
  props: {
    path: {
      type: String,
      required: true,
    },
    contain: {
      type: Boolean,
      default: false,
    },
    lazySrc: {
      type: String,
      default: '',
    },
  },
  computed: {
    // create an http src from the relative path given
    src() {
      return this.path
        ? `https://${process.env.BUCKET}.${process.env.CDN}/${this.path}`
        : require('~/assets/error.jpg')
    },
  },
}
</script>
