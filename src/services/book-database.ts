/**
 * Simulated book database for demonstrating function calling.
 *
 * In a real application, these functions would query an actual database,
 * call an external API, or interact with any other data source.
 */

export interface Book {
  id: string;
  name: string;
  genre: string;
  description: string;
}

export interface BookSummary {
  id: string;
  name: string;
}

const db: Book[] = [
  {
    id: "a1",
    name: "To Kill a Mockingbird",
    genre: "historical",
    description:
      'Compassionate, dramatic, and deeply moving, "To Kill A Mockingbird" takes readers to the roots of human behavior - to innocence and experience, kindness and cruelty, love and hatred, humor and pathos. Now with over 18 million copies in print and translated into forty languages, this regional story by a young Alabama woman claims universal appeal. Harper Lee always considered her book to be a simple love story. Today it is regarded as a masterpiece of American literature.',
  },
  {
    id: "a2",
    name: "All the Light We Cannot See",
    genre: "historical",
    description:
      "In a mining town in Germany, Werner Pfennig, an orphan, grows up with his younger sister, enchanted by a crude radio they find that brings them news and stories from places they have never seen or imagined. Werner becomes an expert at building and fixing these crucial new instruments and is enlisted to use his talent to track down the resistance. Deftly interweaving the lives of Marie-Laure and Werner, Doerr illuminates the ways, against all odds, people try to be good to one another.",
  },
  {
    id: "a3",
    name: "Where the Crawdads Sing",
    genre: "historical",
    description:
      'For years, rumors of the "Marsh Girl" haunted Barkley Cove, a quiet fishing village. Kya Clark is barefoot and wild; unfit for polite society. So in late 1969, when the popular Chase Andrews is found dead, locals immediately suspect her. But Kya is not what they say. A born naturalist with just one day of school, she takes life\'s lessons from the land, learning the real ways of the world from the dishonest signals of fireflies.',
  },
  {
    id: "b1",
    name: "The Great Gatsby",
    genre: "historical",
    description:
      "Set in the Jazz Age on Long Island, the novel depicts narrator Nick Carraway's interactions with mysterious millionaire Jay Gatsby and Gatsby's obsession to reunite with his former lover, Daisy Buchanan.",
  },
  {
    id: "c1",
    name: "Gone Girl",
    genre: "mystery",
    description:
      "On a warm summer morning in North Carthage, Missouri, it is Nick and Amy Dunne's fifth wedding anniversary. Presents are being wrapped and reservations are being made when Nick's clever and beautiful wife disappears.",
  },
  {
    id: "c2",
    name: "The Girl on the Train",
    genre: "mystery",
    description:
      "Rachel takes the same commuter train every morning and night. Every day she rattles down the track, flashes past a stretch of cozy suburban homes, and stops at the signal that allows her to daily watch the same couple breakfasting on their deck.",
  },
];

/**
 * List books by genre. Returns book summaries (id + name).
 */
export async function listBooks(genre: string): Promise<BookSummary[]> {
  return db
    .filter((item) => item.genre === genre)
    .map((item) => ({ name: item.name, id: item.id }));
}

/**
 * Search books by name (substring match). Returns book summaries.
 */
export async function searchBooks(name: string): Promise<BookSummary[]> {
  return db
    .filter((item) =>
      item.name.toLowerCase().includes(name.toLowerCase())
    )
    .map((item) => ({ name: item.name, id: item.id }));
}

/**
 * Get detailed book information by ID.
 */
export async function getBook(id: string): Promise<Book | undefined> {
  return db.find((item) => item.id === id);
}
