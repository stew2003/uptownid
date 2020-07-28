<template>
  <v-container fluid>
    <template v-if="!$fetchState.pending">
      <v-row justify="center">
        <v-col cols="12" sm="10" md="8" lg="6">
          <v-row justify="center">
            <v-col class="text-center text-h3 font font-weight-bold">
              <span class="black--text">Order Summary</span>
            </v-col>
          </v-row>

          <v-divider class="mt-3"></v-divider>

          <v-row justify="center" align="center">
            <div class="text-right text-h5 mr-5 font">
              <p class="mb-0">subtotal: ${{ subtotal }}</p>
              <p class="mb-0">shipping: ${{ shipping }}</p>
              <p class="mb-0">tax: --</p>
              <h2
                class="mt-2 text-h5 text-sm-h4 text-md-h2 font-weight-medium font"
              >
                <span class="black--text">total: ${{ total }}</span>
              </h2>
            </div>
            <v-col cols="6">
              <v-card> <ServerImage :src="preview" contain/></v-card>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </template>
    <v-overlay v-else :value="true" absolute>
      <v-progress-circular indeterminate size="64"></v-progress-circular>
    </v-overlay>

    <v-dialog v-model="dialog" persistent max-width="800" eager>
      <v-card>
        <v-card-title>
          Checkout
        </v-card-title>
        <v-divider></v-divider>
        <v-form ref="checkout">
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="name"
                  :rules="nameRules"
                  placeholder="Name"
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="email"
                  :rules="emailRules"
                  placeholder="Email"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="address.line1"
                  :rules="addressRules"
                  placeholder="Address"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="6">
                <v-text-field
                  v-model="address.city"
                  :rules="cityRules"
                  placeholder="City"
                ></v-text-field>
              </v-col>
              <v-col cols="3">
                <v-text-field
                  v-model="address.state"
                  :rules="stateRules"
                  placeholder="State"
                ></v-text-field>
              </v-col>
              <v-col cols="3">
                <v-text-field
                  v-model="address.postal_code"
                  :rules="zipRules"
                  placeholder="ZIP"
                  type="number"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row>
              <v-col id="card-element"> </v-col>
            </v-row>
          </v-card-text>
        </v-form>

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

        <v-overlay :value="loading" absolute>
          <v-progress-circular indeterminate size="64"></v-progress-circular>
        </v-overlay>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage'

export default {
  layout: 'user',
  components: {
    ServerImage
  },
  middleware({ store, redirect }) {
    if (!store.state.shoes.curShoe) {
      redirect('/')
    }
  },
  data() {
    return {
      loading: false,
      dialog: false,

      // cart information
      preview: '',
      subtotal: 0,
      shipping: 0,
      total: 0,

      // stripe info
      stripe: null,
      card: null,
      clientSecret: '',

      // shipping and billing information
      name: '',
      nameRules: [(v) => !!v || 'Name is required.'],

      email: '',
      emailRules: [
        (v) => !!v || 'Email is required.',
        (v) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ||
          'Must be a valid email address.'
      ],

      address: {
        line1: '',
        city: '',
        postal_code: null,
        state: '',
        country: 'USA'
      },

      addressRules: [(v) => !!v || 'Address is required'],
      cityRules: [(v) => !!v || 'City is required'],
      zipRules: [(v) => !!v || 'Zip code is requried.'],
      stateRules: [(v) => !!v || 'Address is required.']
    }
  },
  async fetch() {
    const cart = await this.$axios.$post('/payments/cart', {
      sid: this.$store.state.shoes.curShoe.sid,
      pmids: this.$store.state.partMeta.all.map((meta) => meta.pmid)
    })

    this.preview = cart.preview
    this.subtotal = cart.subtotal
    this.shipping = cart.shipping
    this.total = cart.total
  },
  mounted() {
    document.getElementById('background').classList.add('white')

    this.stripe = this.$stripe.import()
    const elements = this.stripe.elements()
    this.card = elements.create('card', {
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
    this.card.mount('#card-element')
  },
  methods: {
    async initiateCheckout() {
      this.dialog = true
      this.loading = true

      const paymentIntent = await this.$axios.$post(
        '/payments/payment-intent',
        {
          sid: this.$store.state.shoes.curShoe.sid,
          pmids: this.$store.state.partMeta.all.map((meta) => meta.pmid)
        }
      )
      this.clientSecret = paymentIntent.clientSecret

      this.loading = false
    },
    async checkout() {
      // check that the shipping is valid
      if (this.$refs.checkout.validate()) {
        // check that the stripe card is valid
        if (
          document.getElementsByClassName('StripeElement--empty').length ===
            0 &&
          document.getElementsByClassName('StripeElement--invalid').length === 0
        ) {
          this.loading = true
          const { paymentIntent, error } = await this.stripe.confirmCardPayment(
            this.clientSecret,
            {
              payment_method: {
                card: this.card,
                billing_details: {
                  name: this.name
                }
              },
              shipping: {
                name: this.name,
                address: this.address
              },
              receipt_email: this.email
            }
          )

          if (error) {
            this.$store.commit('snackbar/SHOW', {
              message: error.message,
              color: 'error'
            })
          } else if (paymentIntent.status === 'succeeded') {
            this.$store.commit('snackbar/SHOW', {
              message: 'Payment was successful.',
              color: 'success'
            })
          } else if (paymentIntent.status === 'processing') {
            this.$store.commit('snackbar/SHOW', {
              message: 'Payment is processing.',
              color: 'success'
            })
          } else {
            this.$store.commit('snackbar/SHOW', {
              message: 'Payment failed.',
              color: 'error'
            })
          }
        } else {
          this.$store.commit('snackbar/SHOW', {
            message: 'Card information not valid',
            color: 'error'
          })
        }
        this.loading = false
      }
    }
  }
}
</script>
