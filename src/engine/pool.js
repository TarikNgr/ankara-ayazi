// Sabit boyutlu nesne havuzu. Havuz büyümez: oyun döngüsünde bellek ayırma (ve GC takılması) olmasın.
export function createPool(factory, size) {
  const items = [];
  for (let i = 0; i < size; i++) {
    const obj = factory();
    obj.active = false;
    items.push(obj);
  }
  return {
    items,
    acquire() {
      for (let i = 0; i < items.length; i++) {
        if (!items[i].active) {
          items[i].active = true;
          return items[i];
        }
      }
      return null;
    },
    release(obj) {
      obj.active = false;
    },
    releaseAll() {
      for (let i = 0; i < items.length; i++) items[i].active = false;
    },
  };
}
