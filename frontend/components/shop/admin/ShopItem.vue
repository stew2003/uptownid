<template>
  <v-col cols="6" sm="4" class="padding">
    <v-card tile>
      <DeleteItem
        :item="item"
        style="position: absolute; top: 0; left: 0; padding-top: 15px; padding-left: 50px;"
      />
      <ServerImage
        :src="item.path"
        :placeholder="placeholder"
        @loaded="loaded = true"
      />
      <div v-if="loaded" class="tags">
        <span>"{{ item.name }}"</span>
        <br />
        <span>${{ item.price }}</span>
      </div>
      <div v-if="loaded" class="purchase-button">
        purchase
      </div>
    </v-card>
  </v-col>
</template>

<script>
import ServerImage from '@/components/utils/ServerImage.vue'
import DeleteItem from '@/components/shop/admin/dialogs/DeleteItem.vue'

export default {
  name: 'ShopItem',
  components: {
    DeleteItem,
    ServerImage
  },
  props: {
    item: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      loaded: false,
      placeholder: `https://${process.env.BUCKET}.${process.env.CDN}/static/galleryPlaceholder.png`
    }
  }
}
</script>

<style scoped>
.padding {
  padding: 0px;
  padding-bottom: 2px;
  padding-left: 1px;
  padding-right: 1px;
}

.tags {
  position: absolute;
  bottom: 0;
  left: 0;
  padding-left: 10px;
  padding-bottom: 7px;
  font-size: 2.5vw;
  color: #cac6c7;
}

.purchase-button {
  position: absolute;
  bottom: 0;
  right: 0;
  margin-right: 10px;
  margin-bottom: 7px;
  font-size: 2vw;
  padding-left: 8px;
  padding-right: 8px;
  padding-bottom: 2px;
  background-color: #70dc4f;
  color: white;
}

@media screen and (min-width: 600px) {
  .tags {
    font-size: 2vw;
  }

  .purchase-button {
    font-size: 2vw;
  }
}

@media screen and (min-width: 800px) {
  .tags {
    font-size: 1.5vw;
  }

  .purchase-button {
    font-size: 1.5vw;
  }
}

@media screen and (min-width: 1200px) {
  .tags {
    font-size: 1vw;
  }

  .purchase-button {
    font-size: 1.5vw;
  }

  .padding {
    padding-bottom: 4px;
    padding-left: 2px;
    padding-right: 2px;
  }
}
</style>
