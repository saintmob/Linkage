export const translations = {
  en: {
    title: "Spatial Linkage",
    deviceId: "Device ID",
    calibrate: "Arrange Screens",
    devicesLinked: "Devices Linked",
    experimental: "Experimental Multi-Device Interactive Experience",
    arrangeHint: "Click arrows to move your screen's position",
    done: "Done",
    you: "YOU",
    device: "DEVICE",
    newDevice: "A new device has joined the space!",
    shootLeft: "Shoot Left",
    shootRight: "Shoot Right",
    openOther: "Open this URL on another device to link them!"
  },
  zh: {
    title: "空间联动",
    deviceId: "设备 ID",
    calibrate: "屏幕排列",
    devicesLinked: "台设备已连接",
    experimental: "多设备跨屏交互实验",
    arrangeHint: "点击箭头移动您屏幕的相对位置",
    done: "完成",
    you: "本机",
    device: "设备",
    newDevice: "新设备已加入空间！",
    shootLeft: "向左发射",
    shootRight: "向右发射",
    openOther: "在其他设备上打开此链接即可联动！"
  }
};

export const getLang = () => {
  const lang = navigator.language || "en";
  return lang.toLowerCase().startsWith("zh") ? "zh" : "en";
};
