export function getClothingAdvice(temp: number, weatherCode: number): { text: string; icon: string } {
  const isRaining = (weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82);

  if (temp <= 0) {
    return { text: "极寒！请穿厚羽绒服、戴围巾帽子，注意防寒保暖。", icon: "🧥" };
  } else if (temp <= 10) {
    return { text: "天气寒冷，建议穿棉服、呢大衣，内搭保暖衣物。", icon: "🧥" };
  } else if (temp <= 18) {
    return { text: "体感偏凉，建议穿夹克、风衣或薄毛衣。", icon: "🧶" };
  } else if (temp <= 26) {
    return { text: isRaining ? "舒适但有雨，建议长袖衬衫并带好雨伞。" : "天气舒适，建议穿长袖衬衫、薄外套。", icon: isRaining ? "☔" : "👕" };
  } else {
    return { text: "天气炎热，建议穿短袖、短裤，注意防晒补水。", icon: "🕶️" };
  }
}