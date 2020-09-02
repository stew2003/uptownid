<template>
  <v-container fluid>
    <v-row justify="center">
      <h1
        class="font text-h3 text-sm-h2 text-md-h1 font-weight-black text-center"
      >
        <span class="black--text" style="letter-spacing: 0.2rem;"
          >THANK YOU</span
        >
      </h1>
    </v-row>
    <v-row justify="center">
      <v-col cols="8" md="6" lg="4">
        <v-card outlined>
          <ServerImage :src="$store.state.payments.preview" contain />
        </v-card>
      </v-col>
    </v-row>
    <v-row justify="center">
      <h1 class="font text-h4 text-sm-h3 text-center">
        <span class="black--text">Your purchase was successful</span>
      </h1>
    </v-row>
    <v-row justify="center" class="mt-2">
      <p class="font text-h6 text-md-h5 text-center">
        Expect your customs to arrive in 2-6 weeks. <br />
        We will email you shipping info once they are sent.
      </p>
    </v-row>
    <v-row justify="center">
      <v-col cols="8" md="6" lg="4" class="border font pa-0">
        <div
          class="font border-bottom py-3 text-center text-subtitle-1 text-md-h6"
        >
          Contact <span class="font-weight-bold">uptownidco@gmail.com</span>
          <br />
          Or message <span class="font-weight-bold">@uptownidlab</span>
          <br />
          With any questions/concerns
        </div>
        <div class="font py-3 pl-3 text-left text-subtitle-1 text-md-h6">
          <span class="font-weight-bold text-h6 text-md-h5"
            >Shipping address:</span
          >
          <br />
          {{ $store.state.payments.shipping.name }}
          <br />
          {{ $store.state.payments.shipping.address.line1 }}
          <br />
          {{ $store.state.payments.shipping.address.city }},
          {{ $store.state.payments.shipping.address.state }}
          <br />
          {{ $store.state.payments.shipping.address.postal_code }}
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  layout: 'user',
  components: {
    ServerImage
  },
  middleware({ store, redirect }) {
    if (!store.state.payments.preview || !store.state.payments.shipping) {
      redirect('/')
    }
  }
}
</script>

<style scoped>
.border {
  border: 0.1rem solid #cac6c7;
}

.border-bottom {
  border-bottom: 0.1rem solid #cac6c7;
}
</style>
