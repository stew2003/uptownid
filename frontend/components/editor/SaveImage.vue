<template>
  <div
    :style="
      `position: absolute; width: 100%; left: 50%; top: ${top}%; transform: translateY(${200 *
        scale}px) translate(-50%, -50%); text-align: center;`
    "
  >
    <h1 @click="save" :style="`font-size: ${50 * scale}px;`" class="save">
      Save Design
    </h1>
    <a id="download" style="display: none;"></a>
  </div>
</template>

<script>
export default {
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
      shoeWidth: 2000
    }
  },
  methods: {
    loadImage(url) {
      return new Promise((resolve) => {
        const image = new Image()
        image.onload = () => {
          resolve(image)
        }
        image.src =
          url.slice(0, 5) === '/app/'
            ? `${this.$axios.defaults.baseURL}/${url.replace('/app/', '')}`
            : url
      })
    },
    async save() {
      const canvas = document.createElement('canvas')
      canvas.id = 'UptownIDesign'

      // load in the background image
      const background = await this.loadImage(
        require('~/assets/background.png')
      )

      // set the canavs dimensions to be the same as those of the background image
      canvas.width = background.width
      canvas.height = background.height
      if (canvas.getContext) {
        // get the canvas context
        const ctx = canvas.getContext('2d')

        // draw the background
        ctx.drawImage(background, 0, 0)
        const scale = this.shoeWidth / process.env.DEFAULT_SHOE_WIDTH
        // eslint-disable-next-line no-console
        for (const meta of this.$store.state.partMeta.all) {
          const metaImg = await this.loadImage(meta.imgPath)
          console.log('Loaded')
          ctx.drawImage(
            metaImg,
            canvas.width / 2 - 1400 / 2 + meta.imgX * scale,
            canvas.height / 2 - 1000 / 2 + meta.imgY * scale,
            meta.imgWidth * scale,
            metaImg.height * (meta.imgWidth / metaImg.width) * scale
          )
        }

        // eslint-disable-next-line no-console
        console.log(ctx)
      }

      const link = document.getElementById('download')
      link.setAttribute('download', 'UptownIDLab.png')
      link.setAttribute(
        'href',
        canvas.toDataURL('image/png').replace('image/png', 'image/octet-stream')
      )
      link.click()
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
  color: #4b4848 !important;
  cursor: pointer;
}
</style>
