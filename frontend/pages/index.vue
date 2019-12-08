<template>
  <div class="container">
    <div class="ring">
      <img class="icon" :src="require('~/assets/waiting/blacck.png')" />
      <img class="icon" :src="require('~/assets/waiting/white.png')" />
      <img class="icon" :src="require('~/assets/waiting/grey.png')" />
      <img class="icon" :src="require('~/assets/waiting/red.png')" />
      <img class="icon" :src="require('~/assets/waiting/orange.png')" />
      <img class="icon" :src="require('~/assets/waiting/yellow.png')" />
      <img class="icon" :src="require('~/assets/waiting/slime.png')" />
      <img class="icon" :src="require('~/assets/waiting/green.png')" />
      <img class="icon" :src="require('~/assets/waiting/mint.png')" />
      <img class="icon" :src="require('~/assets/waiting/turq.png')" />
      <img class="icon" :src="require('~/assets/waiting/babyblue.png')" />
      <img class="icon" :src="require('~/assets/waiting/blue.png')" />
      <img class="icon" :src="require('~/assets/waiting/purple.png')" />
      <img class="icon" :src="require('~/assets/waiting/pink.png')" />
      <img class="icon" :src="require('~/assets/waiting/babypink.png')" />
    </div>
    <div class="center">
      <h1>Coming Soon</h1>
      <img id="logo" :src="require('~/assets/waiting/uptownidicon.png')" />
    </div>
  </div>
</template>

<script>
export default {
  layout: 'waiting',
  mounted() {
    const setup = function(n, r, theta, offset) {
      const icons = document.getElementsByClassName('icon')
      for (let i = 0; i < icons.length; i++) {
        const x = r * Math.cos(theta[i] + offset)
        const y = r * Math.sin(theta[i] + offset)

        // translate the element
        icons[i].style.webkitTransform = icons[i].style.transform =
          'translate(-50%, -50%) translate(' + x + 'vmin, ' + y + 'vmin)'
      }
      setTimeout(function() {
        console.log('Uigg')
        setup(n, r, theta, (offset += 0.005))
      }, 10)
    }

    const generate = function(n, r) {
      console.log('Number of icons: ' + n)
      const theta = []
      const frags = 360 / n
      for (let i = 0; i <= n; i++) {
        theta.push((frags / 180) * i * Math.PI)
      }
      setup(n, r, theta, 0)
    }

    generate(document.getElementsByClassName('icon').length, 40)
  }
}
</script>

<style scoped>
.container {
  width: 100vw;
  height: 100vh;
  position: relative;
}

.icon {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 8vmin;
  height: 8vmin;
}

.center {
  text-align: center;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

h1 {
  font-family: Futura, Trebuchet MS, Arial, sans-serif;
  font-size: 6vmin;
  margin: 0;
}

#logo {
  width: 20vmin;
  height: 20vmin;
}
</style>
