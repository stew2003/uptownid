<template>
  <div>
    <OptionItem
      v-for="(option, index) in options"
      :key="`optionItem-${option.oid}`"
      :index="index"
      :option="option"
      :num-options="options.length"
      :cur-oid="oid"
      :scale="scale"
      :top="top"
      @click="handleClick(option.oid)"
    />
  </div>
</template>

<script>
import OptionItem from '@/components/editor/OptionItem.vue'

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
    OptionItem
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
  computed: {
    options() {
      return this.$store.getters['options/getByRid'](this.rid)
    }
  },
  methods: {
    handleClick(oid) {
      console.log('CLICK!')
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
