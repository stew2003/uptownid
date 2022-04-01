<template>
  <div>
    <v-tooltip
      v-for="(option, index) in options"
      :key="`optionContainer-${option.oid}`"
      :bottom="circleY(index) < 0"
      :top="circleY(index) > 0"
      :left="circleY(index) == 0 && circleX(index) > 0"
      :right="circleY(index) == 0 && circleX(index) < 0"
      :nudge-left="
        (circleX(index) < 0 ? -1 : 1) *
          Math.min(Math.abs(circleX(index) * 0.5), 50)
      "
      :nudge-bottom="
        (circleY(index) < 0 ? -1 : 1) *
          Math.min(Math.abs(circleX(index) * 0.2), 30)
      "
      :content-class="circleX(index) < 0 ? 'tooltip-left' : 'tooltip-right'"
    >
      <template v-slot:activator="{ on }">
        <button
          :style="style(index)"
          @click="handleClick(option.oid)"
          v-on="on"
          tabindex="0"
        >
          <ServerImage
            :id="`option-${option.oid}`"
            :src="option.path"
            :class="`optionIcon ${option.oid === oid ? 'activeIcon' : ''}`"
          />
        </button>
      </template>
      <span
        class="option-tooltip"
        style="text-shadow: -0.8px 0.8px 1px rgba(0, 0, 0, 0.3), 0.8px 0.8px 1px rgba(0, 0, 0, 0.3), 0.8px -0.8px 1px rgba(0, 0, 0, 0.3), -0.8px -0.8px 1px rgba(0, 0, 0, 0.3);"
        >{{ option.friendlyName }}</span
      >
    </v-tooltip>
  </div>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'

function select(oid) {
  const allOptionIcons = document.getElementsByClassName('optionIcon')

  for (let i = 0; i < allOptionIcons.length; i++) {
    allOptionIcons[i].classList.remove('activeIcon')
  }

  // find clicked icon
  const icon = document.getElementById(`option-${oid}`)
  if (icon) {
    icon.classList.add('activeIcon')
  }
}

export default {
  name: 'Ring',
  components: {
    ServerImage
  },
  props: {
    rid: {
      type: Number,
      required: true
    },
    oid: {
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
      iconSize: 50
    }
  },
  computed: {
    options() {
      return this.$store.getters['options/getByRid'](this.rid)
    }
  },
  methods: {
    circleX(index) {
      const circleX = Math.round(
        this.radius *
          this.scale *
          Math.cos(index * ((2 * Math.PI) / this.options.length) - Math.PI / 2)
      )
      return circleX
    },
    circleY(index) {
      const circleY = Math.round(
        this.radius *
          this.scale *
          Math.sin(index * ((2 * Math.PI) / this.options.length) - Math.PI / 2)
      )
      return circleY
    },
    style(index) {
      return `width: ${this.iconSize *
        this.scale}px; position: absolute; top: ${
        this.top
      }%; left: 50%; transform: translate(-50%, -50%) translate(${this.circleX(
        index
      )}px, ${this.circleY(index)}px);`
    },
    handleClick(oid) {
      select(oid)
      this.$emit('replace-meta', oid)
    }
  }
}
</script>

<style>
.optionIcon:hover,
.activeIcon {
  -webkit-filter: drop-shadow(0 0 5px rgba(0, 0, 0, 0.3));
  filter: drop-shadow(0 0 5px rgba(0, 0, 0, 0.3));
}

.option-tooltip {
  font-family: 'Arial';
  font-size: 20px;
  font-weight: bold;
}

.tooltip-left {
  background-color: rgba(0, 0, 0, 0) !important;
  text-align: left;
}

.tooltip-right {
  background-color: rgba(0, 0, 0, 0) !important;
  text-align: right;
}
</style>
