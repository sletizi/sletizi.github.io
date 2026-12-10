<template>
  <div>
    <section id="hero">
      <home-infographic-bar />
    </section>
    <section id="about-me">
      <about-section />
    </section>
    <section id="professional_interests" class="bg-grey-lighten-3">
      <professional-interest-home />
    </section>
    <section aria-hidden="true">
      <parallax-scroll-image />
    </section>
    <section>
      <projects-home-section />
    </section>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import AboutSection from '@/components/About.vue'
import HomeInfographicBar from '@/components/HomeInfographicBar.vue'
import ParallaxScrollImage from '@/components/ParallaxScrollImage.vue'
import ProfessionalInterestHome from '@/components/ProfessionalInterestHome.vue'
import ProjectsHomeSection from '@/components/ProjectsHomeSection.vue'
import { usePageHead } from '@/composables/usePageHead'

const { t } = useI18n()

usePageHead(() => ({
  description: t('meta.siteDescription'),
  path: '/',
}))
</script>
