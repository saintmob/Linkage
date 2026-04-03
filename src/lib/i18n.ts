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
    openOther: "INSERT COIN / OPEN URL ON ANOTHER DEVICE",
    reset: "Reset",
    resetConfirmTitle: "Reset World?",
    resetConfirmDesc: "This will clear all particles from the screen.",
    cancel: "Cancel",
    confirm: "Confirm"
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
    openOther: "INSERT COIN / 在其他设备打开链接以联动",
    reset: "重置画面",
    resetConfirmTitle: "重置画面？",
    resetConfirmDesc: "这将会清除屏幕上的所有发射物。",
    cancel: "取消",
    confirm: "确定"
  }
};

export const getLang = () => {
  const lang = navigator.language || "en";
  return lang.toLowerCase().startsWith("zh") ? "zh" : "en";
};
