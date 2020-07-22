<template>
  <!-- auto resizing -->
  <v-col cols="12" sm="6" md="3" xl="2">
    <v-card>
      <v-card-title>
        {{ friendlyName }}
        <v-spacer></v-spacer>
        <edit-ring-dialog v-bind="$props" />
        <delete-ring-dialog :rid="rid" class="ml-5" />
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-list dense class="pt-0">
          <!-- area to reorder the options in a ring -->
          <draggable v-model="options">
            <option-list-item
              v-for="option in options"
              :key="`option-${option.oid}`"
              v-bind="option"
            />
          </draggable>

          <!-- new option is always at the bottom -->
          <new-option-list-item :rid="rid" />
        </v-list>
      </v-card-text>
    </v-card>
  </v-col>
</template>

<script>
import draggable from 'vuedraggable'

export default {
  name: 'RingItem',
  components: {
    draggable,
  },
  props: {
    rid: {
      type: Number,
      required: true,
    },
    friendlyName: {
      type: String,
      required: true,
    },
  },
  computed: {
    // get/set all the options in this ring
    options: {
      get() {
        return this.$store.getters['options/getByRid'](this.rid)
      },
      set(orderedOptions) {
        this.$store.dispatch('options/reorder', orderedOptions)
      },
    },
  },
}
</script>
