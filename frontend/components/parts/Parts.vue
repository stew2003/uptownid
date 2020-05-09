<template>
  <v-row>
    <v-col cols="12" lg="6">
      <v-card>
        <v-card-title>
          Unconfigured Parts
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pt-0 pb-0">
          <v-list dense>
            <UnsavedPartItem
              v-for="part in unsaved"
              :key="`unsavedPart-${part.pid}`"
              :part="part"
            />
          </v-list>
        </v-card-text>
      </v-card>
    </v-col>
    <v-col cols="12" lg="6">
      <v-card>
        <v-card-title>
          Saved Parts
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pt-0 pb-0">
          <v-list dense>
            <draggable v-model="saved">
              <SavedPartItem
                v-for="part in saved"
                :key="`savedPart-${part.pid}`"
                :part="part"
              />
            </draggable>
          </v-list>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<script>
import UnsavedPartItem from '@/components/parts/unsaved/UnsavedPartItem.vue'
import SavedPartItem from '@/components/parts/saved/SavedPartItem.vue'

export default {
  name: 'Parts',
  components: {
    UnsavedPartItem,
    SavedPartItem
  },
  computed: {
    unsaved() {
      return this.$store.state.parts.unsaved
    },
    saved: {
      get() {
        return this.$store.state.parts.saved
      },
      set(list) {
        this.$store.dispatch('parts/reorder', list)
      }
    }
  }
}
</script>

<style></style>
