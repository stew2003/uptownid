<template>
  <v-select
    v-model="selectedId"
    :rules="[...rules, ...defaultRules]"
    :items="assets"
    :item-value="selectKey"
    :disabled="disabled"
    @input="input"
  >
    <template #selection="{ item }">
      <v-list-item-avatar :size="size" :tile="contain">
        <spaces-image
          v-if="type !== 'rings'"
          :contain="contain"
          :src="item[imageKey]"
        />
        <v-icon v-else>mdi-checkbox-blank-circle-outline</v-icon>
      </v-list-item-avatar>
      <v-list-item-content v-if="hasName">
        <v-list-item-title>{{ item.friendlyName }}</v-list-item-title>
      </v-list-item-content>
    </template>
    <template #item="{ item }">
      <v-list-item-avatar :size="size" :tile="contain">
        <spaces-image
          v-if="type !== 'rings'"
          :contain="contain"
          :src="item[imageKey]"
        />
        <v-icon v-else>mdi-checkbox-blank-circle-outline</v-icon>
      </v-list-item-avatar>
      <v-list-item-content v-if="hasName">
        <v-list-item-title>{{ item.friendlyName }}</v-list-item-title>
      </v-list-item-content>
    </template>
  </v-select>
</template>

<script>
import { selectRules } from '@/shared/rules'

export default {
  name: 'AssetSelect',
  props: {
    type: {
      required: true,
      validator(val) {
        return ['options', 'shoes', 'partMeta', 'rings'].includes(val)
      },
    },
    value: {
      required: true,
      type: Number,
    },
    rules: {
      type: Array,
      default() {
        return []
      },
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    const data = {}
    switch (this.type) {
      case 'rings':
        data.selectKey = 'rid'
        data.label = 'Rings'
        data.hasName = true
        data.contain = false
        data.size = '25px'
        break
      case 'options':
        data.selectKey = 'oid'
        data.imageKey = 'path'
        data.label = 'Options'
        data.hasName = true
        data.contain = false
        data.size = '25px'
        break
      case 'shoes':
        data.selectKey = 'sid'
        data.imageKey = 'path'
        data.label = 'Shoes'
        data.hasName = true
        data.contain = true
        data.size = '72px'
        break
      case 'partMeta':
        data.selectKey = 'pmid'
        data.imageKey = 'path'
        data.label = 'Part Meta'
        data.hasName = 'false'
        data.contain = true
        data.size = '32px'
        break
    }
    data.selectedId = this.value
    data.defaultRules = selectRules
    return data
  },
  computed: {
    assets() {
      return this.$store.state[this.type].all
    },
  },
  methods: {
    input() {
      this.$emit('input', this.selectedId)
    },
  },
}
</script>
