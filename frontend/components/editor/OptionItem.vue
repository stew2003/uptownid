<template>
  <div>
    <button
      :style="style(index)"
      @click="$emit('click')"
      @mouseenter="tooltip = true"
      @mouseleave="tooltip = false"
      tabindex="0"
    >
      <ServerImage
        :id="`option-${option.oid}`"
        :src="option.path"
        :class="`optionIcon ${option.oid === curOid ? 'activeIcon' : ''}`"
      />
    </button>
    <transition name="fade" mode="out-in">
      <div v-show="tooltip" :style="tooltipStyle(index)" class="tooltip">
        {{ option.friendlyName }}
      </div>
    </transition>
  </div>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  name: 'Ring',
  components: {
    ServerImage
  },
  props: {
    index: {
      type: Number,
      required: true
    },
    option: {
      type: Object,
      required: true
    },
    numOptions: {
      type: Number,
      default: 0
    },
    curOid: {
      type: Number,
      default: 0
    },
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
      radius: 380,
      iconSize: 50,
      tooltip: false
    }
  },
  methods: {
    circleX(index) {
      const circleX = Math.round(
        this.radius *
          this.scale *
          Math.cos(index * ((2 * Math.PI) / this.numOptions) - Math.PI / 2)
      )
      return circleX
    },
    circleY(index) {
      const circleY = Math.round(
        this.radius *
          this.scale *
          Math.sin(index * ((2 * Math.PI) / this.numOptions) - Math.PI / 2)
      )
      return circleY
    },
    circlePosStyle(index) {
      return `position: absolute; top: ${
        this.top
      }%; left: 50%; transform: translate(-50%, -50%) translate(${this.circleX(
        index
      )}px, ${this.circleY(index)}px);`
    },
    style(index) {
      return (
        `width: ${this.iconSize * this.scale}px;` + this.circlePosStyle(index)
      )
    },
    tooltipBottom(index) {
      const angle = Math.abs(
        Math.atan(this.circleX(index) / this.circleY(index))
      )
      return (this.circleY(index) < 0 ? 1 : -1) * Math.cos(angle)
    },
    tooltipLeft(index) {
      const angle = Math.abs(
        Math.atan(this.circleX(index) / this.circleY(index))
      )
      return (this.circleX(index) < 0 ? 1 : -1) * Math.sin(angle)
    },
    tooltipStyle(index) {
      return `
      position: absolute;
      top: ${this.top}%;
      left: 50%;
      transform-origin: center;
      transform: translate(-50%, -50%) translate(${this.circleX(
        index
      )}px, ${this.circleY(index)}px) translate(calc(${-1 *
        Math.sign(this.circleX(index)) *
        (Math.abs(this.circleX(index)) < 20 ? 0 : 1) *
        50}% + ${this.tooltipLeft(index) *
        this.iconSize *
        this.scale}px), calc(${Math.sign(this.circleY(index)) *
        50}% + ${this.tooltipBottom(index) *
        this.iconSize *
        this.scale}px)); font-size: ${20 * this.scale}px;`
    }
  }
}
</script>

<style>
.tooltip {
  pointer-events: none;
  line-height: 1;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}

.fade-enter,
.fade-leave-to /* .fade-leave-active in <2.1.8 */ {
  opacity: 0;
}
</style>
