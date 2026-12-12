<script setup lang="ts">
useHead({ title: 'About' })
const base = useRuntimeConfig().app.baseURL

const sections = [
  {
    title: 'Who are we?',
    image: 'about_1.jpg',
    body: 'Uptown ID is a place for the ultimate customization of Nike Air Force 1s, a project that began in the spring of 2019 between three high school students. Uptown ID is founded on the belief that shoes are the most expressive things we wear, and everyone should have the opportunity to talk with their feet. Our goal is to provide an experience that satisfies the needs of each unique creator, and to bring their idea to life with a quality custom product.'
  },
  {
    title: 'How are they made?',
    image: 'about_2.jpg',
    body: 'We pride ourselves in the quality of our products. All orders start with an all white pair of Air Force 1s, purchased directly from Nike. Next, one of our in-house artists customizes them to match the customer’s design using industry standard leather paints, an airbrush, and a range of other materials. Finally, they are given a protective coating and a quality check before being sent out.'
  },
  {
    title: 'Why Air Force 1s?',
    image: 'about_3.jpg',
    body: 'We selected the Air Force 1 to pay homage to the massive cultural influence this shoe has had since its creation in 1982. With makers reworking the shoe over the past few decades, we looked to provide a place to serve as the hub for AF1 creation for the decades to come. Uptown ID pays homage to the grand legacy of a shoe that has been the focal point of urban footwear across the globe, and to the artists who have been bringing this classic look to life through their work. We look to provide an interface for the creative expression of artists around the world, and we could not do it without this timeless sneaker as our canvas.'
  }
]
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6">
    <h1 class="mb-12 text-5xl">About</h1>
    <section
      v-for="(s, i) in sections"
      :key="s.title"
      class="mb-16 grid items-center gap-8 md:grid-cols-2"
    >
      <img
        :src="`${base}${s.image}`"
        alt=""
        loading="lazy"
        class="aspect-[4/3] w-full rounded-3xl object-cover"
        :class="i % 2 ? 'md:order-2' : ''"
      >
      <div>
        <h2 class="mb-3 text-3xl">{{ s.title }}</h2>
        <p class="leading-relaxed text-muted">{{ s.body }}</p>
      </div>
    </section>
  </div>
</template>
