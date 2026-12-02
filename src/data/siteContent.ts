/**
 * Aevyra Films — Central Content Configuration
 *
 * Edit this single file to update studio copy, add new films or stories,
 * attach official poster artwork, configure YouTube/Facebook video URLs,
 * or publish contact and social links.
 *
 * HOW TO ADD A NEW FILM:
 * Append one object to `siteContent.films` with:
 *   title, slug, genre, genreSlugs, mood, shortSynopsis, synopsis,
 *   status ("Coming Soon" | "Now Streaming" | "In Development"),
 *   poster: { src, alt, isPlaceholder, caption },
 *   videoUrl (YouTube or Facebook watch URL, or "" if unreleased).
 *
 * HOW TO PUBLISH A VIDEO:
 * Set `videoUrl` on a film (e.g. "https://www.youtube.com/watch?v=...")
 * and update `status` to "Now Streaming". Both the Film Detail page and
 * the Watch page will automatically display the embedded video player.
 */

export type FilmStatus = 'Coming Soon' | 'Now Streaming' | 'In Development';

export type GenreSlug =
  | 'romance'
  | 'emotional-drama'
  | 'mystery'
  | 'thriller'
  | 'horror';

export interface GenreItem {
  slug: GenreSlug;
  name: string;
  description: string;
}

export interface PosterAsset {
  /** Path to image in /src/assets/images/ or /assets/... (or "" for typographic fallback) */
  src: string;
  alt: string;
  /** Keep true for temporary placeholder/concept art; set false once official artwork is uploaded */
  isPlaceholder: boolean;
  caption: string;
}

export interface FilmRecord {
  title: string;
  slug: string;
  genre: string;
  genreSlugs: GenreSlug[];
  mood: string;
  shortSynopsis: string;
  synopsis: string;
  status: FilmStatus;
  poster: PosterAsset;
  /** Leave empty until a real YouTube or Facebook video URL is ready */
  videoUrl: string;
  featured?: boolean;
}

export type StoryCategory = 'Story Notes' | 'Studio Note' | 'Announcements';

export interface StoryEntry {
  slug: string;
  title: string;
  category: StoryCategory;
  excerpt: string;
  body: string[];
  relatedFilmSlug?: string;
  image?: {
    src: string;
    alt: string;
    caption: string;
  };
}

export interface NavItem {
  label: string;
  path: string;
}

export interface SocialLink {
  platform: string;
  label: string;
  /** Leave empty to keep this link hidden until a real profile URL exists */
  url: string;
}

export interface SiteContent {
  brand: {
    name: string;
    wordmark: string;
    tagline: string;
    shortDescription: string;
    heroLead: string;
    heroImage: {
      src: string;
      alt: string;
    };
  };
  navigation: NavItem[];
  headerCta: {
    label: string;
    path: string;
  };
  genres: GenreItem[];
  films: FilmRecord[];
  stories: StoryEntry[];
  about: {
    statement: string;
    extendedNote: string;
    sensibilities: Array<{
      title: string;
      description: string;
    }>;
  };
  contact: {
    headline: string;
    intro: string;
    /** Official studio email address */
    email: string;
    emailSubject: string;
    emailBody: string;
    /** Official studio WhatsApp details */
    whatsappDisplay: string;
    whatsappDigits: string;
    whatsappMessage: string;
    pendingNotice: string;
    enquiryTopics: Array<{
      title: string;
      description: string;
    }>;
  };
  aiConcierge: {
    name: string;
    subtitle: string;
    welcomeMessage: string;
    starterQuestions: string[];
    sessionMessageLimit: number;
  };
  marqueeItems: string[];
  socialLinks: SocialLink[];
  footer: {
    copyrightHolder: string;
  };
}

