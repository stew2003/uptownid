<template>
  <div
    :style="
      `position: absolute; left: 50%; top: ${top}%; transform: translateY(${200 *
        scale}px) translate(-50%, -50%); text-align: center;`
    "
  >
    <h1 @click="save" :style="`font-size: ${50 * scale}px;`" class="save">
      Save Design
    </h1>
  </div>
</template>

<script>
/* eslint-disable no-console */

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
      shoeWidth: 2000,
      offsetY: -250 // where the center of the background image really is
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
      try {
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

          // load in the shoe svg
          const svg = await this.loadImage(
            this.$store.state.shoes.curShoe.svgPath
          )
          const centerX = canvas.width / 2 - this.shoeWidth / 2
          const centerY =
            canvas.height / 2 -
            (svg.height * (this.shoeWidth / svg.width)) / 2 +
            this.offsetY

          const scale = this.shoeWidth / process.env.DEFAULT_SHOE_WIDTH

          for (const meta of this.$store.state.partMeta.all) {
            const metaImg = await this.loadImage(meta.imgPath)
            ctx.drawImage(
              metaImg,
              centerX + meta.imgX * scale,
              centerY + meta.imgY * scale,
              meta.imgWidth * scale,
              metaImg.height * (meta.imgWidth / metaImg.width) * scale // keep the aspect ratio the same
            )
          }
        }

        // download the canvas
        const link = document.createElement('a')
        link.download = 'UptownIDLab.png'

        canvas.toBlob(function(blob) {
          link.href = URL.createObjectURL(blob)
          link.click()
        }, 'image/png')
      } catch (err) {
        this.$nuxt.error(err)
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
  color: #4b4848 !important;
  cursor: pointer;
}
</style>
