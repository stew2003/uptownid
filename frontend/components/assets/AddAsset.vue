<template>
  <v-card>
    <v-card-title class="grey lighten-2">
      <div>Add {{ title }}</div>
    </v-card-title>
    <v-form ref="addForm" lazy-validation>
      <v-card-text>
        <v-container fluid>
          <v-row>
            <v-col cols="12" :md="`${type === 'option' ? 11 : 12}`">
              <v-text-field
                v-model="friendlyName"
                :prepend-icon="icon"
                :rules="nameRules"
                :label="`${title} Name`"
              ></v-text-field>
            </v-col>
            <v-col v-if="type === 'option'" cols="12" md="1">
              <v-text-field
                v-model="row"
                :rules="rowRules"
                label="Row"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <v-file-input
                v-model="file"
                :rules="fileRules"
                :accept="mimeType"
                label="Choose File"
              ></v-file-input>
            </v-col>
          </v-row>
        </v-container>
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
        return ['option', 'shoe'].includes(val)
      }
    }
  },
  data() {
    return {
      friendlyName: '',
      file: null,
      filePreview: '',
      row: 0,
      nameRules: [(v) => !!v || `${this.title} name is required`],
      fileRules: [
        (v) => !!v || 'File is required',
        (v) =>
          (v !== null && v.type === this.mimeType) ||
          'File must have proper extension'
      ],
      rowRules: [
        (v) => !!v || `Row # is required`,
        (v) => parseInt(v) <= 5 || 'There is a maximum of 5 rows'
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
        case 'option':
          return 'mdi-eyedropper-variant'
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
            file: this.file,
            row: this.row !== 0 ? this.row : undefined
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
