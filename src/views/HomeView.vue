<script lang="ts" setup>
import HeroSection from '@/components/HeroSection.vue'
import AppBanner from '@/components/AppBanner.vue'
import ComboBuilder from '@/components/ComboBuilder.vue'
import LocationsSection from '@/components/LocationsSection.vue'
import WhatWeOfferSection from '@/components/WhatWeOfferSection.vue'
import OurInternetSection from '@/components/OurInternetSection.vue'
import AboutSection from '@/components/AboutSection.vue'
</script>

<template>
  <main>
    <HeroSection />

    <LocationsSection />

    <WhatWeOfferSection />

    <ComboBuilder />

    <AppBanner />

    <OurInternetSection />

    <AboutSection />
  </main>
</template>
