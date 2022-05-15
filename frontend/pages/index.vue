<template>
  <div>
    <section
      v-if="!$vuetify.breakpoint.mobile"
      :style="
        `height: 100vh; min-height: 950px; display: flex; align-content: center;
         background-color: ${$vuetify.breakpoint.mobile ? '#f6f6f6' : 'white'};`
      "
    >
      <v-container
        @click="$vuetify.goTo($refs.editor)"
        :class="`mt-15 ${$vuetify.breakpoint.mobile ? 'px-0' : ''}`"
        style="cursor: pointer; align-items: center; display: flex; align-content: center;"
      >
        <div>
          <v-row class="mb-5">
            <v-col class="pb-0">
              <div
                :class="`elevation-${$vuetify.breakpoint.mobile ? 0 : 4} pb-5`"
                style="background-color: #f6f6f6;"
              >
                <div style="width: 100%; position: relative;">
                  <v-row
                    justify="center"
                    style="position: absolute; left: 0; top: 0; width: 100%;"
                  >
                    <div style="width: 10%;">
                      <img
                        :src="require('~/assets/uptownsig.png')"
                        style="width: 100%;"
                      />
                    </div>
                  </v-row>
                </div>
                <video
                  autoplay
                  loop
                  muted
                  style="width: 100%; height: 100%; border: none;"
                >
                  <source
                    :src="require('~/assets/uptownlanding.mp4')"
                    type="video/mp4"
                  />
                </video>
              </div>
            </v-col>
          </v-row>
          <v-row
            v-if="!$vuetify.breakpoint.mobile"
            justify-space-between
            class="mb-15"
          >
            <v-col cols="6" lg="3">
              <v-card class="elevation-4 pt-3">
                <v-img
                  :src="require('~/assets/cursors.png')"
                  style="margin: auto;"
                  contain
                  height="80"
                ></v-img>

                <v-card-title class="pt-0 text-center">
                  <v-row justify="center" class="pa-0">
                    <v-col class="pa-0">
                      <div
                        class="text-body-2 text-sm-subtitle-1 font-weight-bold"
                      >
                        Easy Interface
                      </div>
                    </v-col>
                  </v-row>
                </v-card-title>
              </v-card>
            </v-col>
            <v-col cols="6" lg="3">
              <v-card class="elevation-4 pt-3">
                <v-img
                  :src="require('~/assets/options.png')"
                  contain
                  height="80"
                  style="margin: auto;"
                ></v-img>

                <v-card-title class="pt-0 text-center">
                  <v-row justify="center" class="pa-0">
                    <v-col class="pa-0">
                      <div
                        class="text-body-2 text-sm-subtitle-1 font-weight-bold"
                      >
                        Adjustable Options
                      </div>
                    </v-col>
                  </v-row>
                </v-card-title>
              </v-card>
            </v-col>
            <v-col cols="6" lg="3">
              <v-card class="elevation-4 pt-3">
                <v-img
                  :src="require('~/assets/infinite.png')"
                  contain
                  height="80"
                  style="margin: auto;"
                ></v-img>

                <v-card-title class="pt-0 text-center">
                  <v-row justify="center" class="pa-0">
                    <v-col class="pa-0">
                      <div
                        class="text-body-2 text-sm-subtitle-1 font-weight-bold"
                      >
                        Unlimited Possibility
                      </div>
                    </v-col>
                  </v-row>
                </v-card-title>
              </v-card>
            </v-col>
            <v-col cols="6" lg="3">
              <v-card class="elevation-4 pt-3">
                <v-img
                  :src="require('~/assets/phone-icon.png')"
                  contain
                  height="80"
                  style="margin: auto;"
                ></v-img>

                <v-card-title class="pt-0 text-center">
                  <v-row justify="center" class="pa-0">
                    <v-col class="pa-0">
                      <div
                        class="text-body-2 text-sm-subtitle-1 font-weight-bold"
                      >
                        Smartphone Integration
                      </div>
                    </v-col>
                  </v-row>
                </v-card-title>
              </v-card>
            </v-col>
          </v-row>
        </div>
      </v-container>
    </section>
    <section id="editor-container" ref="editor">
      <nav-bar />
      <Editor />
    </section>
  </div>
</template>
<script>
import Editor from '@/components/editor/Editor.vue'
import NavBar from '../components/utils/NavBar.vue'

export default {
  layout: 'home',
  components: {
    Editor,
    NavBar
  },
  async fetch() {
    try {
      this.$store.commit('shop/SET_CUR_SHOP_ITEM', null)
      this.$store.commit('parts/SET_SAVED_PARTS', [])
      this.$store.commit('partMeta/SET_PART_META', [])
      this.$store.commit('options/SET_OPTIONS', [])
      this.$store.commit('shadows/SET_SHADOW', {})
      this.$store.commit('shoes/SET_CUR_SHOE', null)

      await this.$store.dispatch('rings/get_rings')
      await this.$store.dispatch('shoes/get_available_shoes')

      if (this.$store.state.shoes.all.length === 1) {
        await this.$store.dispatch(
          'shoes/set_shoe',
          this.$store.state.shoes.all[0].sid
        )
      }
    } catch (err) {
      this.$nuxt.error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  }
}
</script>

<style scoped>
#editor-container {
  position: relative;
  height: 100vh;
  width: 100vw;
  background-image: url('~assets/background.png');
  background-origin: content-box content-box;
  background-position: center center;
}
</style>
