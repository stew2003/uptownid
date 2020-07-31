<template>
  <v-dialog v-model="dialog" persistent max-width="800">
    <template v-slot:activator="{ on }">
      <div
        :style="
          `position: absolute; left: 50%; top: ${top}%; transform: translateY(${530 *
            scale}px) translate(-50%, -50%); text-align: center;`
        "
        class="save"
      >
        <v-hover v-slot:default="{ hover }">
          <div style="display: flex; align-items: center;">
            <div
              :style="
                `width: ${50 * scale}px; margin-top: 5px; margin-right: 2px;`
              "
            >
              <ServerImage
                :src="
                  hover ? 'static/saveiconblue.png' : 'static/saveicongrey.png'
                "
                contain
              />
            </div>
            <h1 v-on="on" :style="`font-size: ${50 * scale}px;`">
              save design
            </h1>
          </div>
        </v-hover>
      </div>
    </template>
    <v-card>
      <v-card-title>
        Save Design
        <v-spacer></v-spacer>
        <v-tooltip top>
          <template v-slot:activator="{ on }">
            <v-icon v-on="on" color="grey">
              mdi-information-outline
            </v-icon>
          </template>
          <span>
            Download a high resolution image of your design and add it to the
            official UptownID gallery
          </span>
        </v-tooltip>
      </v-card-title>
      <v-divider></v-divider>
      <v-form ref="saveDesign" lazy-validation>
        <v-card-text>
          <v-row>
            <v-col>
              <v-text-field
                v-model="designName"
                :rules="designRules"
                prepend-icon="mdi-file-image"
                label="Design Name (optional)"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <v-text-field
                v-model="userName"
                :rules="nameRules"
                prepend-icon="mdi-account"
                label="Your Name (optional)"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <v-text-field
                v-model="userEmail"
                :rules="emailRules"
                prepend-icon="mdi-at"
                label="Your Email (required)"
              ></v-text-field>
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-btn @click="dialog = false" color="error" text>Close</v-btn>
          <v-spacer></v-spacer>
          <v-btn @click="saveDesign" color="success" text>Save</v-btn>
        </v-card-actions>
      </v-form>

      <v-overlay :value="loading" absolute>
        <v-progress-circular indeterminate size="64"></v-progress-circular>
      </v-overlay>
    </v-card>
  </v-dialog>
</template>

<script>
/* eslint-disable no-console */
import ServerImage from '@/components/utils/ServerImage.vue'

export default {
  components: {
    ServerImage
  },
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
      loading: false,
      designName: '',
      userName: '',
      userEmail: '',
      designRules: [
        (v) => (v ? v.length < 50 || 'The design name is too long.' : true)
      ],
      nameRules: [(v) => (v ? v.length < 100 || 'Name is too long.' : true)],
      emailRules: [
        (v) => !!v || 'Email is required',
        (v) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ||
          'Must be a valid email address.'
      ]
    }
  },
  methods: {
    async saveDesign() {
      if (this.$refs.saveDesign.validate()) {
        try {
          /// start the loading
          this.loading = true

          // an array of all teh pmids currently shown
          const pmids = this.$store.state.partMeta.all.map((meta) => meta.pmid)

          // post the information to construct the image on the server
          const image = await this.$axios.$post('/gallery', {
            sid: this.$store.state.shoes.curShoe.sid,
            pmids,
            designName: this.designName,
            userName: this.userName,
            userEmail: this.userEmail
          })

          // download the image
          const link = document.createElement('a')
          link.download = 'UptownIDLab.png'
          link.href = image
          link.click()

          this.$emit('loading', false)

          this.loading = false
          this.dialog = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Design Saved',
            color: 'success'
          })
          this.designName = ''
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    }
  }
}
</script>

<style scoped>
.save {
  text-decoration: none;
  color: #cac6c7 !important;
}

.save:hover {
  color: #00b9ff !important;
  cursor: pointer;
}
</style>
