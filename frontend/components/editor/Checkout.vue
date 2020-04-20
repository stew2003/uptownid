<template>
  <v-dialog v-model="dialog" :eager="true" persistent max-width="800">
    <template v-slot:activator="{ on }">
      <div
        :style="
          `position: absolute; left: 50%; top: ${top}%; transform: translateY(${300 *
            scale}px) translate(-50%, -50%); text-align: center;`
        "
      >
        <h1 v-on="on" :style="`font-size: ${50 * scale}px;`" class="checkout">
          Checkout
        </h1>
      </div>
    </template>
    <v-card>
      <v-card-title>
        Checkout
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-row>
          <v-col cols="12" sm="6">
            <v-text-field v-model="name" placeholder="Name"></v-text-field>
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field v-model="email" placeholder="Email"></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12">
            <v-text-field
              v-model="address.line1"
              placeholder="Address"
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="6">
            <v-text-field
              v-model="address.city"
              placeholder="City"
            ></v-text-field>
          </v-col>
          <v-col cols="3">
            <v-text-field
              v-model="address.state"
              placeholder="State"
            ></v-text-field>
          </v-col>
          <v-col cols="3">
            <v-text-field
              v-model="address.postal_code"
              placeholder="ZIP"
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col id="card-element"> </v-col>
        </v-row>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-btn @click="dialog = false" text color="error">
          CLOSE
        </v-btn>
        <v-spacer></v-spacer>
        <v-btn @click="checkout" text color="success">
          CHECKOUT
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: 'Checkout',
  props: {
    scale: {
      type: Number,
      default: 1
    },
    top: {
      type: Number,
      default: 50
    }
  },
  data() {
    return {
      dialog: false,
      name: '',
      email: '',
      address: {
        line1: '',
        city: '',
        postal_code: null,
        state: '',
        country: ''
      }
    }
  },
  mounted() {
    const elements = this.$stripe.import().elements()
    const card = elements.create('card', {
      base: {
        iconColor: '#666ee8',
        color: '#31325f',
        fontWeight: 400,
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif',
        fontSmoothing: 'antialiased',
        fontSize: '15px',
        '::placeholder': {
          color: '#aab7c4'
        },
        ':-webkit-autofill': {
          color: '#666ee8'
        }
      }
    })
    // Add an instance of the card Element into the `card-element` <div>
    card.mount('#card-element')
  },
  methods: {
    async checkout() {
      await this.$axios.$post('/payments/create-payment-intent', {
        sid: this.$store.state.shoes.curShoe.sid,
        pmids: this.$store.state.partMeta.all.map((meta) => meta.pmid)
      })
    }
  }
}
</script>

<style scoped>
.checkout {
  text-decoration: none;
  color: #cac6c7 !important;
}

.checkout:hover {
  color: #4b4848 !important;
  cursor: pointer;
}
</style>
