class MessageStore {
  static #instance = null;

  constructor() {
    if (MessageStore.#instance) {
      return MessageStore.#instance;
    }

    MessageStore.#instance = this;

    this.currentMessageId = null;
    this.pendingUploads = new Map();
  }

  static getInstance() {
    if (!MessageStore.#instance) {
      MessageStore.#instance = new MessageStore();
    }
    return MessageStore.#instance;
  }

  setCurrentMessageId(messageId) {
    this.currentMessageId = messageId;
  }

  getCurrentMessageId() {
    return this.currentMessageId;
  }

  addPendingUpload(messageId, fileData) {
    this.pendingUploads.set(messageId, fileData);
  }

  getPendingUpload(messageId) {
    return this.pendingUploads.get(messageId);
  }

  removePendingUpload(messageId) {
    this.pendingUploads.delete(messageId);
  }

  clearCurrentMessage() {
    this.currentMessageId = null;
  }
}

module.exports = MessageStore.getInstance();
