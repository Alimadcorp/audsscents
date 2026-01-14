export const perfumeDescriptions = {
  men: [
    "A sophisticated blend of fresh citrus and warm woody notes that exudes confidence and masculinity. Perfect for the modern gentleman who appreciates classic elegance with a contemporary twist.",
    "Bold and charismatic, this fragrance opens with invigorating bergamot and settles into rich amber and leather accords. An ideal choice for evening wear and special occasions.",
    "Clean and refreshing with marine notes complemented by subtle spices. This versatile scent transitions seamlessly from day to night, making it perfect for any occasion.",
    "A powerful composition featuring deep woods, aromatic herbs, and a hint of vanilla. This commanding fragrance leaves a lasting impression wherever you go.",
    "Fresh and dynamic with citrus top notes flowing into a heart of lavender and cedar. A timeless scent that embodies strength and sophistication in every drop.",
  ],
  women: [
    "An enchanting floral bouquet with notes of jasmine, rose, and peony, balanced by warm vanilla and soft musk. This feminine fragrance captures grace and elegance in its purest form.",
    "Delicate and romantic, featuring fresh pear and freesia with a base of white musk. Perfect for the woman who appreciates subtle beauty and refined sophistication.",
    "A vibrant and joyful composition with sparkling citrus, blooming flowers, and a touch of sweet berries. This uplifting scent radiates positivity and charm.",
    "Luxurious and captivating with rich florals, warm amber, and creamy sandalwood. An alluring fragrance that makes every moment feel special and memorable.",
    "Fresh and modern with green notes, white flowers, and a hint of cedar. This contemporary scent is perfect for the confident woman who embraces life with passion.",
  ],
  unisex: [
    "A harmonious blend of fresh bergamot, aromatic lavender, and warm cedar that appeals to all. This versatile fragrance transcends gender boundaries with its universal appeal.",
    "Clean and sophisticated featuring crisp citrus, soft florals, and subtle woody undertones. Perfect for those who appreciate understated elegance and timeless style.",
    "A unique composition of fresh herbs, soft spices, and gentle musk. This modern fragrance offers a perfect balance that suits any personality and occasion.",
    "Fresh and invigorating with notes of mint, white tea, and light woods. This refreshing scent provides a sense of clarity and calm throughout the day.",
    "Contemporary and refined featuring a blend of citrus, soft florals, and warm amber. This sophisticated fragrance is ideal for the modern individual who values quality and style.",
  ],
}

export function getRandomDescription(category: "men" | "women" | "unisex"): string {
  const descriptions = perfumeDescriptions[category]
  return descriptions[Math.floor(Math.random() * descriptions.length)]
}
