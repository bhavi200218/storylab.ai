export const CONTENT_TYPES = [
  {
    id: 'music',
    label: 'Music',
    cardTitle: 'Music Release',
    subtitle: 'Singles, music videos & visualizers',
    detail: 'Tailored YouTube titles, chaptered release notes, and listener discovery tags.',
    icon: 'music',
    image: '/images/music-release.jpg',
    alt: 'Warm tungsten-lit analog recording studio with a vintage brass microphone and reel-to-reel tape deck',
    placeholder:
      'Describe your track, story, mood, or visual world… e.g. "A late-night synth-pop single about leaving your hometown after rain, filmed on 16mm under amber streetlamps."',
    defaultAudience: 'Indie & alternative music listeners',
    examples: [
      'Late-night R&B single about outgrowing an old city under neon rain',
      'Indie acoustic ballad filmed in one take inside an empty theater',
      'Warm electronic anthem with desert sunrise visuals',
    ],
  },
  {
    id: 'film',
    label: 'Film',
    cardTitle: 'Film Release',
    subtitle: 'Trailers, teasers & behind-the-scenes',
    detail: 'Prestige trailer hooks, festival-ready loglines, specs, and cinephile hashtags.',
    icon: 'clapperboard',
    image: '/images/film-release.jpg',
    alt: 'Rain-slicked coastal pier at night with warm sodium lamps, distant lighthouse fog, and a cinema camera silhouette',
    placeholder:
      'Outline your film premise, genre, lead character arc, or trailer beat… e.g. "A neo-noir mystery trailer set in a coastal fog town where a radio host hears broadcasts from tomorrow."',
    defaultAudience: 'Independent cinema lovers & festival audiences',
    examples: [
      'Neo-noir mystery trailer about a radio host receiving tomorrow’s calls',
      'Intimate coming-of-age drama teaser scored with solo piano',
      'Behind-the-scenes breakdown of lighting a candlelit period scene',
    ],
  },
  {
    id: 'short-film',
    label: 'Short Film',
    cardTitle: 'Short Film',
    subtitle: 'Festival shorts & visual essays',
    detail: 'Story-first packaging designed to earn full-runtime watches and thoughtful comments.',
    icon: 'film',
    image: '/images/short-film.jpg',
    alt: 'Vintage cassette tape deck and unlabeled amber cassette beneath a glowing brass desk lamp in a quiet archive',
    placeholder:
      'Share your short film logline, visual motif, or runtime angle… e.g. "A 9-minute sci-fi short about an archivist who discovers one unrecorded memory on a dusty cassette."',
    defaultAudience: 'Short-film enthusiasts & creative directors',
    examples: [
      '9-minute sci-fi short about a forgotten memory on an old cassette',
      'Dialogue-free visual short following two strangers on a night ferry',
      'Documentary short profiling a third-generation vinyl pressing engineer',
    ],
  },
];

export const TONES = [
  { id: 'emotional', label: 'Emotional', hint: 'Intimate & felt', icon: 'heart' },
  { id: 'cinematic', label: 'Cinematic', hint: 'Atmospheric & grand', icon: 'sparkles' },
  { id: 'viral', label: 'Viral', hint: 'Hook-led & punchy', icon: 'zap' },
  { id: 'professional', label: 'Professional', hint: 'Press-ready & clear', icon: 'briefcase' },
];

export const AUDIENCE_SUGGESTIONS = [
  'Indie & late-night listeners',
  'Global cinephiles & film fans',
  'Festival programmers & curators',
  'Gen-Z creators & Reels audience',
  'South Asian music & film community',
  'Creative directors & visual artists',
];

