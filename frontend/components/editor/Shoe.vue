<template>
  <div
    :style="
      `position: absolute; left: 50%; top: ${top}%; transform: translate(-50%, -50%);`
    "
  >
    <div
      id="editor"
      :style="`height: auto; width:${600 * scale}px; position: relative;`"
      @click="svgClick"
    >
      <template v-if="!shoeLoaded">
        <v-layout fill-height align-center justify-center ma-0>
          <v-progress-circular
            indeterminate
            color="grey lighten-5"
          ></v-progress-circular>
        </v-layout>
      </template>

      <ServerImage
        :key="`shadow-${shadow.shid}`"
        :src="shadow.path"
        :style="`${style(shadow)} max-width: none;`"
        v-show="shoeLoaded"
      />
      <button
        v-show="shoeLoaded"
        v-for="meta in partMeta"
        :id="`${meta.htmlId}-img`"
        :key="`meta-${meta.pmid}`"
        :style="style(meta)"
        @click="imgClick(meta.htmlId)"
        @keyup.enter="imgClick(meta.htmlId)"
        class="meta"
      >
        <ServerImage :src="meta.path" />
      </button>
      <SvgImage
        :src="$store.state.shoes.curShoe.path"
        @loaded="shoeLoaded = true"
        style="pointer-events: all;"
      />
      <ServerImage
        v-show="shoeLoaded"
        v-if="watermark"
        :key="`watermark-${watermark.wmid}`"
        :src="watermark.path"
        :style="`${style(watermark)} max-width: none; opacity: 0.5;`"
      />
    </div>
  </div>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'
import SvgImage from '@/components/utils/SvgImage.vue'

export default {
  components: {
    ServerImage,
    SvgImage
  },
  props: {
    scale: {
      type: Number,
      default: 1
    },
    top: {
      type: Number,
      default: 50
    }
  },
  data() {
    return {
      shoeLoaded: false
    }
  },

  computed: {
    partMeta() {
      return this.$store.state.partMeta.all
    },
    shadow() {
      return this.$store.state.shadows.shadow
    },
    watermark() {
      return this.$store.state.watermarks.watermark
    }
  },
  methods: {
    style(image) {
      return `position: absolute; top: ${image.y *
        this.scale}px; left: ${image.x * this.scale}px; width: ${image.width *
        this.scale}px; height: auto; pointer-events: none;`
    },
    svgClick(event) {
      this.svgClickId(event.target.id)
    },

    imgClick(htmlId) {
      this.svgClickId(htmlId)
    },

    async svgClickId(id) {
      // get rid of any other brightness filters
      const allImg = document.getElementsByClassName('meta')
      for (let i = 0; i < allImg.length; i++) {
        allImg[i].style.filter = ''
        allImg[i].style['z-index'] = 1
      }
      // find clicked image
      const img = document.getElementById(`${id}-img`)
      if (img) {
        // add brightness filter
        img.style.filter = `drop-shadow(0.5px 0.5px 1px white)
          drop-shadow(-0.5px 0.5px 1px white)
          drop-shadow(0.5px -0.5px 1px white)
          drop-shadow(-0.5px -0.5px 1px white)`

        img.style['z-index'] = 100

        // find the part associated with the click
        const pid = this.$store.state.parts.saved.find((el) => el.htmlId === id)
          .pid

        // find the oid associated with the current partMeta
        const oid = this.$store.state.partMeta.all.find((el) => el.pid === pid)
          .oid

        // find all options associated with the part
        await this.$store.dispatch('options/get_part_options', pid)

        // find the rid associated with that rid
        const rid = this.$store.state.options.all.find((el) => el.oid === oid)
          .rid

        this.$emit('part-click', { pid, oid, rid })
      }
    }
  }
}
</script>

<style></style>
