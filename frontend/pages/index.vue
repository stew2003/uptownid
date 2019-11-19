<template>
  <v-container fluid style="height: 100%;">
    <v-row>
      <v-form ref="selectShoe" style="width:100%;">
        <v-container fluid>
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
        </v-container>
      </v-form>
    </v-row>
    <div
      style="position: absolute; left: 50%; top: 60%; transform: translate(-50%, -50%);"
    >
      <div
        id="editor"
        :style="`height:auto; width:${600 * scale}px; position:relative;`"
        @click="svgClick"
      >
        <ServerImage
          v-for="meta in $store.state.partMeta.all"
          :id="`${meta.htmlId}-img`"
          :key="meta.pmid"
          class="shoeImg"
          :src="meta.imgPath"
          :style="
            `position: absolute; top: ${meta.imgY *
              scale}px; left: ${meta.imgX * scale}px; width: ${meta.imgWidth *
              scale}px; height: auto; pointer-events: none;`
          "
        />
        <SvgImage
          v-if="step > 0"
          :src="$store.state.shoes.curShoe.svgPath"
          style="pointer-events: all;"
        />
      </div>
    </div>
    <div
      v-for="option in $store.state.options.all"
      :key="option.oid"
      :style="iconStyle(option)"
      @click="optionClick(option.oid)"
    >
      <ServerImage
        :id="`${option.oid}-oid`"
        :src="option.iconPath"
        :class="`optionIcon ${option.oid === curOid ? 'activeIcon' : ''}`"
      />
    </div>
    <v-btn class="success" @click="download">Download</v-btn>
  </v-container>
</template>
<script>
import domtoimage from 'dom-to-image'
import { saveAs } from 'file-saver'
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
      scale: 2 / 3,
      radius: 175,
      rowSize: 60,
      iconSize: 50,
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
        this.$store.commit('options/PARSE_ROWS')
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
    },
    circleX(row) {
      const circleX =
        (this.radius + this.rowSize * row) *
        Math.cos(
          this.$store.state.options.rows[row].curIndex *
            ((2 * Math.PI) / this.$store.state.options.rows[row].length)
        )
      return circleX
    },
    circleY(row) {
      const circleY =
        (this.radius + this.rowSize * row) *
        Math.sin(
          this.$store.state.options.rows[row].curIndex *
            ((2 * Math.PI) / this.$store.state.options.rows[row].length)
        )

      return circleY
    },
    iconStyle(option) {
      if (this.$store.state.options.rows[option.row]) {
        const style =
          'width: ' +
          this.iconSize +
          'px; position: absolute; top: 60%; left: 50%; transform: translate(-50%, -50%) translate(' +
          this.circleX(option.row) +
          'px, ' +
          this.circleY(option.row) +
          'px);'
        this.$store.commit('options/INCREMENT_INDEX', option.row)
        return style
      }
    },
    download() {
      domtoimage.toBlob(document.getElementById('editor')).then(function(blob) {
        saveAs(blob, 'uptownid.png')
      })
    }
  }
}
</script>

<style scoped>
.activeIcon {
  filter: drop-shadow(0 0 0.5rem rgb(57, 167, 204));
  -webkit-filter: drop-shadow(0 0 0.5rem rgb(57, 167, 204));
}
</style>