export const LANGUAGES = [
  {
    id: 'en',
    label: 'English',
    note: 'Global release phrasing',
    ctaLine: 'Subscribe for upcoming premieres, sessions, and director notes.',
    audiencePrefix: 'Crafted for',
    extraTags: [],
  },
  {
    id: 'hinglish',
    label: 'Hinglish',
    note: 'Conversational Hindi + English',
    ctaLine: 'Agar yeh vibe dil ko chhoo gayi ho, toh comment mein apna favorite moment zaroor batayein aur channel subscribe karein.',
    audiencePrefix: 'Banaya gaya hai',
    extraTags: ['#DesiIndie', '#HindiCinema'],
  },
  {
    id: 'hi',
    label: 'Hindi',
    note: 'Devanagari release notes',
    ctaLine: 'अगले प्रीमियर, गीतों और फिल्म कहानियों के लिए चैनल को सब्सक्राइब करें और कमेंट में अपने विचार साझा करें।',
    audiencePrefix: 'यह प्रस्तुति विशेष रूप से',
    extraTags: ['#हिंदीसिनेमा', '#नयागाना'],
  },
  {
    id: 'es',
    label: 'Spanish',
    note: 'Warm Latin/Spanish copy',
    ctaLine: 'Suscríbete para próximos estrenos, sesiones en vivo y notas de dirección.',
    audiencePrefix: 'Pensado para',
    extraTags: ['#EstrenoOficial', '#CineIndependiente'],
  },
  {
    id: 'fr',
    label: 'French',
    note: 'Editorial French copy',
    ctaLine: 'Abonnez-vous pour découvrir les prochaines sorties, sessions et notes de réalisation.',
    audiencePrefix: 'Conçu pour',
    extraTags: ['#SortieOfficielle', '#CinemaIndependant'],
  },
];

export const VISUAL_DIRECTIONS = {
  music: {
    image: '/images/music-release.jpg',
    caption: 'Plate 01 · Analog Studio Session',
    aspect: '16:9 / 2.39:1 letterbox option',
    lighting: 'Aqua & violet stage wash paired with soft key fill for crisp vocal intimacy.',
    thumbnailCue: 'One quiet subject in frame, luminous color contrast, max 3 words if overlaid.',
    palette: [
      { name: 'Midnight', hex: '#080B14' },
      { name: 'Aqua', hex: '#4FD1C5' },
      { name: 'Orchid', hex: '#C084FC' },
      { name: 'Frost', hex: '#F5F7FF' },
    ],
  },
  film: {
    image: '/images/film-release.jpg',
    caption: 'Plate 02 · Coastal Nocturne Frame',
    aspect: '2.39:1 anamorphic widescreen',
    lighting: 'Cool teal shadows balanced with deep iris haze and soft magenta rim light.',
    thumbnailCue: 'Choose the turning-point frame with atmospheric depth — avoid cluttered collages.',
    palette: [
      { name: 'Abyss', hex: '#0C101E' },
      { name: 'Cyan Mist', hex: '#7EE8E0' },
      { name: 'Iris', hex: '#6366F1' },
      { name: 'Blush', hex: '#F4A4B8' },
    ],
  },
  'short-film': {
    image: '/images/short-film.jpg',
    caption: 'Plate 03 · Archive Still Life',
    aspect: '1.85:1 theatrical or 2.39:1 festival cut',
    lighting: 'Restrained practical lamp cone surrounded by moody pastel dusk bounce.',
    thumbnailCue: 'Lead with the signature physical object (cassette, letter, key) in close-up.',
    palette: [
      { name: 'Deep Sky', hex: '#0F172A' },
      { name: 'Cream', hex: '#FCF8D6' },
      { name: 'Lavender', hex: '#C57AE8' },
      { name: 'Rose', hex: '#F2A2B4' },
    ],
  },
};

