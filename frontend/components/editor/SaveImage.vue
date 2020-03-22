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
import formData from '@/plugins/FormData'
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
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      shoeWidth: 2000,
      offsetY: -250 // where the center of the background image really is
    }
  },
  methods: {
    loadImage(url, isSpace = true) {
      return new Promise((resolve) => {
        const image = new Image()
        image.onload = () => {
          resolve(image)
        }
        image.crossOrigin = 'anonymous'
        image.src = isSpace
          ? `https://${process.env.BUCKET}.${process.env.CDN}/${url}?crossorigin`
          : url
      })
    },
    async save() {
      try {
        /// start the loading
        this.$emit('loading', true)
        const canvas = document.createElement('canvas')
        canvas.id = 'UptownIDesign'

        // load in the background image
        const background = await this.loadImage(
          require('~/assets/background.png'),
          false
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
          const svg = await this.loadImage(this.$store.state.shoes.curShoe.path)

          // use the svg to calculate the center of the shoe
          const centerX = canvas.width / 2 - this.shoeWidth / 2
          const centerY =
            canvas.height / 2 -
            (svg.height * (this.shoeWidth / svg.width)) / 2 +
            this.offsetY

          const scale = this.shoeWidth / process.env.DEFAULT_SHOE_WIDTH

          // draw the shadow
          const shadow = this.$store.state.shadows.shadow
          const shadowImg = await this.loadImage(shadow.path)
          ctx.drawImage(
            shadowImg,
            centerX + shadow.x * scale,
            centerY + shadow.y * scale,
            shadow.width * scale,
            shadowImg.height * (shadow.width / shadowImg.width) * scale // keep the aspect ratio the same)
          )

          // draw the part meta's
          for (const meta of this.$store.state.partMeta.all) {
            const metaImg = await this.loadImage(meta.path)
            ctx.drawImage(
              metaImg,
              centerX + meta.x * scale,
              centerY + meta.y * scale,
              meta.width * scale,
              metaImg.height * (meta.width / metaImg.width) * scale // keep the aspect ratio the same
            )
          }
        }

        // download the canvas
        const link = document.createElement('a')
        link.download = 'UptownIDLab.png'

        canvas.toBlob(async (blob) => {
          // convert the blob to a file
          const file = new File([blob], 'entry', { type: 'image/png' })

          // upload the file to the gallery
          await this.$axios.$post('/gallery', formData({ image: file }))

          // download the file
          link.href = URL.createObjectURL(blob)
          link.click()
          this.$emit('loading', false)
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
