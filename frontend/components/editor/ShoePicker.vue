<template>
  <v-row align="center" justify="center">
    <v-col
      v-for="shoe in $store.state.shoes.all"
      :key="`shoe-${shoe.sid}`"
      cols="8"
      sm="5"
      md="4"
      xl="3"
    >
      <v-hover v-slot:default="{ hover }">
        <v-card
          @click="selectShoe(shoe.sid)"
          :elevation="hover ? 16 : 2"
          color="transparent"
        >
          <span
            :src="shoe.path"
            style="position: absolute; left: 0; top: 0; padding: 0.5vw; font-size: 1vw;"
          >
            {{ shoe.friendlyName }}
          </span>

          <SvgImage :src="shoe.path" />
        </v-card>
      </v-hover>
    </v-col>
  </v-row>
</template>

<script>
import SvgImage from '@/components/utils/SvgImage.vue'

export default {
  name: 'ShoePicker',
  components: {
    SvgImage
  },
  methods: {
    async selectShoe(sid) {
      await this.$store.dispatch('shoes/set_shoe', sid)
    }
  }
}
</script>

<style></style>