export const SAMPLE_OUTPUTS = {
  music: {
    emotional: {
      titles: [
        { text: 'I Wrote This at 3 AM About Letting Go (Official Music Video)', angle: 'Personal Hook' },
        { text: 'After the Rain Fades — A Song for Everyone Starting Over', angle: 'Emotional Pull' },
        { text: 'Midnight Goodbye | Official Visualizer & Lyric Film', angle: 'Search Ready' },
        { text: 'For the Cities We Leave Behind (Stripped Acoustic Session)', angle: 'Intimate Angle' },
      ],
      altTitles: [
        { text: 'The Hardest Song I’ve Ever Released — Official Video', angle: 'Vulnerability' },
        { text: 'Outgrowing the Place That Raised You | Official Music Video', angle: 'Relatable Hook' },
        { text: '3 AM, Rain & One Last Voicemail (Official Visualizer)', angle: 'Atmospheric' },
        { text: 'Still Yours in Every Chorus | Live Studio Film', angle: 'Session Ready' },
      ],
      description: `Some songs begin in a studio. This one began at 3 AM on the quiet ride home, trying to put words to the moment a chapter gently closes.

Shot on handheld 16mm with natural streetlight, this visual companion captures the stillness between who you were and who you’re becoming. Turn the volume up, sit with the lyrics, and tell us the city that still feels like memory in the comments.

Chapters
0:00 Intro — Static & Rain
0:34 Verse I
1:22 First Chorus
2:48 Bridge & Visual Interlude
3:36 Final Chorus & Credits`,
      hashtags: [
        '#NewMusic',
        '#OfficialMusicVideo',
        '#IndiePop',
        '#LateNightVibes',
        '#EmotionalMusic',
        '#Songwriting',
        '#16mmFilm',
        '#StorylabAI',
        '#IndieArtist',
        '#MidnightDrive',
      ],
    },
    cinematic: {
      titles: [
        { text: 'NEON HORIZON — Official Music Film (4K Anamorphic)', angle: 'Visual Prestige' },
        { text: 'Between Shadow & Signal | Official Music Video', angle: 'Atmospheric' },
        { text: 'Echoes After Midnight — Directed Visual Experience', angle: 'Auteur Angle' },
        { text: 'When the City Goes Quiet | Official Single Premiere', angle: 'Story Hook' },
      ],
      altTitles: [
        { text: 'GLASS RAIN — Official Widescreen Music Video (2.39:1)', angle: 'Cinema Framing' },
        { text: 'A Three-Minute Film Scored by Analog Synths', angle: 'Concept Lead' },
        { text: 'Last Train to Nowhere | Official 4K Premiere', angle: 'Narrative Hook' },
        { text: 'Overpass Lights & Analog Tape | Official Music Film', angle: 'Texture Focus' },
      ],
      description: `Conceived as a three-minute nocturnal film, this release blends analog synthesizer textures with widescreen tungsten cinematography. Every frame was designed around rain reflections, slow dolly movement, and the quiet tension of moving on before dawn.

Experience the premiere in 4K with headphones for the full spatial mix.

Chapters
0:00 Overture — Streetlight Pulse
0:42 Act I — Leaving the Overpass
1:38 Chorus — Neon Reflection
2:55 Act II — Open Highway
3:45 End Titles

Credits: Directed in collaboration with our visual unit · Color graded on film print emulation · Mastered for stereo & Atmos.`,
      hashtags: [
        '#MusicFilm',
        '#CinematicMusic',
        '#4KPremiere',
        '#SynthPop',
        '#Anamorphic',
        '#OfficialVideo',
        '#VisualAlbum',
        '#ColorGrading',
        '#SoundDesign',
        '#IndieCinema',
      ],
    },
    viral: {
      titles: [
        { text: 'We Shot This Music Video in 4 Hours With One Streetlight', angle: 'High CTR' },
        { text: 'The Chorus Drop Everyone Kept Replaying (Full Video)', angle: 'Momentum Hook' },
        { text: 'POV: It’s 2 AM and You Finally Hit Play on the Right Song', angle: 'POV Format' },
        { text: 'Wait for 1:42… This Bridge Changed the Whole Track', angle: 'Retention Hook' },
      ],
      altTitles: [
        { text: 'Why Everyone Saved This 15-Second Hook Before Release', angle: 'Social Proof' },
        { text: 'One Mic, One Car, Zero Sleep — Official Release Video', angle: 'Behind Story' },
        { text: 'Turn This Up Only When Driving Past Midnight (Official Video)', angle: 'Mood Trigger' },
        { text: 'I Almost Deleted This Demo… Then It Became Our Single', angle: 'Curiosity Gap' },
      ],
      description: `The demo you kept asking us to finish is officially out. From a rough voice memo recorded in a parked car to our favorite visual we’ve ever cut—every second was built for late-night drives and replay loops.

Skip to 1:42 for the bridge that nearly broke our studio monitors, and drop a timestamp of your favorite frame below.

Key Moments
0:00 The Hook
0:48 Beat Switch
1:42 That Bridge
2:50 Final Drop`,
      hashtags: [
        '#NewRelease',
        '#NightDriveMusic',
        '#ViralAudio',
        '#MusicDiscovery',
        '#IndieRelease',
        '#HeadphonesOn',
        '#MusicVideo',
        '#PlaylistReady',
        '#AltPop',
        '#OnRepeat',
      ],
    },
    professional: {
      titles: [
        { text: 'Official Music Video — Lead Single from the Upcoming EP', angle: 'Press Ready' },
        { text: 'Artist Name — "Title" (Official Video) [4K]', angle: 'Standard Release' },
        { text: 'Official Premiere: New Synth-Pop Single & Visual Direction', angle: 'Editorial' },
        { text: 'Live Studio Performance & Official Release | EP Preview', angle: 'EPK Format' },
      ],
      altTitles: [
        { text: '"Title" — Official Audio & Visual Premiere (2026 Release)', angle: 'Catalog Format' },
        { text: 'New Single Out Now: Official Video & Production Notes', angle: 'Trade Ready' },
        { text: 'Official Visualizer — Featuring Analog Synth Arrangement', angle: 'Credit Clear' },
        { text: 'Premiere Release: Original Score & Music Video', angle: 'Industry Spec' },
      ],
      description: `Official video premiere for the lead single ahead of the forthcoming EP release. Recorded with a hybrid analog-digital signal chain and filmed on location across two overnight shoots.

Available across all major streaming platforms. For licensing, sync inquiries, press kits, and high-resolution stills, please use the contact details listed in our channel profile.

Production Timeline
0:00 Opening Sequence
0:36 Verse I
1:24 Chorus
2:32 Instrumental Break
3:20 Outro & Credits`,
      hashtags: [
        '#OfficialRelease',
        '#MusicPremiere',
        '#NewSingle',
        '#IndependentArtist',
        '#MusicProduction',
        '#StudioSession',
        '#MusicIndustry',
        '#EPRelease',
        '#SyncLicensing',
        '#OfficialVideo',
      ],
    },
  },
  film: {
    emotional: {
      titles: [
        { text: 'Some Goodbyes Echo Forever | Official Teaser Trailer', angle: 'Emotional Hook' },
        { text: 'A Story About the Voices We Still Hear at Dusk', angle: 'Poetic Lead' },
        { text: 'What Would You Ask If Tomorrow Called Tonight? | Trailer', angle: 'Question Hook' },
        { text: 'Every Silence Leaves a Trace — Official First Look', angle: 'Heartfelt Angle' },
      ],
      altTitles: [
        { text: 'The Memories We Carry Home | Official Drama Trailer', angle: 'Character Pull' },
        { text: 'One Voice, One Coastal Town, One Last Chance (Teaser)', angle: 'Stakes Lead' },
        { text: 'For Anyone Still Waiting on a Reply — Official Trailer', angle: 'Relatable Pull' },
        { text: 'Before the Signal Fades | Official Theatrical Teaser', angle: 'Soft Suspense' },
      ],
      description: `Set against a quiet coastal harbor wrapped in winter fog, this drama traces how far we go to hold on to the voices we’re afraid to lose. Anchored by intimate performances and a restrained piano score, the official teaser offers a first glimpse into a story about grief, timing, and grace.

Teaser Beats
0:00 Distant Harbor Broadcast
0:32 First Encounter
1:08 The Unanswered Call
1:44 Title Reveal`,
      hashtags: [
        '#OfficialTrailer',
        '#IndieFilm',
        '#DramaFilm',
        '#Cinema',
        '#FilmTeaser',
        '#Filmmaking',
        '#Storytelling',
        '#EmotionalCinema',
        '#OriginalScore',
        '#ComingSoon',
      ],
    },
    cinematic: {
      titles: [
        { text: 'THE LAST FREQUENCY | Official 4K Theatrical Trailer', angle: 'Prestige Scale' },
        { text: 'Beneath the Coastal Fog — A Neo-Noir Mystery Trailer', angle: 'Genre Hook' },
        { text: 'Tomorrow Is Already On Air | Official First Look (2.39:1)', angle: 'High Concept' },
        { text: 'Static, Salt & Secrets — Official Teaser Trailer', angle: 'Visual Rhythm' },
      ],
      altTitles: [
        { text: 'SIGNAL ZERO — Official Widescreen Trailer (4K)', angle: 'Blockbuster Feel' },
        { text: 'A Late-Night Radio Host Hears Tomorrow | Official Trailer', angle: 'Logline Lead' },
        { text: 'Nightfall on the Pier | Neo-Noir Official Teaser', angle: 'Mood Forward' },
        { text: 'Tune In Before Dawn — Official Theatrical Preview', angle: 'Atmospheric' },
      ],
      description: `When an overnight radio host tunes into a dormant maritime channel, she begins receiving distress broadcasts dated twenty-four hours in the future. Shot on anamorphic lenses with practical sodium lighting, this neo-noir thriller turns sound itself into the central mystery.

Trailer Breakdown
0:00 Cold Open — Dead Air
0:38 The Coastal Town
1:12 First Broadcast From Tomorrow
1:52 Escalation & Title Card

Coming soon to select theaters and festival circuits. Watch in 4K with headphones or surround sound.`,
      hashtags: [
        '#NeoNoir',
        '#OfficialTrailer',
        '#4KTrailer',
        '#Cinematography',
        '#ThrillerFilm',
        '#FilmPremiere',
        '#Anamorphic',
        '#IndieCinema',
        '#MovieTrailer',
        '#SoundDesign',
      ],
    },
    viral: {
      titles: [
        { text: 'A Radio Host Starts Receiving Calls From Tomorrow… (Trailer)', angle: 'High Concept CTR' },
        { text: 'This 2-Minute Trailer Gave Our Entire Crew Chills', angle: 'Reaction Hook' },
        { text: 'What Happens at 1:18 Changes the Entire Movie | Teaser', angle: 'Retention Hook' },
        { text: 'We Built a Neo-Noir World on a Fraction of a Studio Budget', angle: 'Creator Angle' },
      ],
      altTitles: [
        { text: 'One Line of Dialogue Just Sold Everyone on This Film', angle: 'Curiosity Gap' },
        { text: 'Pause at 0:54 If You Think You Caught the Twist', angle: 'Comment Driver' },
        { text: 'The Creepiest Broadcast You’ll Hear All Year | Teaser', angle: 'Tension Hook' },
        { text: 'This Indie Thriller Looks Like a Studio Feature', angle: 'Contrast Hook' },
      ],
      description: `Imagine locking up your radio booth at midnight and hearing your own voice warn you about tomorrow night. That single premise launched a 22-day coastal shoot, custom practical fog rigs, and our most ambitious edit yet.

Catch the subtle clue hidden at 0:54—first viewer to decode it gets pinned in the comments.

Watch For
0:00 The Hook
0:54 Hidden Clue
1:18 The Turning Point
1:50 Release Tease`,
      hashtags: [
        '#MovieTrailer',
        '#PlotTwist',
        '#IndieThriller',
        '#MustWatch',
        '#FilmTok',
        '#TrailerReaction',
        '#MysteryMovie',
        '#BehindTheScenes',
        '#NewMovie',
        '#CinemaLovers',
      ],
    },
    professional: {
      titles: [
        { text: 'Official Theatrical Trailer — Feature Mystery Drama (4K)', angle: 'Distributor Ready' },
        { text: '"Title" | Official Trailer — In Select Festivals 2026', angle: 'Festival Spec' },
        { text: 'First Look Preview & Director’s Statement | Feature Film', angle: 'Press Kit' },
        { text: 'Official Teaser Trailer — Original Motion Picture', angle: 'Industry Standard' },
      ],
      altTitles: [
        { text: 'Official Sales Teaser — Neo-Noir Feature Film (DCP 4K)', angle: 'Market Format' },
        { text: 'Feature Film Trailer — Official Selection Preview', angle: 'Laurel Ready' },
        { text: '"Title" — Theatrical Teaser & Cast Credit Preview', angle: 'PR Format' },
        { text: 'Official Production Trailer — Drama / Mystery Feature', angle: 'Catalog Ready' },
      ],
      description: `Official theatrical trailer for our upcoming feature-length neo-noir mystery drama. Produced independently with principal photography completed on location along the northern coast.

Logline: An overnight radio host uncovers a series of unexplained transmissions pointing to events that have not yet occurred.

Technical Specs
• Format: 4K Anamorphic (2.39:1)
• Audio: 5.1 Surround / Stereo Web Mix
• Runtime (Feature): 104 minutes`,
      hashtags: [
        '#OfficialSelection',
        '#FeatureFilm',
        '#FilmFestival',
        '#TheatricalTrailer',
        '#IndependentCinema',
        '#FilmDistribution',
        '#Screenwriting',
        '#FilmProducer',
        '#Cinematography',
        '#MotionPicture',
      ],
    },
  },
  'short-film': {
    emotional: {
      titles: [
        { text: 'One Forgotten Cassette Left Behind | Original Short Film', angle: 'Emotional Hook' },
        { text: 'MEMORY TAPE — A Quiet Sci-Fi Short About Remembering', angle: 'Warm Concept' },
        { text: 'What If You Could Replay One Lost Afternoon? (Short Film)', angle: 'Human Question' },
        { text: 'The Last Unrecorded Memory | 9-Minute Short Film', angle: 'Duration + Pull' },
      ],
      altTitles: [
        { text: 'A Short Film for Anyone Missing a Voice They Love', angle: 'Empathy Lead' },
        { text: 'Pressed Play, Found Yesterday — Original Short Film', angle: 'Poetic Hook' },
        { text: 'Before the Tape Wears Out | Official Short Film', angle: 'Tenderness' },
        { text: 'Nine Minutes of Quiet Memory | Indie Short Premiere', angle: 'Intimate Format' },
      ],
      description: `An archivist cataloging obsolete media discovers a single unlabeled cassette containing an unrecorded memory—not from a stranger, but from the afternoon he thought he had lost forever.

Made with a six-person crew over one weekend, this nine-minute short explores how physical objects hold the warmth our digital lives rush past.

Story Moments
0:00 The Archive Room
2:15 Finding the Unlabeled Tape
4:40 First Playback
7:10 Quiet Resolution & Credits`,
      hashtags: [
        '#ShortFilm',
        '#SciFiShort',
        '#EmotionalStory',
        '#IndieFilmmaker',
        '#ShortCinema',
        '#VisualStorytelling',
        '#FilmSchool',
        '#FestivalShort',
        '#AnalogMemories',
        '#OriginalFilm',
      ],
    },
    cinematic: {
      titles: [
        { text: 'ARCHIVE 09 | Sci-Fi Short Film (4K Official Release)', angle: 'Festival Title' },
        { text: 'Dust, Tungsten & Lost Time — A 9-Minute Visual Short', angle: 'Visual Tone' },
        { text: 'The Unrecorded Hour | Official Short Film Premiere', angle: 'Intrigue Angle' },
        { text: 'Analogue Echoes — Minimalist Sci-Fi Short (2.39:1)', angle: 'Aesthetic Hook' },
      ],
      altTitles: [
        { text: 'SIDE B — Official 4K Short Film (Festival Cut)', angle: 'Minimalist Title' },
        { text: 'One Room, One Tape Deck, Nine Minutes of Cinema', angle: 'Precision Hook' },
        { text: 'Echoes on Magnetic Tape | Sci-Fi Short Film', angle: 'Texture Lead' },
        { text: 'After Hours in the Vault | Official Short Premiere', angle: 'World Building' },
      ],
      description: `Inside a quiet municipal archive bathed in amber desk lamps, a lone technician threads a decaying cassette that shouldn’t exist. Minimalist production design and tactile Foley audio craft a contained sci-fi world driven by stillness and wonder.

Sequence Markers
0:00 Establishing — Night Shift
1:50 Tactile Sound Montage
4:25 The Signal Shift
7:35 Final Frame & Credits`,
      hashtags: [
        '#ShortFilmPremiere',
        '#SciFiCinema',
        '#4KShortFilm',
        '#MinimalistFilm',
        '#Cinematography',
        '#FoleyDesign',
        '#AuteurShort',
        '#FestivalCircuit',
        '#FilmDirection',
        '#Widescreen',
      ],
    },
    viral: {
      titles: [
        { text: 'We Made a 9-Minute Sci-Fi Short With a Crew of Six', angle: 'Scrappy CTR' },
        { text: 'A Man Finds a Cassette Containing Someone Else’s Memory', angle: 'Story Hook' },
        { text: 'Watch Until the Final 45 Seconds… Nobody Sees This Ending', angle: 'Payoff Hook' },
        { text: 'No CGI, Just One Room & an Idea That Hooked Festivals', angle: 'Craft Contrast' },
      ],
      altTitles: [
        { text: 'This Ending Left Our Screening Room Completely Silent', angle: 'Social Proof' },
        { text: 'One Prop, Two Actors, 9 Minutes — Official Short Film', angle: 'Constraint Hook' },
        { text: 'If You Found This Tape in an Attic, Would You Press Play?', angle: 'Interactive Hook' },
        { text: 'We Filmed This Entire Sci-Fi Short in One Weekend', angle: 'Speed Challenge' },
      ],
      description: `Zero massive soundstage. Zero CGI overload. Just six friends, a vintage cassette deck, tungsten practicals, and a story that surprised every audience we screened it for.

Drop your theory about the ending in the comments—we’re reading every single one before releasing the director’s breakdown next week.

Fast Guide
0:00 Setup
2:10 The Discovery
5:45 Everything Changes
8:15 Ending Shot`,
      hashtags: [
        '#ShortFilm',
        '#IndieFilmmaking',
        '#MicroBudget',
        '#PlotTwist',
        '#SciFiShortFilm',
        '#WatchTillTheEnd',
        '#FilmmakerLife',
        '#CreativeTeam',
        '#StorytimeFilm',
        '#YouTubeCinema',
      ],
    },
    professional: {
      titles: [
        { text: 'Official Selection | Original Sci-Fi Short Film (9 Min)', angle: 'Festival Ready' },
        { text: '"Archive 09" — Official Short Film & Director Credit', angle: 'Portfolio Format' },
        { text: 'Narrative Short Film — Festival Exhibition Cut (4K)', angle: 'Programmer Spec' },
        { text: 'Original Short Film | Dramatic Sci-Fi — Full Release', angle: 'Clean Archive' },
      ],
      altTitles: [
        { text: 'Official Online Premiere — Independent Narrative Short', angle: 'Press Ready' },
        { text: 'Original Short Film — Official Director’s Cut (4K)', angle: 'Showreel Ready' },
        { text: 'Narrative Short | Produced by Independent Film Collective', angle: 'Studio Credit' },
        { text: 'Full Short Film — Official Festival Run Conclusion', angle: 'Catalog Entry' },
      ],
      description: `Full online release following our festival run. This nine-minute narrative short examines memory, preservation, and human connection through restrained visual storytelling and practical sound design.

Film Information
• Category: Narrative Sci-Fi Short
• Duration: 9 minutes 12 seconds
• Aspect Ratio: 2.39:1 (4K Digital Master)
• Crew: 6-person independent production unit`,
      hashtags: [
        '#OfficialSelection',
        '#NarrativeShort',
        '#FilmFestival',
        '#ShortFilmRelease',
        '#IndependentFilm',
        '#DirectorPortfolio',
        '#Cinematographer',
        '#FilmProduction',
        '#CinemaCraft',
        '#StorylabAI',
      ],
    },
  },
};

