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
    openOther: "OPEN URL ON ANOTHER DEVICE TO LINK",
    reset: "Reset",
    resetConfirmTitle: "Reset Arrangement?",
    resetConfirmDesc: "This will restore all screens to their default connection order.",
    cancel: "Cancel",
    confirm: "Confirm",
    horizontal: "Horizontal",
    vertical: "Vertical"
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
    openOther: "在其他设备打开链接以联动",
    reset: "重排画面",
    resetConfirmTitle: "重置屏幕排列？",
    resetConfirmDesc: "这将会把所有连接的设备恢复到默认的排列顺序。",
    cancel: "取消",
    confirm: "确定",
    horizontal: "水平排列",
    vertical: "垂直排列"
  }
};

export const getLang = () => {
  const lang = navigator.language || "en";
  return lang.toLowerCase().startsWith("zh") ? "zh" : "en";
};
