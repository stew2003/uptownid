<template>
  <v-container fluid>
    <v-row justify="center">
      <div class="question">Who Are We?</div>
    </v-row>
    <v-row justify="center" class="pt-3 pb-7">
      <v-col cols="10" md="8">
        <div class="answer">
          Uptown ID is a place for the ultimate customization of Nike Air Force
          1s, a project that began in the spring of 2019 between three high
          school students. Uptown ID is founded on the belief that shoes are the
          most expressive things we wear, and everyone should have the
          opportunity to talk with their feet. Our goal is to provide an
          experience that satisfies the needs of each unique creator, and to
          bring their idea to life with a quality custom product.
        </div>
      </v-col>
    </v-row>
    <v-row>
      <v-img :src="require('~/assets/about_1.jpg')" />
    </v-row>
    <v-row justify="center" class="pt-7">
      <div class="question">How Are They Made?</div>
    </v-row>
    <v-row justify="center" class="pt-3 pb-7">
      <v-col cols="10" md="8">
        <div class="answer">
          We pride ourselves in the quality of our products. All orders start
          with an all white pair of Air Force 1s, purchased directly from Nike.
          Next, one of our in-house artists customizes them to match the
          customer’s design using industry standard leather paints, an airbrush,
          and a range of other materials. Finally, they are given a protective
          coating and a quality check before being sent out.
        </div>
      </v-col>
    </v-row>
    <v-row>
      <v-img :src="require('~/assets/about_2.jpg')" />
    </v-row>
    <v-row justify="center" class="pt-7">
      <div class="question">Why Air Force 1s?</div>
    </v-row>
    <v-row justify="center" class="pt-3 pb-7">
      <v-col cols="10" md="8">
        <div class="answer">
          We selected the Air Force 1 to pay homage to the massive cultural
          influence this shoe has had since its creation in 1982. With makers
          reworking the shoe over the past few decades, we looked to provide a
          place to serve as the hub for AF1 creation for the decades to come.
          Uptown ID pays homage to the grand legacy of a shoe that has been the
          focal point of urban footwear across the globe, and to the artists who
          have been bringing this classic look to life through their work. We
          look to provide an interface for the creative expression of artists
          around the world, and we could not do it without this timeless sneaker
          as our canvas.
        </div>
      </v-col>
    </v-row>
    <v-row>
      <v-img :src="require('~/assets/about_3.jpg')" />
    </v-row>
  </v-container>
</template>

<script>
export default {
  layout: 'user',
  mounted() {
    document.getElementById('background').classList.add('white')
  }
}
</script>

<style scoped>
@font-face {
  font-family: 'Coolvetica Rg';
  src: url('~assets/coolvetica-rg.woff') format('opentype');
}

.question {
  font-family: 'Coolvetica Rg';
  font-weight: bold;
  color: #cac6c7;
  font-size: 30px;
}

.answer {
  font-family: Arial, Helvetica, sans-serif;
  color: #9a9697;
  font-size: 12px;
  text-align: center;
}

@media screen and (min-width: 400px) {
  .question {
    font-size: 40px;
  }

  .answer {
    font-size: 16px;
  }
}

@media screen and (min-width: 600px) {
  .question {
    font-size: 60px;
  }

  .answer {
    font-size: 18px;
  }
}

@media screen and (min-width: 950px) {
  .question {
    font-size: 70px;
  }

  .answer {
    font-size: 20px;
  }
}
</style>
