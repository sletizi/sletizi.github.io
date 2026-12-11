<template>
  <v-footer id="contact_me" theme="dark" class="pa-0 d-block" tag="footer">
    <div class="footer-top d-flex flex-wrap align-center px-4 py-3">
      <strong class="text-subtitle-1">{{ t('footer.social') }}</strong>

      <v-spacer />

      <v-btn
        v-for="account in socialAccounts"
        :key="account.name"
        :href="account.url"
        target="_blank"
        rel="noopener noreferrer"
        :icon="account.icon"
        :aria-label="t('footer.profileOn', { name: account.name })"
        variant="text"
        class="mx-2"
      />
    </div>

    <div class="py-2 text-center text-body-2">
      {{ year }} — <strong>{{ t('footer.madeBy') }}</strong>
    </div>

    <div class="px-4 pb-3 text-center text-caption text-medium-emphasis">
      {{ t('footer.privacy') }}
      <a
        class="privacy-link"
        href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
        target="_blank"
        rel="noopener noreferrer"
      >{{ t('footer.privacyLink') }}</a>
    </div>
  </v-footer>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { mdiGithub, mdiInstagram, mdiLinkedin } from '@mdi/js'

const { t } = useI18n()

const year = new Date().getFullYear()

const socialAccounts = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/simone-letizi-056293168/', icon: mdiLinkedin },
  { name: 'Instagram', url: 'https://www.instagram.com/moneletizi/', icon: mdiInstagram },
  { name: 'GitHub', url: 'https://github.com/sletizi', icon: mdiGithub },
]
</script>

<style scoped>
.footer-top {
  background-color: #212121;
}

.privacy-link {
  color: inherit;
}
</style>
