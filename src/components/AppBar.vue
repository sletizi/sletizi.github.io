<template>
  <v-app-bar flat border="b">
    <router-link
      to="/"
      class="logo-link ml-3"
      :aria-label="t('nav.homeLogo')"
      @click="spinLogo"
    >
      <!-- come nella versione originale: cerchio scuro da 60px (lo stesso
           colore dello sfondo del logo) con il logo da 50px al centro, cosi'
           il cerchio non taglia nulla -->
      <v-avatar size="60" color="#2C3335">
        <img
          src="../assets/logos/logo.webp"
          alt=""
          width="50"
          height="50"
          :class="['logo-img', { 'rotate-logo': logoRotation }]"
        >
      </v-avatar>
    </router-link>

    <v-spacer />

    <!-- DESKTOP: link veri, cosi' funzionano tasto centrale e "apri in
         nuova scheda", e i crawler li seguono -->
    <nav class="d-none d-md-flex" :aria-label="t('nav.label')">
      <v-btn
        v-for="item in navItems"
        :key="item.key"
        :to="item.to"
        :href="item.href"
        :prepend-icon="item.icon"
        variant="text"
        height="64"
        @click="item.onClick"
      >
        {{ item.title }}
      </v-btn>
    </nav>

    <!-- TOGGLE LINGUA: sempre visibile, desktop e mobile -->
    <language-switcher class="ml-4 mr-2" />

    <!-- MOBILE -->
    <v-menu location="bottom end">
      <template #activator="{ props }">
        <v-btn
          class="d-md-none"
          :icon="mdiMenu"
          :aria-label="t('nav.openMenu')"
          v-bind="props"
        />
      </template>
      <v-list nav :aria-label="t('nav.label')">
        <v-list-item
          v-for="item in navItems"
          :key="item.key"
          :to="item.to"
          :href="item.href"
          :prepend-icon="item.icon"
          :title="item.title"
          @click="item.onClick"
        />
      </v-list>
    </v-menu>
  </v-app-bar>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGoTo } from 'vuetify'
import { mdiAccount, mdiBrush, mdiEmail, mdiHome, mdiMenu } from '@mdi/js'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'

const { t } = useI18n()
const goTo = useGoTo()

const logoRotation = ref(false)

function spinLogo() {
  logoRotation.value = true
  // durata identica all'animazione CSS
  setTimeout(() => { logoRotation.value = false }, 600)
}

function scrollToContacts(event) {
  event.preventDefault()
  goTo('#contact_me')
}

// computed: le voci si ritraducono da sole quando cambia la lingua
const navItems = computed(() => [
  { key: 'home', icon: mdiHome, title: t('nav.home'), to: '/' },
  { key: 'about', icon: mdiAccount, title: t('nav.about'), to: '/about/' },
  { key: 'projects', icon: mdiBrush, title: t('nav.projects'), to: '/projects/' },
  // i contatti stanno nel footer, presente in ogni pagina
  { key: 'contacts', icon: mdiEmail, title: t('nav.contacts'), href: '#contact_me', onClick: scrollToContacts },
])
</script>

<style scoped>
.logo-link {
  display: inline-flex;
  border-radius: 50%;
}

.logo-link:focus-visible {
  outline: 2px solid #466a7a;
  outline-offset: 3px;
}

.logo-img {
  display: block;
  width: 50px;
  height: 50px;
  object-fit: contain;
}

.rotate-logo {
  animation: rotate 0.6s ease-in-out;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
