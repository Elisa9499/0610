<script setup>
import { ref } from 'vue';

// 香氣結構數據
const scentNotes = ref([
  {
    id: 'top',
    label: '前調 / Top Note',
    description: '香氣的第一印象，通常清爽且具揮發性，持續約 15-30 分鐘。',
    color: 'bg-[#E8F3D6]', // 淺草綠
    icon: '🍃',
    oils: [
      { name: '甜橙', property: '清亮、愉悅' },
      { name: '佛手柑', property: '優雅、平衡' },
      { name: '薄荷', property: '甦醒、冷靜' }
    ]
  },
  {
    id: 'middle',
    label: '中調 / Middle Note',
    description: '香水的靈魂與核心，在第一印象後緩慢散發，持續約 2-4 小時。',
    color: 'bg-[#F9E2AF]', // 柔米色
    icon: '🌸',
    oils: [
      { name: '真薰衣草', property: '放鬆、安穩' },
      { name: '大馬士革玫瑰', property: '溫柔、撫慰' },
      { name: '天竺葵', property: '和諧、花香' }
    ]
  },
  {
    id: 'base',
    label: '後調 / Base Note',
    description: '香氣的基底，賦予層次感與持香力，能停留數小時至數天。',
    color: 'bg-[#E2C4B1]', // 陶土色
    icon: '🪵',
    oils: [
      { name: '檀香', property: '靜謐、沈穩' },
      { name: '廣藿香', property: '泥土、深邃' },
      { name: '大西洋雪松', property: '堅定、純淨' }
    ]
  }
]);

const expandedId = ref(null);

const toggleCard = (id) => {
  expandedId.value = expandedId.value === id ? null : id;
};
</script>

<template>
  <div class="min-h-screen bg-[#FDFBF7] p-8 text-[#4A4A4A] font-serif">
    <!-- 標題區域 -->
    <header class="mb-12 text-center">
      <h1 class="text-3xl font-bold tracking-widest mb-2 bg-clip-text text-transparent bg-gradient-to-r from-[#4A4A4A] to-[#8B9A7A]">植感調配所</h1>
      <p class="text-sm text-gray-500 uppercase tracking-tighter italic">Interactive Scent Lab Dashboard</p>
      <div class="w-12 h-[1px] bg-slate-300 mx-auto mt-6"></div>
    </header>

    <!-- 實驗室儀表板主體 -->
    <div class="max-w-4xl mx-auto grid gap-6">
      <div 
        v-for="note in scentNotes" 
        :key="note.id"
        class="group relative overflow-hidden rounded-2xl border border-stone-200 bg-white transition-all duration-500 ease-out"
        :class="[
          expandedId === note.id ? 'shadow-2xl ring-1 ring-stone-100' : 'hover:shadow-lg hover:-translate-y-1',
        ]"
      >
        <!-- 卡片頭部：點擊觸發展開 -->
        <div 
          @click="toggleCard(note.id)"
          class="cursor-pointer p-6 flex items-center justify-between"
        >
          <div class="flex items-center gap-4">
            <div 
              class="w-12 h-12 rounded-full flex items-center justify-center text-xl transition-transform duration-500 group-hover:scale-110"
              :class="note.color"
            >
              {{ note.icon }}
            </div>
            <div>
              <h3 class="text-lg font-medium">{{ note.label }}</h3>
              <p class="text-sm text-stone-400">Essential Oil Composition</p>
            </div>
          </div>
          
          <!-- 展開指示器 -->
          <div class="transition-transform duration-300" :class="{ 'rotate-180': expandedId === note.id }">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        <!-- 展開詳細資訊內容 -->
        <div 
          class="overflow-hidden transition-all duration-500 ease-in-out"
          :style="{ maxHeight: expandedId === note.id ? '500px' : '0px', opacity: expandedId === note.id ? 1 : 0 }"
        >
          <div class="px-6 pb-8 pt-2">
            <div class="h-[1px] bg-stone-100 mb-6"></div>
            
            <div class="grid md:grid-cols-2 gap-8">
              <!-- 左側描述 -->
              <div>
                <span class="text-[10px] tracking-widest text-stone-400 uppercase font-bold">Concept</span>
                <p class="mt-2 text-stone-600 leading-relaxed italic">
                  {{ note.description }}
                </p>
              </div>

              <!-- 右側精油列表 -->
              <div class="bg-stone-50 p-4 rounded-xl border border-stone-100">
                <span class="text-[10px] tracking-widest text-stone-400 uppercase font-bold">Recommended Oils</span>
                <ul class="mt-3 space-y-3">
                  <li 
                    v-for="oil in note.oils" 
                    :key="oil.name"
                    class="flex items-center justify-between text-sm"
                  >
                    <span class="font-medium text-stone-700">{{ oil.name }}</span>
                    <span class="text-xs text-stone-400 px-2 py-1 bg-white rounded border border-stone-100">
                      {{ oil.property }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <!-- 裝飾性進度條 (模擬儀表板數據) -->
            <div class="mt-8">
              <div class="flex justify-between text-[10px] mb-1 text-stone-400 uppercase tracking-widest">
                <span>Intensity</span>
                <span>{{ expandedId === 'top' ? '80%' : expandedId === 'middle' ? '60%' : '40%' }}</span>
              </div>
              <div class="w-full h-[2px] bg-stone-100 rounded-full overflow-hidden">
                <div 
                  class="h-full bg-stone-300 transition-all duration-1000 delay-300"
                  :style="{ width: expandedId === note.id ? (expandedId === 'top' ? '80%' : expandedId === 'middle' ? '60%' : '40%') : '0%' }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 頁尾裝飾 -->
    <footer class="mt-16 text-center text-[10px] text-stone-400 tracking-[0.2em] uppercase">
      &copy; Plant Sense Lab / Aroma Formulation
    </footer>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@300;400;500&display=swap');

.font-serif {
  font-family: 'Noto Serif TC', serif;
}

/* 自定義展開動畫 */
.transition-all {
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}
</style>