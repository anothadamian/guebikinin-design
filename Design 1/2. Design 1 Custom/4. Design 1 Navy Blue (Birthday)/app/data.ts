export const gift = {
  recipient: 'Naya',
  sender: 'Ken',
  pin: '1234',
  video: '/memories/demo-slideshow.mp4',
  music: '/music/shape-of-my-heart.mp3',
  musicTitle: 'Shape of My Heart',
  wish: 'Semoga semua impianmu menemukan jalan untuk menjadi nyata, hatimu selalu dijaga, dan aku masih boleh menemani banyak ulang tahunmu setelah ini.',
  message: 'Selamat ulang tahun, Naya. Terima kasih sudah menjadi perempuan yang selalu berhasil membuat hari-hariku terasa lebih hangat. Aku mungkin tidak selalu pandai merangkai kata, tapi aku ingin kamu tahu kalau hadirnya kamu adalah salah satu hal terbaik dalam hidupku. Semoga di umur yang baru ini kamu selalu dikelilingi kebahagiaan, dimudahkan dalam setiap langkah, dan tidak pernah lupa betapa berharganya dirimu untukku.',
  photos: [
    { src: '/memories/ken-naya-couple.jpg', label: 'Kalau ada kamu, tempat mana pun terasa seperti rumah.' },
    { src: '/memories/new.jpeg', label: 'Cantikmu selalu berhasil membuatku berhenti sebentar.' },
    { src: '/memories/new2.jpeg', label: 'Tatapan yang diam-diam selalu aku rindukan.' },
    { src: '/memories/naya-smile-two.jpeg', label: 'Senyum ini yang ingin terus aku jaga.' },
  ],
} as const;

export const flowers = ['🌼', '🌷', '🌸', '💐', '🌻', '🪻'];
export const picnicItems = [
  { label: 'Jus', icon: '🧃', category: 'Minuman' },
  { label: 'Sandwich', icon: '🥪', category: 'Makanan' },
  { label: 'Berry', icon: '🍓', category: 'Buah' },
  { label: 'Bunga', icon: '🌼', category: 'Dekorasi' },
] as const;

export const picnicCategories = ['Minuman', 'Makanan', 'Buah', 'Dekorasi'] as const;
