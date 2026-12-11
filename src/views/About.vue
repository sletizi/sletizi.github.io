<template>
  <div>
    <personal-info class="mb-4" />
    <experiences-time-line />
    <tech-skills />
    <certifications />
    <professional-interests-about />
    <my-life />
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import Certifications from '@/components/Certifications.vue'
import ExperiencesTimeLine from '@/components/ExperiencesTimeLine.vue'
import MyLife from '@/components/MyLife.vue'
import PersonalInfo from '@/components/PersonalInfo.vue'
import ProfessionalInterestsAbout from '@/components/ProfessionalInterestsAbout.vue'
import TechSkills from '@/components/TechSkills.vue'
import { usePageHead } from '@/composables/usePageHead'

const { t } = useI18n()

usePageHead(() => ({
  title: t('meta.about.title'),
  description: t('meta.about.description'),
  path: '/about',
}))
</script>
