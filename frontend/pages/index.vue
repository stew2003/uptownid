<template>
  <v-container fluid>
    <v-form ref="selectShoe" lazy-validation>
      <v-row>
        <v-col cols="11">
          <AssetSelect v-model="sid" type="shoe" :rules="selectRules" />
        </v-col>
        <v-col cols="1">
          <v-btn class="success" block height="48" @click="selectShoe"
            >Select</v-btn
          >
        </v-col>
      </v-row>
    </v-form>
    <v-row>
      <v-col cols="12" lg="8">
        <div
          style="height:auto; width:600px; position:relative; display:flex;"
          @click="svgClick"
        >
          <ServerImage
            v-for="meta in $store.state.partMeta.all"
            :id="`${meta.htmlId}-img`"
            :key="meta.pmid"
            class="shoeImg"
            :src="meta.imgPath"
            :style="
              `position: absolute; top: ${meta.imgY}px; left: ${meta.imgX}px; width: ${meta.imgWidth}px; height: auto; pointer-events: none;`
            "
          />
          <SvgImage
            v-if="step > 0"
            :src="$store.state.shoes.curShoe.svgPath"
            style="pointer-events: all;"
          />
        </div>
      </v-col>
      <v-col cols="12" lg="4">
        <v-card>
          <v-container fluid>
            <v-row>
              <v-col
                v-for="option in $store.state.options.all"
                :key="option.oid"
                cols="1"
                lg="2"
                @click="optionClick(option.oid)"
              >
                <ServerImage
                  :id="`${option.oid}-oid`"
                  :src="option.iconPath"
                  :class="
                    `optionIcon ${option.oid === curOid ? 'activeIcon' : ''}`
                  "
                />
              </v-col>
            </v-row>
          </v-container>
        </v-card>
      </v-col>
    </v-row>
    <v-card> </v-card>
  </v-container>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'
import SvgImage from '@/components/utils/SvgImage.vue'
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  components: {
    AssetSelect,
    SvgImage,
    ServerImage
  },
  data() {
    return {
      step: 0,
      sid: 0,
      curPid: 0,
      curOid: 0,
      selectRules: [(v) => !!v || 'Selection is required']
    }
  },
  async fetch({ store, error }) {
    try {
      await store.dispatch('shoes/get_available_shoes')
      store.commit('parts/SET_SAVED_PARTS', [])
      store.commit('partMeta/SET_PART_META', [])
      store.commit('options/SET_OPTIONS', [])
    } catch (err) {
      error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  },
  methods: {
    async selectShoe() {
      if (this.$refs.selectShoe.validate()) {
        try {
          await this.$store.dispatch('shoes/set_shoe', this.sid)
          this.step = 1
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    },
    async svgClick(event) {
      // get rid of any other brightness filters
      const allImg = document.getElementsByClassName('shoeImg')
      for (let i = 0; i < allImg.length; i++) {
        allImg[i].style.filter = 'brightness(100%)'
      }
      // find clicked image
      const img = document.getElementById(`${event.target.id}-img`)
      if (img) {
        // add brightness filter
        img.style.filter = 'brightness(150%)'

        // find the part associated with the click
        const pid = this.$store.state.parts.saved.find(
          (el) => el.htmlId === event.target.id
        ).pid
        // find the part meta associated with the click
        const selectedPartMeta = this.$store.state.partMeta.all.find(
          (el) => el.pid === pid
        )

        // set the current option to those associated with the selected part meta
        this.curPid = pid
        this.curOid = selectedPartMeta.oid

        // find all options associated with the part
        await this.$store.dispatch('options/get_part_options', pid)
      }
    },
    async optionClick(oid) {
      this.curOid = oid

      const allOptionIcons = document.getElementsByClassName('optionIcon')
      for (let i = 0; i < allOptionIcons.length; i++) {
        allOptionIcons[i].classList.remove('activeIcon')
      }

      // find clicked icon
      const icon = document.getElementById(`${oid}-oid`)
      if (icon) {
        icon.classList.add('activeIcon')
        await this.$store.dispatch('partMeta/replace_part_meta', {
          pid: this.curPid,
          oid: this.curOid
        })
      }
    }
  }
}
</script>

<style scoped>
.activeIcon {
  filter: drop-shadow(0 0 0.5rem rgb(57, 167, 204));
}
</style>
