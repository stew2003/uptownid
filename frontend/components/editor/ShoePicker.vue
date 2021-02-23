<template>
  <div
    :style="
      `position: absolute; width: 100%; left: 50%; top: ${top}%; transform: translate(-50%, -50%); text-align: center;`
    "
  >
    <v-row align="center" justify="center" style="width: 90%; margin: auto;">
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
            :elevation="hover ? 16 : 0"
            color="transparent"
            style="position: relative; text-align: center;"
          >
            <span
              :src="shoe.path"
              style="position: absolute; bottom: 0; left: 0; width: 100%; z-index: 100; color: #cac6c7;"
              class="resize_font"
            >
              {{ shoe.friendlyName }}
            </span>
            <ServerImage v-if="shoe.preview" :src="shoe.preview" />
            <SvgImage v-else :src="shoe.path" />
          </v-card>
        </v-hover>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import SvgImage from '@/components/utils/SvgImage.vue'
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  name: 'ShoePicker',
  components: {
    SvgImage,
    ServerImage
  },
  props: {
    top: {
      type: Number,
      default: 50
    }
  },
  methods: {
    async selectShoe(sid) {
      await this.$store.dispatch('shoes/set_shoe', sid)
    }
  }
}
</script>

<style scoped>
.resize_font {
  font-size: 6vw;
  padding-bottom: 0.8vw;
}

@media screen and (min-width: 400px) {
  .resize_font {
    font-size: 5.5vw;
    padding-bottom: 0.7vw;
  }
}

@media screen and (min-width: 600px) {
  .resize_font {
    font-size: 4vw;
    padding-bottom: 0.6vw;
  }
}

@media screen and (min-width: 800px) {
  .resize_font {
    font-size: 3vw;
    padding-bottom: 0.5vw;
  }
}

@media screen and (min-width: 1000px) {
  .resize_font {
    font-size: 2.5vw;
    padding-bottom: 0.4vw;
  }
}
</style>

<style></style>
