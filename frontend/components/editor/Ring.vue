<template>
  <div>
    <v-tooltip
      v-for="(option, index) in options"
      :key="`optionContainer-${option.oid}`"
      bottom
    >
      <template v-slot:activator="{ on }">
        <div :style="style(index)" @click="handleClick(option.oid)" v-on="on">
          <ServerImage
            :id="`option-${option.oid}`"
            :src="option.path"
            :class="`optionIcon ${option.oid === oid ? 'activeIcon' : ''}`"
          />
        </div>
      </template>
      <span>{{ option.friendlyName }}</span>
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
      const circleX =
        this.radius *
        this.scale *
        Math.cos(index * ((2 * Math.PI) / this.options.length) - Math.PI / 2)
      return circleX
    },
    circleY(index) {
      const circleY =
        this.radius *
        this.scale *
        Math.sin(index * ((2 * Math.PI) / this.options.length) - Math.PI / 2)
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
</style>
