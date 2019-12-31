<template>
  <div>
    <Pedestal :scale="scale" :top="top" />
    <Shoe :scale="scale" :top="top" @part-click="partClick" />
    <Ring
      v-if="curRid != 0"
      :rid="curRid"
      :scale="scale"
      :top="top"
      :oid="curOid"
      @replace-meta="replaceMeta"
    />
    <Total :scale="scale" :top="top" />
    <ColorName v-if="curRid != 0" :scale="scale" :top="top" :oid="curOid" />
    <RingPicker v-if="curRid != 0" v-model="curRid" :scale="scale" :top="top" />
  </div>
</template>

<script>
import Shoe from '@/components/editor/Shoe.vue'
import Ring from '@/components/editor/Ring.vue'
import RingPicker from '@/components/editor/RingPicker.vue'
import Pedestal from '@/components/editor/Pedestal.vue'
import Total from '@/components/editor/Total.vue'
import ColorName from '@/components/editor/ColorName.vue'

export default {
  components: {
    Shoe,
    Ring,
    RingPicker,
    Pedestal,
    Total,
    ColorName
  },
  data() {
    return {
      curOid: 0,
      curPid: 0,
      curRid: 0,
      scale: 3 / 4,
      top: 55
    }
  },
  created() {
    this.handleResize()
  },
  mounted() {
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    partClick(payload) {
      this.curPid = payload.pid
      this.curOid = payload.oid
      this.curRid = payload.rid
    },
    handleResize() {
      if (process.client) {
        if (window.innerWidth >= 650 && window.innerHeight >= 860) {
          this.scale = 3 / 4
          this.top = 50
          return
        }

        let widthScale = this.scale
        let widthTop = this.top
        if (window.innerWidth < 650) {
          widthScale = (3 / 4) * (window.innerWidth / 650)
          widthTop = 50 + (650 - window.innerWidth) / 50
        }

        let heightScale = this.scale
        let heightTop = this.top
        if (window.innerHeight < 900) {
          heightScale = (3 / 4) * (window.innerHeight / 900)
          heightTop = 50 + (860 - window.innerHeight) / 50
        }

        this.scale = Math.min(widthScale, heightScale)
        this.top = this.scale === widthScale ? widthTop : heightTop
      }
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
