export const getTypingParagraph = () => {
  const paragraphs = [
    "The quick brown fox jumps over the lazy dog. This sentence contains every letter in the English alphabet, which makes it a perfect pangram for practicing your typing speed and accuracy. It forces you to reach across the entire keyboard, improving your spatial awareness and finger dexterity.",
    "A journey of a thousand miles begins with a single step. Success is not final, failure is not fatal: it is the courage to continue that counts. Believe you can and you're halfway there. Keep your face always toward the sunshine and shadows will fall behind you.",
    "Technology is best when it brings people together. The advance of technology is based on making it fit in so that you don't really even notice it, so it's part of everyday life. We are stuck with technology when what we really want is just stuff that works seamlessly.",
    "In the quiet of the morning, before the world wakes up, there is a profound sense of peace. The soft light of dawn gently touches the dew-covered grass, and the only sound is the distant chirping of early birds. It's a time for reflection and setting intentions for the day ahead.",
    "Coding is an art form. It requires creativity, logical thinking, and attention to detail. Every line of code is a step towards building a solution to a problem. It's a continuous learning process, where every challenge is an opportunity to grow and improve your skills."
  ];

  return paragraphs[Math.floor(Math.random() * paragraphs.length)];
};
