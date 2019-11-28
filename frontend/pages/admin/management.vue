<template>
  <v-container grid-list-xl fluid>
    <v-row>
      <v-col cols="12" lg="6">
        <AddAsset type="ring" />
      </v-col>
      <v-col cols="12" lg="6">
        <RemoveAsset type="ring" />
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" lg="6">
        <AddAsset type="option" />
      </v-col>
      <v-col cols="12" lg="6">
        <RemoveAsset type="option" />
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title class="grey lighten-2">
            <div>Re-order Options</div>
          </v-card-title>
          <v-card-text>
            <v-list dense>
              <draggable v-model="options">
                <v-list-item v-for="option in options" :key="option.oid">
                  <v-list-item-avatar size="24px" :tile="false">
                    <ServerImage :contain="false" :src="option.iconPath" />
                  </v-list-item-avatar>
                  <v-list-item-content>
                    {{ option.friendlyName }}
                  </v-list-item-content>
                </v-list-item>
              </draggable>
            </v-list>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn class="success" @click="reorder()">Re-order</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import AddAsset from '@/components/assets/AddAsset.vue'
import RemoveAsset from '@/components/assets/RemoveAsset.vue'
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  middleware: ['auth', 'verify'],
  components: {
    AddAsset,
    RemoveAsset,
    ServerImage
  },
  computed: {
    options: {
      get() {
        return this.$store.state.options.all
      },
      set(list) {
        this.$store.commit('options/SET_OPTIONS', list)
      }
    }
  },
  async fetch({ store, error }) {
    try {
      await store.dispatch('options/get_options')
      await store.dispatch('rings/get_rings')
    } catch (err) {
      error({
        message: err.response.data.message,
        statusCode: err.response.status
      })
    }
  },
  methods: {
    async reorder() {
      try {
        await this.$store.dispatch('options/reorder')
      } catch (err) {
        this.$nuxt.error({
          message: err.response.data.message,
          statusCode: err.response.status
        })
      }
    }
  }
}
</script>
