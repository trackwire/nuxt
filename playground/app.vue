<script setup lang="ts">
const tracker = useTracker();

function login(): void {
  tracker?.dispatch('auth.login', { method: 'email' });
}

function purchase(): void {
  tracker?.dispatch('checkout.purchase', {
    transactionId: 'order-1',
    value: 42,
    quantity: 1,
    items: [{ id: 'ticket-1', name: 'Ticket', price: 42, quantity: 1 }],
  });
}

function custom(): void {
  tracker?.dispatch('playground.click', { params: { button: 'custom' } });
}
</script>

<template>
  <main>
    <h1>@trackwire/nuxt playground</h1>
    <button @click="login">
      auth.login
    </button>
    <button @click="purchase">
      checkout.purchase
    </button>
    <button @click="custom">
      playground.click
    </button>
  </main>
</template>
