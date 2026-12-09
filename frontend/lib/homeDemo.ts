// The live product demo on the homepage: real screens of the app (sample business "Rangrez Studio"),
// and the boxes on each screen that the demo points at, as % of the screen (recorded with Playwright).
// Laptop screens are 1600x1000, phone screens 520x1125, in public/home/.
export type Spot = { x: number; y: number; w: number; h: number; label: string }
export type Frame = { img: string; spots: Spot[] }
export type DemoTab = { id: string; name: string; blurb: string; laptop: Frame[]; phone: Frame[] }

export const DEMO: DemoTab[] = [
  {
    "id": "calendar",
    "name": "Calendar",
    "blurb": "The whole month on one screen. You see at a glance which days are planned, what is still a draft, and what needs you.",
    "laptop": [
      {
        "img": "demo-cal.jpg",
        "spots": [
          {
            "x": 18.19,
            "y": 16,
            "w": 78.89,
            "h": 61.78,
            "label": "Every post for the month, on one calendar"
          },
          {
            "x": 18.19,
            "y": 9.89,
            "w": 78.89,
            "h": 4.56,
            "label": "What needs you, right at the top"
          },
          {
            "x": 18.19,
            "y": 79.11,
            "w": 78.89,
            "h": 2.67,
            "label": "Colours show where each post is"
          },
          {
            "x": 89.66,
            "y": 3.22,
            "w": 7.42,
            "h": 4.78,
            "label": "Plan a new post from here"
          }
        ]
      }
    ],
    "phone": [
      {
        "img": "demo-ph-calendar.jpg",
        "spots": [
          {
            "x": 4.1,
            "y": 14.81,
            "w": 91.79,
            "h": 7.52,
            "label": "Tap a day to see its posts"
          },
          {
            "x": 4.1,
            "y": 27.07,
            "w": 91.79,
            "h": 10.43,
            "label": "Each post shows its status"
          },
          {
            "x": 81.03,
            "y": 83.89,
            "w": 14.36,
            "h": 6.64,
            "label": "Tap + for a new post"
          }
        ]
      }
    ]
  },
  {
    "id": "new",
    "name": "New post",
    "blurb": "Upload a Reel, photo or carousel, write the caption, pick a time. You see the post the way your followers will before it is scheduled.",
    "laptop": [
      {
        "img": "demo-new.jpg",
        "spots": [
          {
            "x": 18.19,
            "y": 12.89,
            "w": 56.67,
            "h": 4.78,
            "label": "Photo, carousel or Reel"
          },
          {
            "x": 18.19,
            "y": 37.78,
            "w": 56.67,
            "h": 15.56,
            "label": "Caption checked against Instagram’s limits"
          },
          {
            "x": 46.88,
            "y": 61.11,
            "w": 27.99,
            "h": 5.17,
            "label": "Pick the time, always in IST"
          },
          {
            "x": 76.25,
            "y": 9.89,
            "w": 20.83,
            "h": 58.11,
            "label": "See it exactly as followers will"
          },
          {
            "x": 25.66,
            "y": 75.72,
            "w": 12.59,
            "h": 4.78,
            "label": "Approve, and it’s scheduled"
          }
        ]
      }
    ],
    "phone": [
      {
        "img": "demo-ph-new1.jpg",
        "spots": [
          {
            "x": 4.1,
            "y": 11.14,
            "w": 91.79,
            "h": 5.09,
            "label": "Pick Photo, Carousel or Reel"
          },
          {
            "x": 4.1,
            "y": 21.33,
            "w": 91.79,
            "h": 11.26,
            "label": "Add your photo or video"
          },
          {
            "x": 4.1,
            "y": 37.68,
            "w": 91.79,
            "h": 16.59,
            "label": "Write the caption"
          }
        ]
      },
      {
        "img": "demo-ph-new2.jpg",
        "spots": [
          {
            "x": 4.1,
            "y": 59.36,
            "w": 44.62,
            "h": 5.51,
            "label": "Pick the date"
          },
          {
            "x": 51.28,
            "y": 59.36,
            "w": 44.62,
            "h": 5.51,
            "label": "and the time, in IST"
          },
          {
            "x": 4.1,
            "y": 69.96,
            "w": 77.9,
            "h": 3.08,
            "label": "Instagram, Facebook or both"
          },
          {
            "x": 51.03,
            "y": 80.98,
            "w": 44.87,
            "h": 7.58,
            "label": "Tap Approve and schedule"
          }
        ]
      }
    ]
  },
  {
    "id": "approve",
    "name": "Approve and history",
    "blurb": "Every post shows where it is and everything that happened to it. Move it back to draft any time before it goes out.",
    "laptop": [
      {
        "img": "demo-post.jpg",
        "spots": [
          {
            "x": 91.9,
            "y": 5.36,
            "w": 5.19,
            "h": 2.67,
            "label": "Approved: it will post on its own"
          },
          {
            "x": 39.93,
            "y": 58.94,
            "w": 55.97,
            "h": 24.22,
            "label": "Every step is written down"
          },
          {
            "x": 18.19,
            "y": 12.06,
            "w": 8.04,
            "h": 4.78,
            "label": "Changed your mind? One tap"
          }
        ]
      }
    ],
    "phone": [
      {
        "img": "demo-ph-post.jpg",
        "spots": [
          {
            "x": 4.1,
            "y": 14.4,
            "w": 19.15,
            "h": 2.84,
            "label": "Its status"
          },
          {
            "x": 4.1,
            "y": 19.14,
            "w": 29.23,
            "h": 7.58,
            "label": "Changed your mind? Back to draft"
          }
        ]
      }
    ]
  },
  {
    "id": "trip",
    "name": "Trip mode",
    "blurb": "Back from a trip with 200 photos? Add them all. Muhurat makes one carousel per day and spreads the posts over the coming days.",
    "laptop": [
      {
        "img": "demo-trip.jpg",
        "spots": [
          {
            "x": 74.65,
            "y": 27.11,
            "w": 21.25,
            "h": 6.22,
            "label": "Drop in the whole album"
          },
          {
            "x": 19.24,
            "y": 4.78,
            "w": 52.08,
            "h": 4,
            "label": "Grouped by the day it was taken"
          },
          {
            "x": 19.24,
            "y": 13.06,
            "w": 52.08,
            "h": 12.78,
            "label": "One carousel for each day"
          },
          {
            "x": 74.65,
            "y": 48.06,
            "w": 21.25,
            "h": 4.78,
            "label": "Daily, or every 2 or 3 days"
          },
          {
            "x": 74.65,
            "y": 70.11,
            "w": 21.25,
            "h": 4.78,
            "label": "All saved as drafts in one go"
          }
        ]
      }
    ],
    "phone": [
      {
        "img": "demo-ph-trip2.jpg",
        "spots": [
          {
            "x": 7.95,
            "y": 41.47,
            "w": 84.1,
            "h": 4.27,
            "label": "Grouped by the day it was taken"
          },
          {
            "x": 7.95,
            "y": 50.3,
            "w": 84.1,
            "h": 9.48,
            "label": "One carousel per day"
          },
          {
            "x": 7.95,
            "y": 64.16,
            "w": 84.1,
            "h": 7.94,
            "label": "Change any caption"
          }
        ]
      }
    ]
  },
  {
    "id": "settings",
    "name": "Accounts and calendar link",
    "blurb": "Connect your Instagram and Facebook Page once. Add one link to Google Calendar or your iPhone to see every scheduled post there.",
    "laptop": [
      {
        "img": "demo-settings.jpg",
        "spots": [
          {
            "x": 19.38,
            "y": 15.56,
            "w": 42.08,
            "h": 5.33,
            "label": "Your Instagram and Page, connected"
          },
          {
            "x": 19.38,
            "y": 42.11,
            "w": 42.08,
            "h": 4.89,
            "label": "Your plan in Google Calendar or iPhone"
          }
        ]
      }
    ],
    "phone": [
      {
        "img": "demo-ph-settings.jpg",
        "spots": [
          {
            "x": 8.46,
            "y": 21.09,
            "w": 30.78,
            "h": 5.09,
            "label": "Post to another Page"
          },
          {
            "x": 74.73,
            "y": 46.92,
            "w": 16.81,
            "h": 5.21,
            "label": "Copy your calendar link"
          }
        ]
      }
    ]
  }
]

/** Every step of a tab in play order: which frame, and which box on it. */
export const stepsOf = (frames: Frame[]) => frames.flatMap((f, fi) => f.spots.map((s) => ({ frame: fi, spot: s })))
