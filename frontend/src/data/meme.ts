export interface Meme {
  src: string;
  alt: string;
}

// Images live in public/static/img/meme/ as 800x800 JPGs.
// To add a meme: drop the file in that folder and add an entry below.
// Give it a short description of the joke as `alt` for screen readers.
export const memes: Meme[] = [
  { src: 'static/img/meme/meme1.jpg', alt: 'A Python programmer walks past empty urinals to tell another programmer: you should switch to Python, bro.' },
  { src: 'static/img/meme/meme2.jpg', alt: 'Programmers looking at programming memes: ah, humor based on my pain.' },
  { src: 'static/img/meme/meme3.jpg', alt: 'Error on line 42, but line 42 is just a closing bracket.' },
  { src: 'static/img/meme/meme4.jpg', alt: 'Where do you save your code? Google Drive. The driver stares in horror.' },
  { src: 'static/img/meme/meme5.jpg', alt: 'Plain i++ versus a fancy one-liner that adds a random integer between 1 and 1.' },
  { src: 'static/img/meme/meme6.jpg', alt: "Programmers, every day: why? why? why? Oh, that's why." },
  { src: 'static/img/meme/meme7.jpg', alt: 'Laughing while looking at programming memes, crying while actually coding.' },
  { src: 'static/img/meme/meme8.jpg', alt: 'An endless chain of else if, ending in a single if.' },
  { src: 'static/img/meme/meme9.jpg', alt: 'Error: this password is already used by starboy98. Try another.' },
  { src: 'static/img/meme/meme10.jpg', alt: "I'm a programmer. Which programming languages do you use? ChatGPT. A fight breaks out." },
  { src: 'static/img/meme/meme11.jpg', alt: 'Designers: you stole my idea. Programmers: I stole your code. It is not my code.' },
  { src: 'static/img/meme/meme12.jpg', alt: 'I love Visual Studio. Me too, says the person who means VS Code.' },
  { src: 'static/img/meme/meme13.jpg', alt: "Interviewer: explain deadlock and I'll hire you. Programmer: hire me and I'll explain it to you." },
];

export const MEME_FALLBACK = 'static/img/500.jpg';
