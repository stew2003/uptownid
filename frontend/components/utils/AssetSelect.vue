<template>
  <v-select
    v-model="id"
    :rules="rules"
    :items="assets"
    :item-value="selectValue"
    :label="label ? label : title"
    :disabled="disabled"
    @input="change"
    outlined
    dense
  >
    <template v-slot:selection="{ item }">
      <v-list-item-avatar :size="size" :tile="tile">
        <ServerImage
          v-if="type !== 'ring'"
          :contain="contain"
          :src="item[imageKey]"
        />
        <v-icon v-else>mdi-checkbox-blank-circle-outline</v-icon>
      </v-list-item-avatar>
      <v-list-item-content justify-center>
        <v-list-item-title v-if="hasName" class="subheading">
          {{ item.friendlyName }}
        </v-list-item-title>
      </v-list-item-content>
    </template>
    <template v-slot:item="{ item }">
      <v-list-item-avatar :size="size" :tile="tile">
        <ServerImage
          v-if="type !== 'ring'"
          :contain="contain"
          :src="item[imageKey]"
        />
        <v-icon v-else>mdi-checkbox-blank-circle-outline</v-icon>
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
        return ['option', 'shoe', 'partMeta', 'ring'].includes(val)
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
    },
    label: {
      type: String,
      default: ''
    }
  },
  data() {
    const data = {}
    switch (this.type) {
      case 'option':
        data.selectValue = 'oid'
        data.imageKey = 'path'
        data.title = 'Option'
        data.hasName = true
        data.contain = false
        data.tile = false
        data.size = '25px'
        break
      case 'shoe':
        data.selectValue = 'sid'
        data.imageKey = 'path'
        data.title = 'Shoe'
        data.hasName = true
        data.contain = true
        data.tile = true
        data.size = '72px'
        break
      case 'partMeta':
        data.selectValue = 'pmid'
        data.imageKey = 'path'
        data.title = 'Meta Name'
        data.hasName = false
        data.contain = true
        data.tile = false
        data.size = '36px'
        break
      case 'ring':
        data.selectValue = 'rid'
        data.imageKey = ''
        data.title = 'Ring Name'
        data.hasName = true
        data.contain = false
        data.tile = false
        data.size = '25px'
    }
    data.id = this.value
    return data
  },
  computed: {
    assets() {
      switch (this.type) {
        case 'option':
          return this.$store.state.options.all
        case 'shoe':
          return this.$store.state.shoes.all
        case 'partMeta':
          return this.$store.state.partMeta.all
        case 'ring':
          return this.$store.state.rings.all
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
