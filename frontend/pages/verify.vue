<template>
  <v-layout row wrap align-center>
    <v-flex>
      <h1>Verifying with api</h1>
    </v-flex>
  </v-layout>
</template>

<script>
export default {
  middleware: ['auth', 'verify']
}
</script>
