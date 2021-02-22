<template>
  <v-card raised>
    <v-card-title>
      <div>Add {{ title }}</div>
    </v-card-title>
    <v-divider></v-divider>
    <v-form ref="addForm" lazy-validation>
      <v-card-text>
        <v-container fluid>
          <v-row>
            <v-col :md="`${type === 'option' ? 8 : 12}`" cols="12">
              <v-text-field
                v-model="friendlyName"
                :prepend-icon="icon"
                :rules="nameRules"
                :label="`${title} Name`"
              ></v-text-field>
            </v-col>
            <v-col v-if="type === 'option'" cols="12" md="4">
              <AssetSelect v-model="rid" :rules="ringSelectRules" type="ring" />
            </v-col>
          </v-row>
          <v-row v-if="type === 'shoe'">
            <v-col>
              <v-text-field
                v-model="price"
                :rules="priceRules"
                :label="`${title} Price`"
                prepend-icon="mdi-currency-usd"
                type="number"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col v-if="isFile === true" cols="12">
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
      <v-divider></v-divider>
      <v-card-actions>
        <v-avatar v-if="filePreview" :size="size" :tile="tile" class="ml-2">
          <v-img :src="filePreview" alt="preview" contain></v-img>
        </v-avatar>
        <v-spacer></v-spacer>
        <v-btn @click="submitNew" text color="success">New {{ title }}</v-btn>
      </v-card-actions>
    </v-form>

    <v-overlay :value="loading" absolute>
      <v-progress-circular indeterminate size="64"></v-progress-circular>
    </v-overlay>
  </v-card>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'

export default {
  name: 'AddAsset',
  components: {
    AssetSelect
  },
  props: {
    type: {
      required: true,
      validator(val) {
        return ['option', 'shoe', 'ring'].includes(val)
      }
    }
  },
  data() {
    return {
      loading: false,
      friendlyName: '',
      price: 0,
      file: null,
      filePreview: '',
      rid: null,
      nameRules: [(v) => !!v || `${this.title} name is required`],
      priceRules: [
        (v) => !!v || 'The shoe needs a price',
        (v) => parseInt(v) > 0 || 'The shoe needs a price more than $0'
      ],
      fileRules: [
        (v) => !!v || 'File is required',
        (v) =>
          (v !== null && v.type === this.mimeType) ||
          'File must have proper extension'
      ],
      ringRules: [
        (v) => !!v || `Row # is required`,
        (v) => parseInt(v) <= 5 || 'There is a maximum of 5 rows'
      ],
      ringSelectRules: [(v) => !!v || 'Ring selection is required']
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
        case 'ring':
          return 'mdi-checkbox-blank-circle-outline'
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
    },
    isFile() {
      if (this.type === 'ring') {
        return false
      } else {
        return true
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
          this.loading = true
          await this.$store.dispatch(`${this.type}s/add_${this.type}`, {
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            friendlyName: this.friendlyName,
            ...(this.type === 'shoe' && { price: this.price }),
            ...(this.file !== null && { file: this.file }),
            ...(this.rid !== null && { rid: this.rid })
          })
          this.$emit('add-asset')
          this.$refs.addForm.reset()
          this.file = null
          this.loading = false
          this.$store.commit('snackbar/SHOW', {
            message: `${this.title} Saved`,
            color: 'success'
          })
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
