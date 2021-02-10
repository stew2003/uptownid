<template>
  <v-dialog v-model="dialog" persistent max-width="800">
    <template v-slot:activator="{ on }">
      <v-btn text fab small>
        <v-icon v-on="on">mdi-circle-edit-outline</v-icon>
      </v-btn>
    </template>
    <v-card>
      <v-card-title>Edit Ring</v-card-title>
      <v-divider></v-divider>
      <v-form ref="editRing" lazy-validation>
        <v-card-text>
          <v-row>
            <v-col cols="12">
              <v-text-field
                v-model="friendlyName"
                :rules="nameRules"
                prepend-icon="mdi-checkbox-blank-circle-outline"
                label="Ring Name"
              >
              </v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <v-text-field
                v-model="price"
                :rules="priceRules"
                prepend-icon="mdi-currency-usd"
                label="Price"
                type="number"
              ></v-text-field>
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-btn @click="dialog = false" color="error" text>Close</v-btn>
          <v-spacer></v-spacer>
          <v-btn @click="editRing" color="success" text>Save</v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    ring: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      dialog: false,
      loading: false,
      friendlyName: this.ring.friendlyName,
      price: this.ring.price,
      nameRules: [(v) => !!v || 'Ring name is required'],
      priceRules: [(v) => !!v || 'The ring needs a price']
    }
  },
  methods: {
    async editRing() {
      if (this.$refs.editRing.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('rings/edit_ring', {
            rid: this.ring.rid,
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            friendlyName: this.friendlyName,
            price: this.price
          })
          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Ring Edited',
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
