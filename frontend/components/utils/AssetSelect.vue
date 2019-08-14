<template>
  <v-select
    v-model="id"
    :rules="rules"
    :items="assets"
    item-text="friendlyName"
    :item-value="selectValue"
    :label="`${title} Name`"
    dense
    solo
    @input="change"
  >
    <template slot="selection" slot-scope="data">
      <v-col cols="1">
        <v-avatar size="25">
          <v-img :src="path(data.item)"></v-img>
        </v-avatar>
      </v-col>
      <v-spacer></v-spacer>
      <v-col cols="10">
        {{ data.item.friendlyName }}
      </v-col>
    </template>
    <template slot="item" slot-scope="data">
      <v-list-item-avatar size="25">
        <v-img :src="path(data.item)"></v-img>
      </v-list-item-avatar>
      <v-list-item-content justify-center>
        <v-list-item-title class="subheading">
          {{ data.item.friendlyName }}
        </v-list-item-title>
      </v-list-item-content>
    </template>
  </v-select>
</template>

<script>
export default {
  name: 'AssetSelect',
  props: {
    type: {
      required: true,
      validator(val) {
        return ['material', 'color', 'shoe'].includes(val)
      }
    },
    value: {
      type: Number,
      default: 0
    },
    rules: {
      type: Array,
      default: null
    }
  },
  data() {
    return {
      id: this.value
    }
  },
  computed: {
    assets() {
      console.log(this.$store.state[`${this.type}s`].all)
      return this.$store.state[`${this.type}s`].all
    },
    title() {
      return this.type.charAt(0).toUpperCase() + this.type.slice(1)
    },
    selectValue() {
      return `${this.type.charAt(0)}id`
    }
  },
  methods: {
    change() {
      this.$emit('input', this.id)
    },
    path(asset) {
      const path = this.type === 'shoe' ? asset.svgPath : asset.iconPath
      return `http://localhost:8080/${path.replace('/app/', '')}`
    }
  }
}
</script>