export const INITIAL_LIBRARY = [
  {
    id: 'ex-music-release',
    title: 'Music Release',
    contentType: 'music',
    tone: 'emotional',
    audience: 'Indie & late-night listeners',
    language: 'en',
    idea: 'A late-night heartbreak song about moving on after a quiet goodbye.',
    updatedAt: 'Sample',
  },
  {
    id: 'ex-film-release',
    title: 'Film Release',
    contentType: 'film',
    tone: 'cinematic',
    audience: 'Independent cinema lovers',
    language: 'en',
    idea: 'A mystery trailer about a radio host who hears messages from tomorrow.',
    updatedAt: 'Sample',
  },
  {
    id: 'ex-short-film',
    title: 'Short Film',
    contentType: 'short-film',
    tone: 'emotional',
    audience: 'Short-film enthusiasts',
    language: 'en',
    idea: 'A quiet short film about finding a childhood memory on an old cassette.',
    updatedAt: 'Sample',
  },
];

export const TEMPLATES = [
  {
    id: 'tpl-mv-premiere',
    name: 'Music Video Premiere',
    contentType: 'music',
    tone: 'cinematic',
    audience: 'Indie & late-night listeners',
    language: 'en',
    description: 'High-impact YouTube packaging for flagship music video drops with chapter beats.',
    idea: 'A moody electronic single filmed across empty brutalist rooftops at blue hour with slow tracking shots and subtle lens flare.',
  },
  {
    id: 'tpl-acoustic-session',
    name: 'Acoustic Live Session',
    contentType: 'music',
    tone: 'emotional',
    audience: 'South Asian music & film community',
    language: 'hinglish',
    description: 'Warm, intimate copy built to deepen listener connection and replay comments.',
    idea: 'One-take stripped acoustic performance inside a candlelit wooden studio capturing the raw emotion behind the chorus.',
  },
  {
    id: 'tpl-film-teaser',
    name: 'Festival Teaser Trailer',
    contentType: 'film',
    tone: 'professional',
    audience: 'Festival programmers & curators',
    language: 'en',
    description: 'Clean distributor- and programmer-friendly trailer titles, specs, and logline.',
    idea: 'Official teaser for an independent coastal drama following two estranged siblings restoring their family lighthouse.',
  },
  {
    id: 'tpl-short-hook',
    name: 'Short Film Viral Drop',
    contentType: 'short-film',
    tone: 'viral',
    audience: 'Global cinephiles & film fans',
    language: 'en',
    description: 'Retention-focused packaging crafted to spark theories and full-runtime watches.',
    idea: 'A 7-minute mystery short filmed in a single elevator where each floor reveals a different moment in the passenger’s life.',
  },
];
