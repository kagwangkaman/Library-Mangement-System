const covers = {
  "Clean Code": "/book-covers/cover-clean-code.svg",
  "Atomic Habits": "/book-covers/cover-atomic-habits.svg",
  "The Great Gatsby": "/book-covers/cover-great-gatsby.svg",
  Dune: "/book-covers/cover-dune.svg",
  "Project Hail Mary": "/book-covers/cover-project-hail-mary.svg",
  "1984": "/book-covers/cover-1984.svg",
  "A Brief History of Time": "/book-covers/cover-brief-history-time.svg",
  Sapiens: "/book-covers/cover-sapiens.svg",
  "The Pragmatic Programmer": "/book-covers/cover-pragmatic-programmer.svg",
  "Noli Me Tangere": "/book-covers/cover-noli-me-tangere.svg",
  "Rich Dad Poor Dad": "/book-covers/cover-rich-dad-poor-dad.svg",
  "The Hobbit": "/book-covers/cover-hobbit.svg",
  "Maria Makiling at ang Batis ng Bundok": "/book-covers/ph-maria-makiling.svg",
  "Bakunawa at ang Pitong Buwan": "/book-covers/ph-bakunawa.svg",
  "Mayari at ang Gabi ng mga Bituin": "/book-covers/ph-mayari.svg",
  "Mariang Sinukuan at ang Punong Namumunga": "/book-covers/ph-sinukuan.svg",
  "Bernardo Carpio at ang Lagusan ng Bato": "/book-covers/ph-bernardo-carpio.svg",
  "Ang Sarimanok at ang Nawawalang Tubig": "/book-covers/ph-sarimanok.svg",
  "Lam-ang at ang Ilog na Nagising": "/book-covers/ph-lam-ang.svg",
  "Ang Tikbalang ng Lumang Tulay": "/book-covers/ph-tikbalang.svg",
  "Alamat ng Pinya: Mga Mata ng Pag-alala": "/book-covers/ph-pinya.svg",
  "Ang Bantay ng Bundok Apo": "/book-covers/ph-bundok-apo.svg",
};

export function defaultBookCover(title) {
  return covers[title] || "";
}
