<script setup lang="ts">
definePageMeta({ layout: 'home' })
useHead({ title: 'Lab' })

const route = useRoute()
const base = useRuntimeConfig().app.baseURL

const features = [
  { icon: 'cursors.png', title: 'Easy Interface' },
  { icon: 'options.png', title: 'Adjustable Options' },
  { icon: 'infinite.png', title: 'Unlimited Possibility' },
  { icon: 'phone-icon.png', title: 'Smartphone Integration' }
]

function toLab() {
  document.getElementById('lab')?.scrollIntoView({ behavior: 'smooth' })
}
// A fresh visit to a shared design link opens on the lab (later navigations: see app/router.options.ts)
onMounted(() => {
  if (route.hash === '#lab' || route.query.d) document.getElementById('lab')?.scrollIntoView()
})

// A shared link shows its design as the preview image
const origin = useRuntimeConfig().public.siteUrl || useRequestURL().origin
// (built once here in setup: designImageUrl needs the Nuxt instance, which a lazy computed wouldn't have)
const ogImage = route.query.shoe && route.query.d
  ? origin + designImageUrl(Number(route.query.shoe), String(route.query.d))
  : undefined
useSeoMeta({ ogTitle: 'UptownID Lab', ogImage })
</script>

<template>
  <div>
    <!-- landing: click anywhere to drop into the lab -->
    <section class="flex min-h-dvh items-center bg-canvas md:bg-white">
      <div class="mx-auto mt-[60px] w-full max-w-[1185px] cursor-pointer md:px-3" @click="toLab">
        <div class="relative mb-5 bg-canvas pb-5 md:shadow-[0_2px_4px_-1px_rgba(0,0,0,.2),0_4px_5px_0_rgba(0,0,0,.14),0_1px_10px_0_rgba(0,0,0,.12)]">
          <img :src="`${base}uptownsig.png`" alt="UptownID" class="absolute top-0 left-1/2 z-10 w-[10%] -translate-x-1/2">
          <video
            :src="`${base}uptownlanding.mp4`"
            autoplay
            loop
            muted
            playsinline
            class="block h-full w-full"
            aria-label="A custom Air Force 1 being designed"
          />
        </div>
        <ul class="mb-[60px] hidden grid-cols-2 gap-6 md:grid lg:grid-cols-4">
          <li
            v-for="f in features"
            :key="f.title"
            class="rounded bg-white pt-3 pb-4 text-center shadow-[0_2px_4px_-1px_rgba(0,0,0,.2),0_4px_5px_0_rgba(0,0,0,.14),0_1px_10px_0_rgba(0,0,0,.12)]"
          >
            <img :src="`${base}${f.icon}`" alt="" class="mx-auto h-20 object-contain">
            <p class="text-sm font-bold sm:text-base">{{ f.title }}</p>
          </li>
        </ul>
      </div>
    </section>

    <LabSection />
  </div>
</template>
