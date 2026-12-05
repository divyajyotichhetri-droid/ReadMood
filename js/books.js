// ReadMood book catalog: 8 moods x 5 public-domain books = 40 books
// gid = Project Gutenberg ebook number (used by download_books.py)
const BOOKS = [
  // Romantic
  { id: "pride-and-prejudice", title: "Pride and Prejudice", author: "Jane Austen", year: "1813", mood: "romantic", gid: 1342, desc: "A story about love, misunderstandings and social expectations." },
  { id: "jane-eyre", title: "Jane Eyre", author: "Charlotte Brontë", year: "1847", mood: "romantic", gid: 1260, desc: "Love, independence and personal struggles." },
  { id: "emma", title: "Emma", author: "Jane Austen", year: "1815", mood: "romantic", gid: 158, desc: "Romance, friendship and matchmaking." },
  { id: "persuasion", title: "Persuasion", author: "Jane Austen", year: "1817", mood: "romantic", gid: 105, desc: "Second chances and lasting love." },
  { id: "wuthering-heights", title: "Wuthering Heights", author: "Emily Brontë", year: "1847", mood: "romantic", gid: 768, desc: "Passion, heartbreak and complicated relationships." },
  // Mystery
  { id: "sherlock-holmes", title: "The Adventures of Sherlock Holmes", author: "Arthur Conan Doyle", year: "1892", mood: "mystery", gid: 1661, desc: "Detective mysteries and clever investigations." },
  { id: "hound-of-the-baskervilles", title: "The Hound of the Baskervilles", author: "Arthur Conan Doyle", year: "1902", mood: "mystery", gid: 2852, desc: "A mysterious legend and a detective investigation." },
  { id: "the-moonstone", title: "The Moonstone", author: "Wilkie Collins", year: "1868", mood: "mystery", gid: 155, desc: "A stolen diamond and an investigation." },
  { id: "woman-in-white", title: "The Woman in White", author: "Wilkie Collins", year: "1859", mood: "mystery", gid: 583, desc: "Secrets, identity and mysterious events." },
  { id: "rue-morgue", title: "The Murders in the Rue Morgue", author: "Edgar Allan Poe", year: "1841", mood: "mystery", gid: 2147, desc: "A strange murder case solved through reasoning." },
  // Comfort
  { id: "little-women", title: "Little Women", author: "Louisa May Alcott", year: "1868", mood: "comfort", gid: 514, desc: "Family, sisterhood and growing up." },
  { id: "anne-of-green-gables", title: "Anne of Green Gables", author: "L. M. Montgomery", year: "1908", mood: "comfort", gid: 45, desc: "Friendship, imagination and belonging." },
  { id: "the-secret-garden", title: "The Secret Garden", author: "Frances Hodgson Burnett", year: "1911", mood: "comfort", gid: 113, desc: "Friendship, nature and personal growth." },
  { id: "heidi", title: "Heidi", author: "Johanna Spyri", year: "1881", mood: "comfort", gid: 1448, desc: "A heartwarming story of life in the mountains." },
  { id: "pollyanna", title: "Pollyanna", author: "Eleanor H. Porter", year: "1913", mood: "comfort", gid: 1450, desc: "Optimism and finding happiness in small things." },
  // Fantasy
  { id: "alice-in-wonderland", title: "Alice's Adventures in Wonderland", author: "Lewis Carroll", year: "1865", mood: "fantasy", gid: 11, desc: "A magical and unusual world." },
  { id: "wizard-of-oz", title: "The Wonderful Wizard of Oz", author: "L. Frank Baum", year: "1900", mood: "fantasy", gid: 55, desc: "A magical journey through Oz." },
  { id: "the-jungle-book", title: "The Jungle Book", author: "Rudyard Kipling", year: "1894", mood: "fantasy", gid: 236, desc: "Jungle adventures and animal characters." },
  { id: "princess-and-the-goblin", title: "The Princess and the Goblin", author: "George MacDonald", year: "1872", mood: "fantasy", gid: 34339, desc: "Princesses, goblins and magical adventures." },
  { id: "wind-in-the-willows", title: "The Wind in the Willows", author: "Kenneth Grahame", year: "1908", mood: "fantasy", gid: 289, desc: "Animal characters and charming adventures." },
  // Emotional
  { id: "a-christmas-carol", title: "A Christmas Carol", author: "Charles Dickens", year: "1843", mood: "emotional", gid: 46, desc: "Redemption, kindness and compassion." },
  { id: "les-miserables", title: "Les Misérables", author: "Victor Hugo", year: "1862", mood: "emotional", gid: 135, desc: "Love, sacrifice, suffering and hope." },
  { id: "a-little-princess", title: "A Little Princess", author: "Frances Hodgson Burnett", year: "1905", mood: "emotional", gid: 146, desc: "Courage and hope during difficult times." },
  { id: "the-railway-children", title: "The Railway Children", author: "E. Nesbit", year: "1906", mood: "emotional", gid: 1874, desc: "Family, separation and togetherness." },
  { id: "black-beauty", title: "Black Beauty", author: "Anna Sewell", year: "1877", mood: "emotional", gid: 271, desc: "Compassion, kindness and animal welfare." },
  // Motivated
  { id: "walden", title: "Walden", author: "Henry David Thoreau", year: "1854", mood: "motivated", gid: 205, desc: "Simple living and self-discovery." },
  { id: "up-from-slavery", title: "Up from Slavery", author: "Booker T. Washington", year: "1901", mood: "motivated", gid: 2376, desc: "Overcoming obstacles and pursuing education." },
  { id: "franklin-autobiography", title: "The Autobiography of Benjamin Franklin", author: "Benjamin Franklin", year: "1791", mood: "motivated", gid: 148, desc: "Personal development and lifelong learning." },
  { id: "art-of-money-getting", title: "The Art of Money Getting", author: "P. T. Barnum", year: "1880", mood: "motivated", gid: 8581, desc: "Work, ambition and financial principles." },
  { id: "practice-of-the-presence-of-god", title: "The Practice of the Presence of God", author: "Brother Lawrence", year: "1692", mood: "motivated", gid: 5657, desc: "Mindfulness, gratitude and inner peace." },
  // Fun
  { id: "three-men-in-a-boat", title: "Three Men in a Boat", author: "Jerome K. Jerome", year: "1889", mood: "fun", gid: 308, desc: "Funny adventures of three friends." },
  { id: "tom-sawyer", title: "The Adventures of Tom Sawyer", author: "Mark Twain", year: "1876", mood: "fun", gid: 74, desc: "Mischievous childhood adventures." },
  { id: "huckleberry-finn", title: "Adventures of Huckleberry Finn", author: "Mark Twain", year: "1884", mood: "fun", gid: 76, desc: "Friendship and adventures along the river." },
  { id: "around-the-world-in-80-days", title: "Around the World in Eighty Days", author: "Jules Verne", year: "1873", mood: "fun", gid: 103, desc: "An exciting journey around the world." },
  { id: "pickwick-papers", title: "The Pickwick Papers", author: "Charles Dickens", year: "1836–1837", mood: "fun", gid: 580, desc: "Humorous adventures and memorable characters." },
  // Thriller
  { id: "dracula", title: "Dracula", author: "Bram Stoker", year: "1897", mood: "thriller", gid: 345, desc: "Vampires, mystery and gothic horror." },
  { id: "frankenstein", title: "Frankenstein", author: "Mary Shelley", year: "1818", mood: "thriller", gid: 84, desc: "Science, creation and terrifying consequences." },
  { id: "jekyll-and-hyde", title: "Strange Case of Dr. Jekyll and Mr. Hyde", author: "Robert Louis Stevenson", year: "1886", mood: "thriller", gid: 43, desc: "Human nature and the battle between good and evil." },
  { id: "dorian-gray", title: "The Picture of Dorian Gray", author: "Oscar Wilde", year: "1890–1891", mood: "thriller", gid: 174, desc: "Beauty, secrets and psychological darkness." },
  { id: "phantom-of-the-opera", title: "The Phantom of the Opera", author: "Gaston Leroux", year: "1910", mood: "thriller", gid: 175, desc: "A mysterious figure hiding beneath an opera house." },
].map(b => ({ ...b, file: `books/${b.id}.txt` }));
    