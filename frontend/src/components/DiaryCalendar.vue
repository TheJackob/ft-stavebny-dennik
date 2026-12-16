<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { monthTitle, pad, today, displayDate } from '../utils'

  const props = defineProps<{ dates: string[] }>()
  const from = defineModel<string>('from', { required: true })
  const to = defineModel<string>('to', { required: true })
  const month = ref((props.dates[0] || today()).slice(0, 7))
  const parts = computed(() => [
    Number(month.value.slice(0, 4)),
    Number(month.value.slice(5, 7)),
  ] as const)

  const offset = computed(() => {
    const [year, m] = parts.value
    return (new Date(year, m - 1, 1).getDay() + 6) % 7
  })

  const days = computed(() => {
    const [year, m] = parts.value
    const count = new Date(year, m, 0).getDate()
    return Array.from({ length: count }, (_, i) => month.value + '-' + pad(i + 1))
  })

  function move(step: number) {
    const [year, m] = parts.value
    const next = new Date(year, m - 1 + step, 1)
    month.value = next.getFullYear() + '-' + pad(next.getMonth() + 1)
  }

  const anchor = ref('')
  function select(day: string) {
    if (anchor.value && anchor.value === from.value && to.value === from.value) {
      from.value = day < anchor.value ? day : anchor.value
      to.value = day > anchor.value ? day : anchor.value
      anchor.value = ''
    } else {
      from.value = day
      to.value = day
      anchor.value = day
    }
  }
</script>

<template>
  <div>
    <div class="actions justify-space-between mb-3">
      <v-btn
        icon="mdi-chevron-left"
        size="small"
        variant="text"
        aria-label="Predchádzajúci mesiac"
        :disabled="month === '1000-01'"
        @click="move(-1)"
      />
      <strong>{{ monthTitle(month) }}</strong>
      <v-btn
        icon="mdi-chevron-right"
        size="small"
        variant="text"
        aria-label="Nasledujúci mesiac"
        :disabled="month === '9999-12'"
        @click="move(1)"
      />
    </div>

    <div class="calendar">
      <span v-for="name in ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne']" :key="name">{{ name }}</span>
      <button
        v-for="(day, index) in days"
        :key="day"
        type="button"
        :aria-label="displayDate(day) + (dates.includes(day) ? ' – záznam' : '')"
        :style="index === 0 ? { gridColumnStart: offset + 1 } : {}"
        :class="{
          marked: dates.includes(day),
          selected: day === from || day === to,
          inside: from && to && day > from && day < to,
        }"
        @click="select(day)"
      >
        {{ index + 1 }}
      </button>
    </div>
    <p class="muted mt-3"><v-icon color="primary" size="9" icon="mdi-circle" /> Deň so záznamom</p>
    <p class="muted mt-2">Kliknutím vyberiete deň, ďalším určíte rozsah.</p>
  </div>
</template>

<style scoped>
  .calendar {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
    gap: 3px;
    font-size: 14px;
  }

  .calendar span {
    font-size: 12px;
    color: #607189;
    font-weight: 600;
    padding-bottom: 8px;
  }

  .calendar button {
    border-radius: 8px;
    height: 38px;
    position: relative;
  }

  .calendar button:hover,
  .inside {
    background: #e5efff;
  }

  .marked {
    color: #1753b8;
    font-weight: 700;
  }

  .marked:after {
    content: '';
    position: absolute;
    bottom: 3px;
    left: calc(50% - 2px);
    width: 5px;
    height: 5px;
    background: currentColor;
    border-radius: 50%;
  }
  
  .calendar button.selected {
    background: #215cc9;
    color: white;
  }
</style>
