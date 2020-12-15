<template>
  <div>
    <v-dialog v-model="dialog" persistent max-width="800">
      <template v-slot:activator="{ on }">
        <v-btn text fab small>
          <v-icon v-on="on">mdi-plus</v-icon>
        </v-btn>
      </template>
      <v-card>
        <v-card-title>New Item</v-card-title>
        <v-divider></v-divider>
        <v-form ref="newItem" lazy-validation>
          <v-card-text>
            <v-row>
              <v-col cols="8">
                <v-text-field
                  v-model="name"
                  :rules="nameRules"
                  prepend-icon="mdi-eyedropper-variant"
                  label="Name"
                >
                </v-text-field>
              </v-col>
              <v-col cols="4">
                <v-text-field
                  v-model="price"
                  :rules="priceRules"
                  label="Price"
                  prepend-icon="mdi-currency-usd"
                  type="number"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-file-input
                  v-model="file"
                  :rules="fileRules"
                  accept="image/png"
                  label="Choose File"
                ></v-file-input>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" style="display: flex;">
                <v-img :src="filePreview"></v-img>
              </v-col>
            </v-row>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions>
            <v-btn @click="dialog = false" color="error" text>Close</v-btn>
            <v-spacer></v-spacer>
            <v-btn @click="newItem" color="success" text>Save</v-btn>
          </v-card-actions>
        </v-form>

        <v-overlay :value="loading" absolute>
          <v-progress-circular indeterminate size="64"></v-progress-circular>
        </v-overlay>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: 'NewItem',
  props: {
    rid: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      dialog: false,
      loading: false,
      name: '',
      nameRules: [(v) => !!v || 'Option name is required'],
      price: 0,
      priceRules: [
        (v) => !!v || 'The shoe needs a price',
        (v) => parseInt(v) > 0 || 'The shoe needs a price more than $0'
      ],
      file: null,
      fileRules: [
        (v) => !!v || 'File is required',
        (v) => (v !== null && v.type === 'image/png') || 'File must be a png'
      ],
      filePreview: ''
    }
  },
  watch: {
    file(info) {
      if (info && !info.isServerImage) {
        const reader = new FileReader()
        reader.readAsDataURL(this.file)
        reader.onload = () => {
          this.filePreview = reader.result
        }
        reader.onerror = () => {
          this.filePreview = require('~/assets/error.jpg')
        }
      }
    }
  },
  methods: {
    async newItem() {
      if (this.$refs.newItem.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('shop/add_item', {
            name: this.name,
            price: this.price,
            image: this.file
          })
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Option Saved',
            color: 'success'
          })
          this.friendlyName = ''
          this.file = null
          this.filePreview = ''
        } catch (err) {
          console.log('Error!!')
          console.error(err)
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
