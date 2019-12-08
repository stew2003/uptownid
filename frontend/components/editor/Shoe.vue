<template>
  <div
    :style="
      `position: absolute; left: 50%; top: ${top}%; transform: translate(-50%, -50%); transform:`
    "
  >
    <div
      id="editor"
      :style="`height:auto; width:${600 * scale}px; position:relative;`"
      @click="svgClick"
    >
      <ServerImage
        v-for="meta in partMeta"
        :id="`${meta.htmlId}-img`"
        :key="meta.pmid"
        class="shoeImg"
        :src="meta.imgPath"
        :style="style(meta)"
      />
      <SvgImage
        :src="$store.state.shoes.curShoe.svgPath"
        style="pointer-events: all;"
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
  computed: {
    partMeta() {
      return this.$store.state.partMeta.all
    }
  },
  methods: {
    style(meta) {
      return `position: absolute; top: ${meta.imgY *
        this.scale}px; left: ${meta.imgX *
        this.scale}px; width: ${meta.imgWidth *
        this.scale}px; height: auto; pointer-events: none;`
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