export const siteContent: SiteContent = {
  brand: {
    name: 'Aevyra Films',
    wordmark: 'AEVYRA FILMS',
    tagline: 'Every Frame Has a Feeling.',
    shortDescription:
      'An independent film production and storytelling studio dedicated to original stories that linger long after the final frame.',
    heroLead:
      'Original independent cinema shaped by stillness, atmosphere, and the emotions that stay with us.',
    heroImage: {
      src: '/assets/images/aevyra_hero_cinema_1796225192543.jpg',
      alt: 'Raindrops glistening on a dark window at dusk with warm golden streetlamp bokeh beyond',
    },
  },

  navigation: [
    { label: 'Films', path: '/films' },
    { label: 'Watch', path: '/watch' },
    { label: 'Stories', path: '/stories' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ],

  headerCta: {
    label: 'Explore Films',
    path: '/films',
  },

  genres: [
    {
      slug: 'romance',
      name: 'Romance',
      description: 'Intimate portraits of devotion, memory, and quiet longing.',
    },
    {
      slug: 'emotional-drama',
      name: 'Emotional Drama',
      description: 'Character-driven stories resting on tenderness, grief, and reflection.',
    },
    {
      slug: 'mystery',
      name: 'Mystery',
      description: 'Slow-burn questions held inside shadow, silence, and detail.',
    },
    {
      slug: 'thriller',
      name: 'Thriller',
      description: 'Restrained tension where every glance and pause carries consequence.',
    },
    {
      slug: 'horror',
      name: 'Horror',
      description: 'Atmospheric dread built through mood, sound, and what remains unseen.',
    },
  ],

  films: [
    {
      title: 'The Unsent Letters',
      slug: 'the-unsent-letters',
      genre: 'Romantic Short Drama',
      genreSlugs: ['romance', 'emotional-drama'],
      mood: 'Melancholic, poetic, and emotional',
      shortSynopsis:
        'Arjun writes letters every night to his late wife Meera without ever sending them—until a rainy evening returns one of his own pages as a paper boat.',
      synopsis:
        "Arjun, a quiet young man, writes letters every night to Meera, his late wife, but never sends them. On a rainy evening, a paper boat made from one of his unsent letters reaches him. The words 'I never told you I loved you enough' break through his grief. He folds the letter into a boat, releases it into a puddle, and sees Meera's smiling reflection one last time.",
      status: 'Coming Soon',
      poster: {
        src: '/assets/images/unsent_letters_concept_1796225195453.jpg',
        alt: 'Concept placeholder visual of a folded paper boat floating on a rain-rippled puddle lit by a warm golden lantern',
        isPlaceholder: true,
        caption: 'Concept visual — official poster artwork coming soon',
      },
      videoUrl: '',
      featured: true,
    },
  ],

  stories: [
    {
      slug: 'notes-on-the-unsent-letters',
      title: 'Notes on The Unsent Letters',
      category: 'Story Notes',
      excerpt:
        'A quiet reflection on grief, rain, and the words we keep folded away after someone we love is gone.',
      relatedFilmSlug: 'the-unsent-letters',
      image: {
        src: '/assets/images/stories_journal_still_1796225196629.jpg',
        alt: 'Mood study showing a wooden desk by a rain-streaked window with an unsealed envelope and brass lamp',
        caption: 'Mood study — visual inspiration for the journal',
      },
      body: [
        'Some feelings are too heavy for ordinary conversation, so they find their way onto paper late at night. At the heart of The Unsent Letters is a simple, private ritual: writing to someone who can no longer reply, because silence feels harder to bear than ink.',
        'When rain gathers along a quiet evening street and a folded paper boat drifts back to Arjun carrying his own unspoken confession, the story turns on a single gesture of release. Letting go does not erase love; sometimes it lets memory smile back one final time.',
        'The Unsent Letters is envisioned as a melancholic, poetic romantic short drama—told through stillness, reflection, and small visual details rather than loud declarations.',
      ],
    },
    {
      slug: 'every-frame-has-a-feeling',
      title: 'Every Frame Has a Feeling',
      category: 'Studio Note',
      excerpt:
        'Why Aevyra Films begins every project with an emotional truth before a single scene is shaped.',
      body: [
        'Cinema stays with us not because of spectacle alone, but because a particular light, pause, or expression mirrors something we have quietly felt ourselves.',
        'Whether a story leans toward romance and emotional drama or steps into mystery, thriller, and horror, Aevyra Films is guided by one principle: every frame should carry emotional intention.',
        'We favour patience over rush, atmosphere over noise, and intimate storytelling that leaves space for the viewer to feel, reflect, and remember.',
      ],
    },
    {
      slug: 'upcoming-stories-from-aevyra-films',
      title: 'Upcoming Stories from Aevyra Films',
      category: 'Announcements',
      excerpt:
        'Our upcoming slate opens with The Unsent Letters, with further original stories across genres to be shared as they take shape.',
      relatedFilmSlug: 'the-unsent-letters',
      body: [
        'The Unsent Letters marks the first announced short film on the Aevyra Films slate and is currently listed as Coming Soon.',
        'Once the film is ready for public release, its official poster artwork and screening link will be published directly on the Film Detail and Watch pages.',
        'More original stories across romance, emotional drama, mystery, thriller, and horror will be added to this space only when they are ready to be shared.',
      ],
    },
  ],

  about: {
    statement:
      'Aevyra Films is an independent film production and storytelling brand built around original stories, memorable moments and the emotions that stay with us. From romance and drama to mystery and suspense, our aim is to create films that invite audiences to feel, reflect and remember.',
    extendedNote:
      'We approach filmmaking as quiet craft—focused on emotional clarity, visual restraint, and stories that respect the audience’s stillness and imagination.',
    sensibilities: [
      {
        title: 'Original Stories First',
        description:
          'Every project begins with a human premise worth holding onto—shaped around character, mood, and resonance.',
      },
      {
        title: 'Atmospheric Restraint',
        description:
          'We believe shadow, silence, and deliberate framing speak as clearly as dialogue.',
      },
      {
        title: 'Across Emotional Spectrums',
        description:
          'From tender romance and intimate drama to shadowed mystery, thriller, and horror, emotion remains the anchor.',
      },
    ],
  },

  contact: {
    headline: 'Collaborations & Enquiries',
    intro:
      'Aevyra Films welcomes thoughtful conversations with storytellers, collaborators, and audiences who care deeply about independent cinema.',
    email: 'getveltrixai@gmail.com',
    emailSubject: 'Enquiry for Aevyra Films',
    emailBody:
      'Hello Aevyra Films,\n\nI visited your website and would like to get in touch regarding a film enquiry or potential collaboration.\n\nBest regards,',
    whatsappDisplay: '+91 9817112409',
    whatsappDigits: '919817112409',
    whatsappMessage:
      'Hello Aevyra Films, I visited your website and would like to connect regarding an enquiry or collaboration.',
    pendingNotice:
      'Direct studio contact channels are available below for enquiries and creative collaborations.',
    enquiryTopics: [
      {
        title: 'Creative Collaborations',
        description:
          'Connecting with writers, visual artists, composers, and storytellers who share an affinity for intimate, atmospheric cinema.',
      },
      {
        title: 'Film & Screening Enquiries',
        description:
          'Questions regarding upcoming releases, showcase opportunities, or future screenings.',
      },
      {
        title: 'General Studio Correspondence',
        description:
          'Notes, introductions, and thoughtful messages related to Aevyra Films and its stories.',
      },
    ],
  },

  aiConcierge: {
    name: 'Aevyra AI',
    subtitle: 'Your guide to the world of Aevyra Films.',
    welcomeMessage:
      "Welcome to Aevyra Films. I'm Aevyra AI, your Studio Concierge. Whether you'd like to discover our films, learn about our creative vision or explore a collaboration, I'm here to help.",
    starterQuestions: [
      'Discover our films.',
      'Tell me about Aevyra Films.',
      'What genres do you explore?',
      'I want to collaborate with the studio.',
      'How can I contact Aevyra Films?',
    ],
    sessionMessageLimit: 25,
  },

  marqueeItems: [
    'AEVYRA FILMS',
    'Every Frame Has a Feeling',
    'Romance',
    'Emotional Drama',
    'Mystery',
    'Thriller',
    'Horror',
    'The Unsent Letters',
  ],

  // Add real full https:// URLs when official studio profiles are live.
  // Any item with an empty url is automatically hidden across the site.
  socialLinks: [
    { platform: 'youtube', label: 'YouTube', url: '' },
    { platform: 'instagram', label: 'Instagram', url: '' },
    { platform: 'facebook', label: 'Facebook', url: '' },
    { platform: 'x', label: 'X', url: '' },
  ],

  footer: {
    copyrightHolder: 'Aevyra Films',
  },
};
