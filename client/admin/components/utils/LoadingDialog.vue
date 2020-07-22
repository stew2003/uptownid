<template>
  <v-dialog v-model="dialog" persistent max-width="800">
    <template v-slot:activator="{ on, attrs }">
      <v-btn
        fab
        small
        v-bind="attrs"
        :color="iconColor"
        class="ma-auto"
        v-on="on"
      >
        <v-icon>{{ icon }}</v-icon>
      </v-btn>
    </template>
    <v-card>
      <template v-if="title">
        <v-card-title>{{ title }}</v-card-title>
        <v-divider></v-divider>
      </template>

      <v-card-text>
        <slot></slot>
      </v-card-text>

      <v-divider></v-divider>

      <v-card-actions>
        <v-btn color="error" text @click="dialog = false">Close</v-btn>
        <v-spacer></v-spacer>
        <v-btn color="success" text @click="$emit('submit')">
          {{ rightButton || 'Save' }}
        </v-btn>
      </v-card-actions>

      <v-overlay :value="loading" absolute>
        <v-progress-circular indeterminate size="64"></v-progress-circular>
      </v-overlay>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: 'LoadingDialog',
  props: {
    icon: {
      type: String,
      required: true,
    },
    iconColor: {
      type: String,
      required: false,
      default: '',
    },
    title: {
      type: String,
      required: false,
      default: '',
    },
    rightButton: {
      type: String,
      default: '',
    },
    loading: {
      type: Boolean,
      required: true,
    },
  },
  data() {
    return { dialog: false }
  },
  watch: {
    loading(newState, oldState) {
      // if it goes from loading to not loading, close
      if (!newState && oldState) {
        this.dialog = false
      }
    },
  },
}
</script>
