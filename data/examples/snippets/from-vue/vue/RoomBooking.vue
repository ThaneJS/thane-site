<script setup lang="ts">
import { computed, ref } from 'vue';

const rooms = [
  { id: 'garden', name: 'Garden room', price: 95 },
  { id: 'tower', name: 'Tower room', price: 140 },
];

const roomId = ref('garden');
const nights = ref(2);
const breakfast = ref(false);

const price = computed(() => {
  const room = rooms.find((one) => one.id === roomId.value)!;
  return nights.value * (room.price + (breakfast.value ? 12 : 0));
});
</script>

<template>
  <label for="room">Room</label>
  <select id="room" v-model="roomId">
    <option v-for="room in rooms" :key="room.id" :value="room.id">{{ room.name }}</option>
  </select>
  <label for="nights">Nights</label>
  <input id="nights" v-model.number="nights" type="number" min="1" />
  <p>
    <input id="breakfast" v-model="breakfast" type="checkbox" />
    <label for="breakfast">Breakfast, £12 a day</label>
  </p>
  <p v-if="nights > 3" role="status">The boat trip is free from four nights.</p>
  <p>£{{ price }} in all</p>
</template>
