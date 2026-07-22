/**
 * AuraMart AI Live Chat Assistant Component
 */

window.AuraChat = {
  initChat() {
    const btn = document.getElementById('chatWidgetBtn');
    const box = document.getElementById('chatBox');
    const sendBtn = document.getElementById('sendChatBtn');
    const input = document.getElementById('chatInput');

    if (btn && box) {
      btn.addEventListener('click', () => box.classList.toggle('active'));
    }

    if (sendBtn && input) {
      sendBtn.addEventListener('click', () => this.sendMessage());
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.sendMessage();
      });
    }
  },

  sendMessage() {
    const input = document.getElementById('chatInput');
    const messages = document.getElementById('chatMessages');
    if (!input || !messages) return;

    const text = input.value.trim();
    if (!text) return;

    // Append User message
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-msg user';
    userMsg.innerText = text;
    messages.appendChild(userMsg);
    input.value = '';

    messages.scrollTop = messages.scrollHeight;

    // Simulate AI response
    setTimeout(() => {
      const botMsg = document.createElement('div');
      botMsg.className = 'chat-msg bot';
      botMsg.innerText = this.generateBotReply(text);
      messages.appendChild(botMsg);
      messages.scrollTop = messages.scrollHeight;
    }, 600);
  },

  generateBotReply(query) {
    const q = query.toLowerCase();

    if (q.includes('coupon') || q.includes('discount') || q.includes('promo')) {
      return 'You can use promo code WELCOME10 for 10% off, or AURA20 for 20% off on orders over $150!';
    }
    if (q.includes('shipping') || q.includes('delivery')) {
      return 'Standard shipping takes 2-4 business days. Free shipping is available on all orders over $100!';
    }
    if (q.includes('headphone') || q.includes('audio')) {
      return 'Our top bestseller is the Aura Noise-Canceling Wireless Headphones ($299.99) featuring 40h battery life!';
    }
    if (q.includes('order') || q.includes('track')) {
      return 'You can view your order tracking timeline anytime inside your Account Dashboard!';
    }
    return 'Thank you for reaching out! Our Aura AI assistant is here 24/7. Is there anything specific regarding our products, discounts, or shipping policy you would like to know?';
  }
};
