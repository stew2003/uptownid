<template>
  <div style="height: 100%; width: 100%; display: flex; align-items: center;">
    <template v-if="$store.state.shoes.curShoe">
      <!-- <ColorName :scale="scale" :top="top" :oid="curOid" /> -->
      <!-- <Total v-if="curRid != 0" :scale="scale" :top="top" /> -->
      <Shoe :scale="scale" :top="top" @part-click="partClick" />
      <RingPicker
        v-if="curRid != 0"
        v-model="curRid"
        :scale="scale"
        :top="top"
      />
      <Ring
        v-if="curRid != 0"
        :rid="curRid"
        :scale="scale"
        :top="top"
        :oid="curOid"
        @replace-meta="replaceMeta"
      />
      <SaveDesign v-if="curRid != 0" :scale="scale" :top="top" />
      <Checkout
        v-if="curRid != 0 && $store.state.shoes.curShoe.stock > 0"
        :scale="scale"
        :top="top"
      />
    </template>
    <template v-else-if="$store.state.shoes.all.length > 1">
      <ShoePicker :top="top" />
    </template>
    <template v-else>
      <div
        :style="
          `position: absolute; left: 50%; top: ${top}%; transform: translate(-50%, -50%);`
        "
      >
        <h1 :style="`text-align: center; font-size: ${80 * scale}px;`">
          Come Back Soon
        </h1>
      </div>
    </template>
  </div>
</template>

<script>
import ShoePicker from '@/components/editor/ShoePicker.vue'
import Shoe from '@/components/editor/Shoe.vue'
import Ring from '@/components/editor/Ring.vue'
import RingPicker from '@/components/editor/RingPicker.vue'
// import ColorName from '@/components/editor/ColorName.vue'
// import Total from '@/components/editor/Total.vue'
import SaveDesign from '@/components/editor/SaveDesign.vue'
import Checkout from '@/components/editor/Checkout.vue'

export default {
  components: {
    ShoePicker,
    Shoe,
    Ring,
    RingPicker,
    // ColorName,
    // Total,
    SaveDesign,
    Checkout
  },
  data() {
    return {
      curOid: 0,
      curPid: 0,
      curRid: 0,
      scale: 3 / 4,
      top: 50,
      widthLimit: 650,
      heightLimit: 1000,
      loading: false
    }
  },
  created() {
    this.handleResize()
  },
  mounted() {
    if (window.innerWidth <= 900) {
      return
    }
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    partClick(payload) {
      this.curPid = payload.pid
      this.curOid = payload.oid

      if (this.curRid === 0) {
        this.curRid = payload.rid
      }
    },
    handleResize() {
      if (!process.client) {
        return
      }

      if (window.innerWidth >= 650 && window.innerHeight >= 1000) {
        this.scale = 3 / 4
        this.top = 50
        return
      }

      this.setScale()
      this.setTop()
    },
    setScale() {
      const widthScale = (3 / 4) * (window.innerWidth / this.widthLimit)
      const heightScale = (3 / 4) * (window.innerHeight / this.heightLimit)
      this.scale = Math.min(widthScale, heightScale)
    },
    setTop() {
      const widthTop = 50 + (this.widthLimit - window.innerWidth) / 150
      const heightTop = 50 + (this.heightLimit - window.innerHeight) / 50
      this.top = Math.max(widthTop, heightTop)
    },
    async replaceMeta(oid) {
      this.curOid = oid
      await this.$store.dispatch('partMeta/replace_part_meta', {
        pid: this.curPid,
        oid
      })
    }
  }
}
</script>

<style></style>
