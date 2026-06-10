const { createApp, ref, computed, nextTick } = Vue;

createApp({
  setup() {
    // --- 原始資料 ---
    // 香氣結構數據
    const scentNotes = ref([
      {
        id: 'top',
        label: '前調 / Top Note',
        description: '香氣的第一印象，通常清爽且具揮發性，持續約 15-30 分鐘。', // 預設比例，會被測驗結果覆蓋
        ratio: 30, // 建議比例 %
        color: 'bg-[#E8F3D6]',
        icon: '🍃',
        intensity: 80,
        oils: [
          { name: '甜橙', property: '清亮、愉悅' },
          { name: '佛手柑', property: '優雅、平衡' },
          { name: '薄荷', property: '甦醒、冷靜' }
        ]
      },
      {
        id: 'middle',
        label: '中調 / Middle Note',
        description: '香水的靈魂與核心，在第一印象後緩慢散發，持續約 2-4 小時。', // 預設比例，會被測驗結果覆蓋
        ratio: 50,
        color: 'bg-[#F9E2AF]',
        icon: '🌸',
        intensity: 60,
        oils: [
          { name: '真薰衣草', property: '放鬆、安穩' },
          { name: '大馬士革玫瑰', property: '溫柔、撫慰' },
          { name: '天竺葵', property: '和諧、花香' }
        ]
      },
      {
        id: 'base',
        label: '後調 / Base Note',
        description: '香氣的基底，賦予層次感與持香力，能停留數小時至數天。', // 預設比例，會被測驗結果覆蓋
        ratio: 20,
        color: 'bg-[#E2C4B1]',
        icon: '🪵',
        intensity: 40,
        oils: [
          { name: '檀香', property: '靜謐、沈穩' },
          { name: '廣藿香', property: '泥土、深邃' },
          { name: '大西洋雪松', property: '堅定、純淨' }
        ]
      }
    ]);

    const expandedId = ref(null);
    const isNotesListVisible = ref(false); // 控制是否顯示前中後調清單
    const isSimulatorVisible = ref(false); // 控制是否顯示模擬器清單
    const isQuizExpanded = ref(false); // 控制心理測驗區塊是否展開

    // --- 心理測驗 / 情境導引邏輯 ---
    const quizQuestions = ref([
      {
        id: 1,
        question: '週六早晨，你希望身處哪裡？',
        answers: [
          { text: 'A. 陽光灑落的柑橘園', type: 'fresh' },
          { text: 'B. 靜謐的京都寺廟', type: 'woody' },
          { text: 'C. 充滿花香的秘密花園', type: 'floral' }
        ]
      },
      {
        id: 2,
        question: '哪種氣味最能讓你感到放鬆？',
        answers: [
          { text: 'A. 清新的檸檬草香', type: 'fresh' },
          { text: 'B. 溫暖的檀木香', type: 'woody' },
          { text: 'C. 甜美的玫瑰花香', type: 'floral' }
        ]
      },
      {
        id: 3,
        question: '你對香水的偏好是？',
        answers: [
          { text: 'A. 輕盈、活潑、有精神', type: 'fresh' },
          { text: 'B. 沉穩、內斂、有深度', type: 'woody' },
          { text: 'C. 優雅、浪漫、有層次', type: 'floral' }
        ]
      }
    ]);

    const scentProfiles = {
      fresh: {
        name: '活力果香風',
        description: '清新、明亮，充滿朝氣與活力，適合日常或提振精神。',
        ratios: { top: 50, middle: 30, base: 20 }
      },
      woody: {
        name: '沉穩木質風',
        description: '深邃、溫暖，帶來安定與平靜，適合冥想或營造舒適氛圍。',
        ratios: { top: 20, middle: 30, base: 50 }
      },
      floral: {
        name: '優雅花香風',
        description: '浪漫、柔美，散發迷人魅力，適合約會或特殊場合。',
        ratios: { top: 30, middle: 50, base: 20 }
      },
      default: { // 預設或無明確結果時
        name: '平衡經典風',
        description: '經典平衡的香氣結構，適合初學者探索。',
        ratios: { top: 30, middle: 50, base: 20 }
      }
    };

    const currentQuestionIndex = ref(0);
    const quizScores = ref({ fresh: 0, woody: 0, floral: 0 });
    const quizFinished = ref(false);
    const userScentProfile = ref(null); // 儲存最終的香氣檔案

    const selectAnswer = (type) => {
      quizScores.value[type]++;
      if (currentQuestionIndex.value < quizQuestions.value.length - 1) {
        currentQuestionIndex.value++;
      } else {
        finishQuiz();
      }
    };

    const restartQuiz = () => {
      currentQuestionIndex.value = 0; quizScores.value = { fresh: 0, woody: 0, floral: 0 }; quizFinished.value = false; userScentProfile.value = null; applyScentProfile(scentProfiles.default.ratios); // 重設為預設比例
    };

    // --- 調配模擬器邏輯 ---
    const totalVolume = ref(10); // 預設 10ml
    const concentration = ref(3); // 預設 3% 濃度

    // 警示功能：判斷濃度是否過高
    const isHighConcentration = computed(() => {
      return concentration.value > 20;
    });

    // 計算總滴數 (假設 1ml = 20 滴)
    const totalDrops = computed(() => {
      return Math.round(totalVolume.value * (concentration.value / 100) * 20);
    });

    // 分配各調性滴數
    // 透過 computed 確保數據聯動
    const noteCalculations = computed(() => {
      return scentNotes.value.map(note => ({
        ...note,
        calculatedDrops: Math.round(totalDrops.value * (note.ratio / 100))
      }));
    });
    
    const finishQuiz = () => {
      quizFinished.value = true;
      let maxScore = 0;
      let winningProfileType = 'fresh';
      for (const type in quizScores.value) {
        if (quizScores.value[type] > maxScore) {
          maxScore = quizScores.value[type];
          winningProfileType = type;
        }
      }
      userScentProfile.value = scentProfiles[winningProfileType];
      applyScentProfile(userScentProfile.value.ratios);
    };

    const applyScentProfile = (ratios) => {
      scentNotes.value.forEach(note => {
        note.ratio = ratios[note.id]; // 根據 note.id (top, middle, base) 更新比例
      });
    };

    // --- 熟成計時器邏輯 ---
    const maturationWeek = ref(1);
    const isMaturing = ref(false);
    const maturationSteps = [
      "第 1 週：酒精味仍重，香氣分子尚未結合。",
      "第 2 週：初步融合，前調開始展現特色。",
      "第 3 週：層次逐漸分明，中後調開始平穩。",
      "第 4 週：香氣融合，完美熟成！"
    ];

    const currentMaturationText = computed(() => maturationSteps[maturationWeek.value - 1]);

    const accelerateMaturation = () => {
      if (isMaturing.value) return;
      isMaturing.value = true;
      maturationWeek.value = 1;
      
      const interval = setInterval(() => {
        if (maturationWeek.value < 4) {
          maturationWeek.value++;
        } else {
          clearInterval(interval);
          isMaturing.value = false;
        }
      }, 1000); // 每週跳動間隔 1 秒
    };

    // 配方生成功能
    const showResultSection = ref(false);

    const generateFormula = async () => {
      showResultSection.value = true;
      maturationWeek.value = 1; // 重置熟成週數
      isMaturing.value = false;
      await nextTick(); // 等待 DOM 更新完成
      const resultSection = document.getElementById('formula-result-section');
      if (resultSection) {
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    
    const startBlending = async () => {
      isQuizExpanded.value = false; // 收起測驗區塊
      await nextTick();
      const simulatorSection = document.getElementById('simulator-section');
      if (simulatorSection) {
        simulatorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    const toggleSimulator = () => {
      isSimulatorVisible.value = !isSimulatorVisible.value;
    };

    const toggleNotesList = () => {
      isNotesListVisible.value = !isNotesListVisible.value;
      if (!isNotesListVisible.value) expandedId.value = null; // 關閉總表時同時縮回細節
    };

    const toggleQuiz = () => {
      isQuizExpanded.value = !isQuizExpanded.value;
    };

    const toggleCard = (id) => {
      expandedId.value = expandedId.value === id ? null : id;
    };

    return {
      scentNotes,
      expandedId,
      isNotesListVisible,
      isSimulatorVisible,
      isQuizExpanded, // 心理測驗展開狀態
      toggleCard,
      toggleNotesList,
      toggleSimulator,
      toggleQuiz,
      // 心理測驗
      quizQuestions,
      currentQuestionIndex,
      quizFinished,
      userScentProfile,
      selectAnswer,
      restartQuiz,
      startBlending,
      // 模擬器
      totalVolume,
      concentration,
      isHighConcentration, // 暴露給模板使用
      totalDrops,
      noteCalculations,
      // 熟成計時器
      maturationWeek,
      isMaturing,
      currentMaturationText,
      accelerateMaturation,
      showResultSection, // 暴露給模板使用
      generateFormula // 暴露給模板使用
    };
  }
}).mount('#app');