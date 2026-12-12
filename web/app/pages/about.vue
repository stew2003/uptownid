<script setup lang="ts">
useHead({ title: 'Info' })
const base = useRuntimeConfig().app.baseURL

const sections = [
  {
    question: 'Who Are We?',
    image: 'about_1.jpg',
    answer: 'Uptown ID is a place for the ultimate customization of Nike Air Force 1s, a project that began in the spring of 2019 between three high school students. Uptown ID is founded on the belief that shoes are the most expressive things we wear, and everyone should have the opportunity to talk with their feet. Our goal is to provide an experience that satisfies the needs of each unique creator, and to bring their idea to life with a quality custom product.'
  },
  {
    question: 'How Are They Made?',
    image: 'about_2.jpg',
    answer: 'We pride ourselves in the quality of our products. All orders start with an all white pair of Air Force 1s, purchased directly from Nike. Next, one of our in-house artists customizes them to match the customer’s design using industry standard leather paints, an airbrush, and a range of other materials. Finally, they are given a protective coating and a quality check before being sent out.'
  },
  {
    question: 'Why Air Force 1s?',
    image: 'about_3.jpg',
    answer: 'We selected the Air Force 1 to pay homage to the massive cultural influence this shoe has had since its creation in 1982. With makers reworking the shoe over the past few decades, we looked to provide a place to serve as the hub for AF1 creation for the decades to come. Uptown ID pays homage to the grand legacy of a shoe that has been the focal point of urban footwear across the globe, and to the artists who have been bringing this classic look to life through their work. We look to provide an interface for the creative expression of artists around the world, and we could not do it without this timeless sneaker as our canvas.'
  }
]
</script>

<template>
  <div class="pt-3">
    <section v-for="s in sections" :key="s.question">
      <h2 class="question pt-7 text-center font-bold text-soft">{{ s.question }}</h2>
      <p class="answer mx-auto w-5/6 pt-6 pb-10 text-center text-answer md:w-2/3">{{ s.answer }}</p>
      <img :src="`${base}${s.image}`" alt="" loading="lazy" class="block w-full">
    </section>
  </div>
</template>

<style scoped>
.question { font-size: 30px; }
.answer { font-family: Arial, Helvetica, sans-serif; font-size: 12px; }
@media (min-width: 400px) { .question { font-size: 40px; } .answer { font-size: 16px; } }
@media (min-width: 600px) { .question { font-size: 60px; } .answer { font-size: 18px; } }
@media (min-width: 950px) { .question { font-size: 70px; } .answer { font-size: 20px; } }
</style>
