<template>
  <v-row>
    <v-col cols="10">
      <v-file-input
        :value="value"
        :rules="rules"
        :accept="mimetype"
        label="Choose File"
        @change="change"
      ></v-file-input>
    </v-col>
    <v-col cols="2" class="d-flex justify-center">
      <v-img :src="preview" max-width="36" contain></v-img>
    </v-col>
  </v-row>
</template>

<script>
import { fileRules } from '@/shared/rules'

export default {
  name: 'FileInputPreview',
  props: {
    // eslint-disable-next-line vue/require-prop-types
    value: {
      required: true,
    },
    mimetype: {
      type: String,
      default: 'image/png',
    },
  },
  data() {
    return {
      preview: '',
      rules: fileRules(this.mimetype),
    }
  },
  watch: {
    // if the value is reset reset the preview too
    value(newValue) {
      if (newValue === null) {
        this.preview = ''
      }
    },
  },
  methods: {
    change(file) {
      if (!file) this.preview = ''
      else if (!file.isServerImage) {
        // this will take the file information and display is as a base64 image
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => {
          this.preview = reader.result
        }
        reader.onerror = () => {
          this.preview = require('~/assets/error.jpg')
        }

        this.$emit('input', file)
      }
    },
  },
}
</script>
