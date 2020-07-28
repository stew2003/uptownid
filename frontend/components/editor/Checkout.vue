<template>
  <div
    @click="$router.push('/cart')"
    :style="
      `position: absolute; left: 50%; top: ${top}%; transform: translateY(${470 *
        scale}px) translate(-50%, -50%); text-align: center; display: flex; align-items: center;`
    "
    class="checkout"
  >
    <h1 :style="`font-size: ${60 * scale}px;`">
      $
    </h1>
    <h1 :style="`font-size: ${50 * scale}px; margin-left: 3px;`">
      checkout
    </h1>
  </div>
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
