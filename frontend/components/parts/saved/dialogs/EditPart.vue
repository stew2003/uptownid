<template>
  <div>
    <v-btn @click="loadMeta" text fab small>
      <v-icon>mdi-pencil</v-icon>
    </v-btn>
    <v-dialog v-model="dialog" persistent max-width="800">
      <v-tabs v-model="tab">
        <v-tab>
          Edit Part
        </v-tab>
        <v-tab>
          Manage Options
        </v-tab>

        <v-tabs-items v-model="tab">
          <v-tab-item>
            <v-card>
              <v-form ref="editPart" lazy-validaiton>
                <v-container>
                  <v-row>
                    <v-col cols="12">
                      <v-text-field
                        v-model="friendlyName"
                        :rules="nameRules"
                        prepend-icon="mdi-pencil"
                        label="Part Name"
                      ></v-text-field>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="12">
                      <AssetSelect
                        v-model="defaultPmid"
                        :rules="selectRules"
                        label="Choose Default"
                        type="partMeta"
                      />
                    </v-col>
                  </v-row>
                </v-container>
                <v-divider></v-divider>
                <v-card-actions>
                  <v-btn @click="dialog = false" text color="error">
                    Close
                  </v-btn>
                  <v-spacer></v-spacer>
                  <v-btn @click="editPart" text color="success">Save</v-btn>
                </v-card-actions>
              </v-form>

              <v-overlay :value="loading" absolute>
                <v-progress-circular
                  indeterminate
                  size="64"
                ></v-progress-circular>
              </v-overlay>
            </v-card>
          </v-tab-item>
          <v-tab-item>
            <v-card>
              <v-list dense>
                <MetaItem
                  v-for="meta in partMeta"
                  :key="`editMeta-${meta.pmid}`"
                  :meta="meta"
                  :htmlId="part.htmlId"
                />
                <v-list-item>
                  <NewMeta
                    :key="newMetaKey"
                    @reset="newMetaKey += 1"
                    :part="part"
                    style="margin: auto;"
                  />
                </v-list-item>
              </v-list>
              <v-divider></v-divider>
              <v-card-actions>
                <v-btn @click="dialog = false" text color="error">Close</v-btn>
              </v-card-actions>
            </v-card>
          </v-tab-item>
        </v-tabs-items>
      </v-tabs>
    </v-dialog>
  </div>
</template>

<script>
import AssetSelect from '@/components/utils/AssetSelect.vue'
import MetaItem from '@/components/partMeta/MetaItem.vue'
import NewMeta from '@/components/partMeta/dialogs/NewMeta.vue'

export default {
  name: 'EditPart',
  components: {
    AssetSelect,
    MetaItem,
    NewMeta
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
      loading: false,
      dialog: false,
      newMetaKey: 0,
      friendlyName: this.part.friendlyName,
      defaultPmid: this.part.defaultPmid,
      nameRules: [(v) => !!v || 'Part name is required'],
      selectRules: [(v) => !!v || 'Default is required']
    }
  },
  computed: {
    partMeta() {
      return this.$store.state.partMeta.all
    }
  },
  methods: {
    async loadMeta() {
      await this.$store.dispatch('partMeta/get_part_meta', this.part.pid)
      this.dialog = true
    },
    async editPart() {
      if (this.$refs.editPart.validate()) {
        try {
          this.loading = true
          await this.$store.dispatch('parts/edit_part', {
            pid: this.part.pid,
            friendlyName: this.friendlyName,
            strictName: this.friendlyName
              .toLowerCase()
              .split(' ')
              .join('_'),
            defaultPmid: this.defaultPmid
          })
          this.loading = false
          this.$store.commit('snackbar/SHOW', {
            message: 'Part Edited',
            color: 'success'
          })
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

<style></style>
