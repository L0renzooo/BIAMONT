import type { StaticImageData } from "next/image";
import conversation from "../../public/images/intro-conversation.jpg";
import moodboard from "../../public/images/intro-moodboard.jpg";
import dubai from "../../public/images/about-dubai.jpg";
import servicesHero from "../../public/images/services-hero.jpg";
import servicesStrategy from "../../public/images/services-strategy.jpg";
import servicesDigital from "../../public/images/services-digital-city.jpg";
import servicesAdvertising from "../../public/images/services-advertising.jpg";
import servicesRelations from "../../public/images/services-relations.jpg";
import servicesRelationsDetail from "../../public/images/services-relations-detail.jpg";
import aboutHero from "../../public/images/about-hero.jpg";
import aboutStudio from "../../public/images/about-studio.jpg";
import aboutPerspective from "../../public/images/about-perspective.jpg";
import aboutDubaiSkyline from "../../public/images/about-dubai-skyline.jpg";
import aboutDubaiArches from "../../public/images/about-dubai-arches.jpg";

/**
 * Licensed stock photography used across the site.
 * All images are from Unsplash and used under the Unsplash License
 * (free commercial use, no attribution required). Credits are kept here
 * for reference. They are illustrative and do not show Biamont's own
 * people, office or clients.
 */
export type Photo = {
  src: StaticImageData;
  alt: string;
  credit: { name: string; source: string };
};

export const photos = {
  conversation: {
    src: conversation,
    alt: "Two colleagues in conversation at a small table beside a tall window overlooking the city",
    credit: {
      name: "Christina @ wocintechchat.com",
      source: "https://unsplash.com/photos/two-women-sitting-beside-table-and-talking-LQ1t-8Ms5PY",
    },
  },
  moodboard: {
    src: moodboard,
    alt: "Printed photographs laid out on a table while a visual direction is being chosen",
    credit: {
      name: "Harper Sunday",
      source: "https://unsplash.com/photos/a-bunch-of-pictures-that-are-on-a-table-RmQWqLKsVv8",
    },
  },
  dubai: {
    src: dubai,
    alt: "Downtown Dubai and the Burj Khalifa seen beneath the curved concrete span of a bridge",
    credit: {
      name: "Saarth Degloorkar",
      source: "https://unsplash.com/photos/a-view-of-a-city-from-a-bridge-Tsn26_8ZG7s",
    },
  },
  servicesHero: {
    src: servicesHero,
    alt: "People crossing a sunlit lobby, long shadows from a glass roof falling across the floor",
    credit: { name: "MChe Lee", source: "https://unsplash.com/photos/people-walking-in-a-sunlit-modern-building-lobby-GngBEMJhCCw" },
  },
  servicesStrategy: {
    src: servicesStrategy,
    alt: "Hands arranging handwritten notes on a large sheet during a planning session",
    credit: { name: "Brands&People", source: "https://unsplash.com/photos/person-writing-on-white-paper-Ax8IA8GAjVg" },
  },
  servicesDigital: {
    src: servicesDigital,
    alt: "A man reading his phone in the city at night, his face lit by the screen",
    credit: { name: "Julio Lopez", source: "https://unsplash.com/photos/a-man-standing-in-front-of-a-tall-building-looking-at-his-cell-phone-zJirqXfJKXU" },
  },
  servicesAdvertising: {
    src: servicesAdvertising,
    alt: "A large blank advertising display suspended above travellers in a bright terminal",
    credit: { name: "Thanongsak kongtong", source: "https://unsplash.com/photos/a-large-white-sign-hanging-from-the-side-of-a-building-2a9IpjX5Kek" },
  },
  servicesRelations: {
    src: servicesRelations,
    alt: "Two people in conversation at a small table in front of a tall glass wall",
    credit: { name: "Christin Hume", source: "https://unsplash.com/photos/photo-of-two-women-facing-each-other-sitting-in-front-of-table-near-glass-wall-PNWp1dZ7sO0" },
  },
  servicesRelationsDetail: {
    src: servicesRelationsDetail,
    alt: "Two colleagues talking outdoors, one holding a tablet",
    credit: { name: "Medienstürmer", source: "https://unsplash.com/photos/two-people-sitting-during-day-aWf7mjwwJJo" },
  },
  aboutHero: {
    src: aboutHero,
    alt: "A woman walking past a tall, curved white wall beside a shallow pool, under a pale blue sky",
    credit: { name: "Leo Manjarrez", source: "https://unsplash.com/photos/woman-standing-in-front-of-white-building--vygi0Cvz_c" },
  },
  aboutStudio: {
    src: aboutStudio,
    alt: "A person working at a long table in a sunlit atrium with floor-to-ceiling windows",
    credit: { name: "Austin", source: "https://unsplash.com/photos/person-sitting-at-desk-by-large-window-wMeXDTl46Ho" },
  },
  aboutPerspective: {
    src: aboutPerspective,
    alt: "Two people in conversation at a table by tall windows, seen through the leaves of indoor plants",
    credit: { name: "Drew Dempsey", source: "https://unsplash.com/photos/two-men-sitting-at-a-table-with-a-laptop-qmpDhrr2Cgg" },
  },
  aboutDubaiSkyline: {
    src: aboutDubaiSkyline,
    alt: "The Dubai skyline seen across open water at dusk",
    credit: { name: "Karen Dalton", source: "https://unsplash.com/photos/city-skyline-across-body-of-water-during-sunset-nk7rQ24o0v8" },
  },
  aboutDubaiArches: {
    src: aboutDubaiArches,
    alt: "White concrete arches on a waterfront promenade, with the Dubai skyline in the distance",
    credit: { name: "Ismail Merad", source: "https://unsplash.com/photos/white-concrete-building-under-blue-sky-during-daytime-T9WWuoUwxjA" },
  },
} satisfies Record<string, Photo>;
