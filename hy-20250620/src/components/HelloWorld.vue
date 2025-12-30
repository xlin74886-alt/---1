<script setup>
import { ref } from 'vue'

defineProps({
  msg: String,
})

const count = ref(0)
</script>

<template>
  <h1 class="text-3xl font-bold text-gray-800 mb-6">{{ msg }}</h1>

  <div class="bg-gray-50 rounded-lg p-6 mb-6 shadow-sm">
    <button 
      type="button" 
      @click="count++" 
      class="bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-2 px-4 rounded-md transition-colors mb-4">
      count is {{ count }}
    </button>
    <p class="text-gray-600">
      Edit
      <code class="bg-gray-200 px-1 py-0.5 rounded text-sm font-mono">components/HelloWorld.vue</code> to test HMR
    </p>
  </div>

  <div class="space-y-4 text-gray-600">
    <p>
      Check out
      <a href="https://vuejs.org/guide/quick-start.html#local" target="_blank" class="text-blue-600 hover:underline">
        create-vue</a>, the official Vue + Vite starter
    </p>
    <p>
      Learn more about IDE Support for Vue in the
      <a
        href="https://vuejs.org/guide/scaling-up/tooling.html#ide-support"
        target="_blank"
        class="text-blue-600 hover:underline">
        Vue Docs Scaling up Guide</a>.
    </p>
    <p class="text-gray-400 text-sm italic">Click on the Vite and Vue logos to learn more</p>
  </div>
</template>

<style scoped>
.read-the-docs {
  color: #888;
}
</style>
