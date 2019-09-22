<template>
  <v-card>
    <v-card-title class="grey lighten-2">
      <div>Add {{ title }}</div>
    </v-card-title>
    <v-form ref="addForm" lazy-validation>
      <v-card-text>
        <v-text-field
          v-model="friendlyName"
          :prepend-icon="icon"
          :rules="nameRules"
          :label="`${title} Name`"
        ></v-text-field>
        <v-file-input
          v-model="file"
          :rules="fileRules"
          :accept="mimeType"
          label="Choose File"
        ></v-file-input>
      </v-card-text>
      <v-card-actions>
        <v-avatar :size="size" class="ml-2" :tile="tile">
          <v-img :src="filePreview" alt="preview" contain></v-img>
        </v-avatar>
        <v-spacer></v-spacer>
        <v-btn class="success" @click="submitNew">New {{ title }}</v-btn>
      </v-card-actions>
    </v-form>
  </v-card>
</template>

<script>
export default {
  name: 'AddAsset',
  props: {
    type: {
      required: true,
      validator(val) {
        return ['material', 'color', 'shoe'].includes(val)
      }
    }
  },
  data() {
    return {
      friendlyName: '',
      file: null,
      filePreview: '',
      nameRules: [(v) => !!v || `${this.title} name is required`],
      fileRules: [
        (v) => !!v || 'File is required',
        (v) =>
          (v !== null && v.type === this.mimeType) ||
          'File must have proper extension'
      ]
    }
  },
  computed: {
    title() {
      return this.type.charAt(0).toUpperCase() + this.type.slice(1)
    },
    mimeType() {
      return this.type === 'shoe' ? 'image/svg+xml' : 'image/png'
    },
    // eslint-disable-next-line vue/return-in-computed-property
    icon() {
      switch (this.type) {
        case 'color':
          return 'mdi-eyedropper-variant'
        case 'material':
          return 'mdi-spray'
        case 'shoe':
          return 'mdi-shoe-formal'
      }
    },
    tile() {
      if (this.type === 'shoe') {
        return true
      } else {
        return false
      }
    },
    size() {
      if (this.type === 'shoe') {
        return 72
      } else {
        return 36
      }
    }
  },
  watch: {
    file(fileInfo) {
      if (fileInfo) {
        const reader = new FileReader()
        reader.readAsDataURL(this.file)
        reader.onload = () => {
          this.filePreview = reader.result
        }
        reader.onerror = () => {
          this.filePreview = require('~/assets/error.jpg')
        }
      } else {
        this.filePreview = ''
      }
    }
  },
  methods: {
    async submitNew() {
      if (this.$refs.addForm.validate()) {
        try {
          await this.$store.dispatch(`${this.type}s/add_${this.type}`, {
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            friendlyName: this.friendlyName,
            file: this.file
          })
          this.$emit('add-asset')
          this.$refs.addForm.reset()
          this.file = null
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    }
  }
}
</script>

<style></style>
