<template>
  <v-col cols="12" sm="6" md="3" xl="2">
    <v-card>
      <v-card-title>
        {{ ring.friendlyName }}
        <v-spacer></v-spacer>
        <EditRing :ring="ring" />
        <DeleteRing :ring="ring" />
      </v-card-title>
      <v-divider></v-divider>
      <v-list dense>
        <draggable v-model="options">
          <OptionItem
            v-for="option in options"
            :key="`option-${option.oid}`"
            :option="option"
          />
        </draggable>
        <v-list-item>
          <NewOption :rid="ring.rid" style="margin: auto;" />
        </v-list-item>
      </v-list>
    </v-card>
  </v-col>
</template>

<script>
import OptionItem from '@/components/options/OptionItem.vue'
import NewOption from '@/components/options/dialogs/NewOption.vue'
import EditRing from '@/components/rings/dialogs/EditRing.vue'
import DeleteRing from '@/components/rings/dialogs/DeleteRing.vue'

export default {
  components: {
    OptionItem,
    NewOption,
    EditRing,
    DeleteRing
  },
  props: {
    ring: {
      type: Object,
      required: true
    }
  },
  computed: {
    options: {
      get() {
        return this.$store.getters['options/getByRid'](this.ring.rid)
      },
      set(list) {
        this.$store.dispatch('options/reorder', list)
      }
    }
  }
}
</script>

<style></style>
