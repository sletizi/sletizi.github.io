<template>
  <div class="hero">
    <!-- immagine decorativa: il contenuto e' il nome sopra -->
    <v-img
      src="../assets/room.webp"
      alt=""
      cover
      eager
      class="hero__image"
      gradient="to bottom, rgba(0,0,0,.5), rgba(0,0,0,.38) 45%, rgba(0,0,0,.62)"
    >
      <div class="hero__content d-flex align-center justify-center text-white text-center">
        <h1 class="hero__name font-weight-bold">
          Simone Letizi
        </h1>

        <v-btn
          :icon="mdiChevronDown"
          variant="outlined"
          size="large"
          color="white"
          class="scroll-down"
          :class="{ 'at-bottom': movedToBottom }"
          :aria-label="t('hero.scrollDown')"
          @click="goTo('#about-me')"
        />
      </div>
    </v-img>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGoTo } from 'vuetify'
import { mdiChevronDown } from '@mdi/js'

const { t } = useI18n()
const goTo = useGoTo()

const movedToBottom = ref(false)

onMounted(() => {
  // dopo 2 secondi la freccia scende in fondo e inizia a rimbalzare
  setTimeout(() => {
    movedToBottom.value = true
  }, 2000)
})
</script>

<style scoped>
/* --v-layout-top e' l'altezza della barra in alto, che v-main riserva */
.hero__image {
  height: calc(100svh - var(--v-layout-top, 64px));
  min-height: 420px;
}

.hero__content {
  position: relative;
  height: 100%;
}

.hero__name {
  font-size: clamp(2.75rem, 9vw, 6rem);
  line-height: 1.1;
  letter-spacing: 2px;
  text-shadow: 0 2px 18px rgba(0, 0, 0, 0.55);
  animation: fade-up 1.1s ease-out both;
}

@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(18px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.scroll-down {
  position: absolute;
  left: 50%;
  bottom: 28%;
  transform: translateX(-50%);
  transition: bottom 1s ease;
  z-index: 10;
}

.scroll-down.at-bottom {
  bottom: 8vh;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateX(-50%) translateY(0);
  }

  40% {
    transform: translateX(-50%) translateY(-10px);
  }

  60% {
    transform: translateX(-50%) translateY(-5px);
  }
}
</style>
