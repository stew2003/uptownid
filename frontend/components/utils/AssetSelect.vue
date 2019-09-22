<template>
  <v-select
    v-model="id"
    :rules="rules"
    :items="assets"
    :item-value="selectValue"
    :label="`${title} Name`"
    :disabled="disabled"
    dense
    solo
    @input="change"
  >
    <template v-slot:selection="{ item }">
      <v-list-item-avatar :size="size" :tile="tile">
        <ServerImage :contain="contain" :src="item[imageKey]" />
      </v-list-item-avatar>
      <v-list-item-content justify-center>
        <v-list-item-title v-if="hasName" class="subheading">
          {{ item.friendlyName }}
        </v-list-item-title>
      </v-list-item-content>
    </template>
    <template v-slot:item="{ item }">
      <v-list-item-avatar :size="size" :tile="tile">
        <ServerImage :contain="contain" :src="item[imageKey]" />
      </v-list-item-avatar>
      <v-list-item-content justify-center>
        <v-list-item-title v-if="hasName" class="subheading">
          {{ item.friendlyName }}
        </v-list-item-title>
      </v-list-item-content>
    </template>
  </v-select>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  name: 'AssetSelect',
  components: {
    ServerImage
  },
  props: {
    type: {
      required: true,
      validator(val) {
        return ['material', 'color', 'shoe', 'partMeta'].includes(val)
      }
    },
    value: {
      type: Number,
      default: 0
    },
    rules: {
      type: Array,
      default: null
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    const data = {}
    switch (this.type) {
      case 'color':
        data.selectValue = 'cid'
        data.imageKey = 'iconPath'
        data.title = 'Color'
        data.hasName = true
        data.contain = false
        data.tile = false
        data.size = '25px'
        break
      case 'material':
        data.selectValue = 'mid'
        data.imageKey = 'iconPath'
        data.title = 'Material'
        data.hasName = true
        data.contain = false
        data.tile = false
        data.size = '25px'
        break
      case 'shoe':
        data.selectValue = 'sid'
        data.imageKey = 'svgPath'
        data.title = 'Shoe'
        data.hasName = true
        data.contain = true
        data.tile = true
        data.size = '72px'
        break
      case 'partMeta':
        data.selectValue = 'pmid'
        data.imageKey = 'imgPath'
        data.title = 'Meta'
        data.hasName = false
        data.contain = true
        data.tile = false
        data.size = '36px'
        break
    }
    data.id = this.value
    return data
  },
  computed: {
    assets() {
      switch (this.type) {
        case 'color':
          return this.$store.state.colors.all
        case 'material':
          return this.$store.state.materials.all
        case 'shoe':
          return this.$store.state.shoes.all
        case 'partMeta':
          return this.$store.state.partMeta.all
        default:
          return []
      }
    }
  },
  methods: {
    change() {
      this.$emit('input', this.id)
    }
  }
}
</script>
