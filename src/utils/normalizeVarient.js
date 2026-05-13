// src/utils/normalizeVariant.js
export const normalizeVariant = (v) => ({
    // common
    color: v.color,
    ram: v.ram,
    storage: v.storage,
    price: v.price,
    stock: v.stock,
  
    // electronics / laptop
    processorGen: v.processor,     // 🔑 important mapping
    ramType: v.ramType,
    screenSize: v.screenSize,
    weight: v.weight,
    touchScreen: v.touchScreen,
  
    // mobiles
    batteryCapacity: v.batteryCapacity,
    networkType: v.networkType,
    os: v.os,
    simType: v.simType,
  
    // fashion
    size: v.size,
    fabric: v.fabric,
    sleeveType: v.sleeveType,
    pattern: v.pattern,
    material: v.material,


    //audio
    connectivity:v.connectivity,
    batteryLife:v.batteryLife,
    noiseCancellation:v.noiseCancellation,
  
    // others
    capacity: v.capacity,
  });
  
