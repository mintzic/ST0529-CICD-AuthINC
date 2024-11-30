// components/ui/toast.js
import React from 'react';

export const toast = ({ title, description, variant = "default" }) => {
  const toastEl = document.createElement('div');
  toastEl.className = `fixed bottom-4 right-4 z-50 rounded-md p-4 shadow-lg ${
    variant === "destructive" ? "bg-red-500 text-white" : "bg-white text-gray-900"
  }`;
  
  toastEl.innerHTML = `
    <h3 class="font-medium">${title}</h3>
    ${description ? `<p class="mt-1 text-sm">${description}</p>` : ''}
  `;
  
  document.body.appendChild(toastEl);
  
  setTimeout(() => {
    toastEl.remove();
  }, 3000);
};