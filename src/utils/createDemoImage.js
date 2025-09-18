// 데모용 이미지 생성 유틸리티
export const createDemoImage = (
  width = 400,
  height = 300,
  text = "Demo",
  bgColor = "#3498db"
) => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = width;
  canvas.height = height;

  // 배경 그라디언트
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, bgColor);
  gradient.addColorStop(1, adjustBrightness(bgColor, -30));

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // 텍스트
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${Math.min(width, height) / 10}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2);

  // 데코레이션 요소들
  ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
  for (let i = 0; i < 20; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const radius = Math.random() * 10 + 5;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fill();
  }

  return canvas.toDataURL("image/png");
};

export const createVideoThumbnail = (text = "Video", duration = "2:30") => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = 400;
  canvas.height = 225; // 16:9 비율

  // 배경 그라디언트
  const gradient = ctx.createLinearGradient(0, 0, 400, 225);
  gradient.addColorStop(0, "#e74c3c");
  gradient.addColorStop(1, "#c0392b");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 400, 225);

  // 재생 버튼
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.beginPath();
  ctx.arc(200, 112, 30, 0, 2 * Math.PI);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(190, 102);
  ctx.lineTo(210, 112);
  ctx.lineTo(190, 122);
  ctx.closePath();
  ctx.fill();

  // 제목 텍스트
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "center";
  ctx.fillText(text, 200, 50);

  // 재생시간
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(320, 185, 70, 25);
  ctx.fillStyle = "#ffffff";
  ctx.font = "12px Arial";
  ctx.textAlign = "center";
  ctx.fillText(duration, 355, 200);

  return canvas.toDataURL("image/png");
};

// 색상 밝기 조절 헬퍼 함수
const adjustBrightness = (hexColor, percent) => {
  const num = parseInt(hexColor.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = ((num >> 8) & 0x00ff) + amt;
  const B = (num & 0x0000ff) + amt;
  return (
    "#" +
    (
      0x1000000 +
      (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 1 ? 0 : B) : 255)
    )
      .toString(16)
      .slice(1)
  );
};
