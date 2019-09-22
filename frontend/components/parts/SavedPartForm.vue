<template>
  <v-list-item>
    <v-list-item-content>
      {{ friendlyName }}
    </v-list-item-content>
    <v-list-item-action>
      <v-dialog v-model="dialog" max-width="800px">
        <template v-slot:activator="{ on }">
          <v-btn class="success" @click="setMeta" v-on="on">Edit Part</v-btn>
        </template>
        <v-tabs v-model="tab">
          <v-tab>
            Edit Part
          </v-tab>
          <v-tab>
            Manage Options
          </v-tab>
        </v-tabs>
        <v-tabs-items v-model="tab">
          <v-tab-item>
            <v-card>
              <v-card-text>
                <v-container>
                  <v-form ref="editPart" lazy-validation>
                    <v-row>
                      <v-col cols="12">
                        <v-text-field
                          v-model="friendlyName"
                          prepend-icon="mdi-pencil"
                          :rules="nameRules"
                          label="Part Name"
                        ></v-text-field>
                      </v-col>
                    </v-row>
                    <v-row>
                      <AssetSelect
                        v-model="defaultPmid"
                        type="partMeta"
                        :rules="selectRules"
                      />
                    </v-row>
                  </v-form>
                </v-container>
              </v-card-text>
              <v-card-actions class="grey lighten-2">
                <v-spacer></v-spacer>
                <v-btn class="success" @click="submitEditPart"
                  >Save Edits</v-btn
                >
              </v-card-actions>
            </v-card>
          </v-tab-item>
          <v-tab-item>
            <v-card>
              <v-card-text>
                <v-list>
                  <EditPartMetaForm
                    v-for="meta in partMeta"
                    :key="meta.pmid"
                    :meta="meta"
                  />
                  <v-list-item>
                    <v-container>
                      <v-row justify="center">
                        <NewPartMetaForm
                          :key="newPartMetaKey"
                          @reset="newPartMetaKey += 1"
                        />
                      </v-row>
                    </v-container>
                  </v-list-item>
                </v-list>
              </v-card-text>
            </v-card>
          </v-tab-item>
        </v-tabs-items>
      </v-dialog>
    </v-list-item-action>
  </v-list-item>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'
import EditPartMetaForm from '@/components/parts/EditPartMetaForm.vue'
import NewPartMetaForm from '@/components/parts/NewPartMetaForm.vue'

export default {
  name: 'SavedPartsForm',
  components: {
    AssetSelect,
    EditPartMetaForm,
    NewPartMetaForm
  },
  props: {
    part: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      tab: null,
      dialog: false,
      newPartMetaKey: 0,
      pid: this.part.pid,
      friendlyName: this.part.friendlyName,
      defaultPmid: this.part.defaultPmid,
      nameRules: [(v) => !!v || `Part name is required`],
      imgRules: [
        (v) => !!v || 'File is required',
        (v) => (v !== null && v.type === 'image/png') || 'File must be a png'
      ],
      priceRules: [
        (v) => !!v || 'The part needs a price',
        (v) => parseInt(v) > 0 || 'The part needs a price more that $0'
      ],
      selectRules: [(v) => !!v || 'Selection is required']
    }
  },
  computed: {
    partMeta() {
      return this.$store.state.partMeta.all
    }
  },
  methods: {
    async submitEditPart() {
      if (this.$refs.editPart.validate()) {
        try {
          await this.$store.dispatch('parts/edit_part', {
            pid: this.pid,
            friendlyName: this.friendlyName,
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            defaultPmid: this.defaultPmid
          })
          await this.$store.commit('parts/SET_CUR_PART', this.part)
        } catch (err) {
          this.$nuxt.error({
            message: err.response.data.message,
            statusCode: err.response.status
          })
        }
      }
    },
    async setMeta() {
      await this.$store.commit('parts/SET_CUR_PART', this.part)
      await this.$store.dispatch('partMeta/get_part_meta', this.pid)
    },
    onResize(x, y, width) {
      this.newPart.defaultX = x
      this.newPart.defaultY = y
      this.newPart.defaultWidth = width
    },
    onDrag(x, y) {
      this.newPart.defaultX = x
      this.newPart.defaultY = y
    }
  }
}
</script>
