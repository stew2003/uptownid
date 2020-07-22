<template>
  <v-text-field
    :value="value"
    :rules="friendlyNameRules"
    prepend-icon="mdi-eyedropper-variant"
    v-bind="$attrs"
    @input="$emit('input', $event)"
  ></v-text-field>
</template>

<script>
import { friendlyNameRules } from '@/shared/rules'

export default {
  name: 'FriendlyNameInput',
  props: {
    value: {
      type: String,
      required: true,
    },
  },
  data() {
    return { friendlyNameRules }
  },
}
</script>
