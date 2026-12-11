<template>
  <!-- immagine decorativa fra due sezioni -->
  <v-parallax
    src="../assets/coding_station.webp"
    alt=""
    class="parallax"
  />
</template>

<style scoped>
.parallax {
  height: 500px;
}

@media (max-width: 960px) {
  .parallax {
    height: 700px;
  }
}
</style>
