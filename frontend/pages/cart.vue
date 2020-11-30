<template>
  <v-container fluid>
    <template v-if="!$fetchState.pending">
      <v-row justify="center">
        <v-col cols="12" md="10" lg="8">
          <v-row justify="center">
            <v-col class="text-center text-h3 font font-weight-bold">
              <span class="black--text">Order Summary</span>
            </v-col>
          </v-row>

          <hr
            class="mt-3"
            role="seperator"
            style="height: 0.3rem; color: LightGray; background-color: LightGray; border: none; width: 80%; margin: auto;"
          />

          <v-row justify="center" justify-sm="end" align="center">
            <div
              class="text-center text-sm-right text-h5 mr-5 font mt-5 mt-sm-5"
            >
              <p class="mb-0">subtotal: ${{ subtotal }}</p>
              <v-tooltip bottom>
                <template v-slot:activator="{ on, attrs }">
                  <span
                    v-bind="attrs"
                    v-on="on"
                    :class="{ 'text-decoration-line-through': localPickup }"
                  >
                    shipping (2 - 6 weeks): ${{ shipping }}
                  </span>
                </template>

                <span>
                  This is a truly custom product and so it takes time for our
                  artists to bring your designs to life. We will get you your
                  shoe as soon as we can!
                </span>
              </v-tooltip>
              <h2
                class="mt-2 text-h2 text-sm-h3 text-md-h2 font-weight-medium font"
              >
                <span class="black--text">total: ${{ total }}</span>
              </h2>
              <v-row>
                <v-checkbox
                  v-model="localPickup"
                  color="black"
                  label="Local Pickup"
                  hide-details
                ></v-checkbox>
                <v-checkbox
                  v-model="supplyingShoes"
                  class="ml-5"
                  color="black"
                  label="Supplying Shoes"
                  hide-details
                ></v-checkbox>
              </v-row>
            </div>
            <v-col cols="12" sm="6">
              <v-card> <ServerImage :src="preview" contain/></v-card>
            </v-col>
          </v-row>

          <hr
            role="seperator"
            style="height: 0.3rem; color: LightGray; background-color: LightGray; border: none; width: 80%; margin: auto;"
          />

          <v-row>
            <v-col cols="6" class="text-center text-sm-left font">
              <v-row dense align-content="start" style="height: 100%;">
                <v-col cols="12">
                  <h2
                    class="mt-2 text-h4 text-sm-h4 text-md-h3 font-weight-medium text-right font"
                  >
                    <span class="black--text">Choose Your Size</span>
                  </h2>
                  <hr
                    role="seperator"
                    class="mt-5"
                    style="height: 0.3rem; color: LightGray; background-color: LightGray; border: none; width: 70%; margin-left: auto;"
                  />
                </v-col>
                <v-col cols="12" class="mt-2">
                  <p class="font text-right text-body-1 text-sm-subtitle-1">
                    by purchasing, you have read and accepted our
                    <a
                      :href="terms"
                      target="__blank"
                      class="text-decoration-underline"
                      >user agreement</a
                    >
                    and
                    <a
                      :href="privacy"
                      target="__blank"
                      class="text-decoration-underline"
                      >privacy policy</a
                    >
                  </p>
                  <hr
                    class="mt-5"
                    role="seperator"
                    style="height: 0.3rem; color: LightGray; background-color: LightGray; border: none; width: 70%; margin-left: auto;"
                  />
                </v-col>
                <v-col class="mt-3" cols="12">
                  <v-card
                    @click="initiateCheckout()"
                    outlined
                    class="text-center font py-7"
                    color="black"
                  >
                    <span class="white--text">Checkout</span>
                  </v-card>
                </v-col>
              </v-row>
            </v-col>
            <v-col cols="6">
              <v-row dense>
                <v-col
                  v-for="(availableSize, i) in sizes"
                  :key="`size-${i}`"
                  @click="size = availableSize"
                  cols="12"
                  sm="6"
                  class="text-center font-weight-light font"
                >
                  <v-card
                    :class="
                      `${
                        size === availableSize ? 'black white--text' : ''
                      } py-2`
                    "
                    outlined
                    >{{ availableSize }}</v-card
                  >
                </v-col>
              </v-row>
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
          <v-spacer></v-spacer>
          <v-img :src="require('~/assets/stripe.svg')" max-width="130px" />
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
  async middleware({ store, redirect, $axios }) {
    if (store.state.shop.curShopItem) {
    } else if (
      store.state.shoes.curShoe &&
      store.state.shoes.curShoe.stock > 0
    ) {
      const { stock } = await $axios.$get(
        `/shoe/${store.state.shoes.curShoe.sid}/stock`
      )
      if (stock < 1) {
        this.$store.commit('snackbar/SHOW', {
          message: 'We are out of stock. Please come back soon.',
          color: 'error'
        })
        redirect('/')
      }
    } else {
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
      localPickup: false,
      supplyingShoes: false,
      size: '',
      sizes: [
        'M 3.5 / W 5',
        'M 4 / W 5.5',
        'M 4.5 / W 6',
        'M 5 / W 6.5',
        'M 5.5 / W 7',
        'M 6 / W 7.5',
        'M 6.5 / W 8',
        'M 7 / W 8.5',
        'M 7.5 / W 9',
        'M 8 / W 9.5',
        'M 8.5 / W 10',
        'M 9 / W 10.5',
        'M 9.5 / W 11',
        'M 10 / W 11.5',
        'M 10.5 / W 12',
        'M 11 / W 12.5',
        'M 11.5 / W 13',
        'M 12 / W 13.5',
        'M 12.5 / W 14',
        'M 13 / W 14.5',
        'M 14 / W 15.5',
        'M 15 / W 16.5',
        'M 16 / W 17.5',
        'M 17 / W 18.5',
        'M 18 / W 19.5'
      ],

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
        country: 'US'
      },

      addressRules: [(v) => !!v || 'Address is required'],
      cityRules: [(v) => !!v || 'City is required'],
      zipRules: [(v) => !!v || 'Zip code is requried.'],
      stateRules: [(v) => !!v || 'Address is required.']
    }
  },
  computed: {
    terms() {
      return `https://${process.env.BUCKET}.${process.env.CDN}/static/TERMS%20OF%20USE.pdf`
    },
    privacy() {
      return `https://${process.env.BUCKET}.${process.env.CDN}/static/PRIVACY%20POLICY.pdf`
    }
  },
  watch: {
    localPickup(val) {
      if (val) {
        this.total -= this.shipping
      } else {
        this.total += this.shipping
      }
    },
    supplyingShoes(val) {
      const shoePrice = 100
      if (val) {
        this.subtotal -= shoePrice
        this.total -= shoePrice
      } else {
        this.subtotal += shoePrice
        this.total += shoePrice
      }
    }
  },
  async fetch() {
    let cart

    if (this.$store.state.shop.curShopItem) {
      cart = await this.$axios.$post('/payments/cart/shop', {
        shoid: this.$store.state.shop.curShopItem
      })
    } else if (this.$store.state.shoes.curShoe) {
      cart = await this.$axios.$post('/payments/cart/editor', {
        sid: this.$store.state.shoes.curShoe.sid,
        pmids: this.$store.state.partMeta.all.map((meta) => meta.pmid)
      })
    }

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
      style: {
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
      }
    })
    // Add an instance of the card Element into the `card-element` <div>
    this.card.mount('#card-element')
  },
  methods: {
    async initiateCheckout() {
      if (!this.sizes.includes(this.size)) {
        this.$store.commit('snackbar/SHOW', {
          message: 'Select shoe size first',
          color: 'error'
        })
        return
      }

      if (
        !this.$store.state.shop.curShopItem &&
        this.$store.state.shoes.curShoe
      ) {
        const { stock } = await this.$axios.$get(
          `/shoe/${this.$store.state.shoes.curShoe.sid}/stock`
        )
        if (stock < 1) {
          this.$store.commit('snackbar/SHOW', {
            message: 'We are out of stock. Please come back soon.',
            color: 'error'
          })
          this.$router.push('/')
          return
        }
      }

      this.dialog = true
      this.loading = true

      const paymentIntent = await this.$axios.$post(
        '/payments/payment-intent',
        {
          ...(!this.$store.state.shop.curShopItem &&
            this.$store.state.shoes.curShoe && {
              sid: this.$store.state.shoes.curShoe.sid,
              pmids: this.$store.state.partMeta.all.map((meta) => meta.pmid)
            }),
          ...(this.$store.state.shop.curShopItem && {
            shoid: this.$store.state.shop.curShopItem
          }),
          preview: `https://${process.env.BUCKET}.${process.env.CDN}/${this.preview}`,
          localPickup: this.localPickup,
          supplyingShoes: this.supplyingShoes,
          size: this.size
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

          if (
            !this.$store.state.shop.curShopItem &&
            this.$store.state.shoes.curShoe
          ) {
            const { stock } = await this.$axios.$get(
              `/shoe/${this.$store.state.shoes.curShoe.sid}/stock`
            )
            if (stock < 1) {
              this.$store.commit('snackbar/SHOW', {
                message:
                  'We are out of stock. You were not charged. Please come back soon.',
                color: 'error'
              })
              this.loading = false
              this.$router.push('/')
              return
            }
          }

          const { paymentIntent, error } = await this.stripe.confirmCardPayment(
            this.clientSecret,
            {
              payment_method: {
                card: this.card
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
            this.$store.commit('payments/SET', {
              shipping: paymentIntent.shipping,
              preview: this.preview
            })
            this.$router.push('/success')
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
